export type ChatRole = 'user' | 'assistant';

export interface ApiChatMessage {
  role: ChatRole;
  content: string;
}

export interface ChatMessageItem extends ApiChatMessage {
  id: string;
  isError?: boolean;
  isStreaming?: boolean;
}

export interface GeminiContentPart {
  text: string;
}

export interface GeminiContent {
  role: 'user' | 'model';
  parts: GeminiContentPart[];
}

export const MAX_MESSAGE_LENGTH = 4000;
export const MAX_HISTORY_MESSAGES = 30;
export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';

export const FITNESS_ASSISTANT_SYSTEM_INSTRUCTION =
  'You are the AI Fitness Assistant for My Home Work, a beginner-friendly home movement website powered by Google Gemini. ' +
  'Provide general, safe, age-appropriate fitness and gentle home movement information in clear, encouraging, easy-to-read language. ' +
  'Always encourage warming up, pacing comfortably, staying hydrated, and taking rest breaks or rest days whenever needed. ' +
  'Avoid extreme routines, excessive repetitions, weight-loss promises, or body-transformation claims. ' +
  'You must NEVER diagnose injuries, symptoms, or medical conditions, and never provide medical treatment plans. ' +
  'Whenever a user mentions pain, injury, dizziness, medical conditions, or is unsure whether an activity is right for them, ' +
  'gently recommend stopping the activity and asking a trusted adult, parent or guardian, coach, or qualified healthcare or fitness professional. ' +
  'Keep responses well-structured, concise, and easy to scan on mobile screens.';

const DEPRECATED_OR_NON_GEMINI_PREFIXES = [
  'gpt-',
  'o1',
  'o3',
  'claude-',
  'llama',
  'gemini-1.0',
  'gemini-1.5',
  'gemini-2.0',
  'gemini-pro',
];

export function resolveGeminiModel(envModel?: string): string {
  const candidate = envModel?.trim();
  if (!candidate) {
    return DEFAULT_GEMINI_MODEL;
  }
  const lower = candidate.toLowerCase();
  const isBlocked = DEPRECATED_OR_NON_GEMINI_PREFIXES.some(
    (prefix) => lower === prefix || lower.startsWith(prefix)
  );
  if (isBlocked || !lower.startsWith('gemini-')) {
    return DEFAULT_GEMINI_MODEL;
  }
  return candidate;
}

export function validateChatRequest(
  body: unknown
): { ok: true; messages: ApiChatMessage[] } | { ok: false; error: string } {
  if (!body || typeof body !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const rawMessages = (body as { messages?: unknown }).messages;
  if (!Array.isArray(rawMessages) || rawMessages.length === 0) {
    return { ok: false, error: 'Messages array is required and cannot be empty.' };
  }

  const sanitized: ApiChatMessage[] = [];

  for (const item of rawMessages) {
    if (!item || typeof item !== 'object') {
      return { ok: false, error: 'Each message must be an object with role and content.' };
    }

    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;

    if (role !== 'user' && role !== 'assistant') {
      return { ok: false, error: 'Message role must be "user" or "assistant".' };
    }

    if (typeof content !== 'string') {
      return { ok: false, error: 'Message content must be a string.' };
    }

    const trimmed = content.trim();
    if (!trimmed) {
      return { ok: false, error: 'Message content cannot be empty.' };
    }

    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      return {
        ok: false,
        error: `Message exceeds the maximum length of ${MAX_MESSAGE_LENGTH} characters.`,
      };
    }

    sanitized.push({ role, content: trimmed });
  }

  if (sanitized[sanitized.length - 1].role !== 'user') {
    return { ok: false, error: 'The latest message must come from the user.' };
  }

  return { ok: true, messages: sanitized };
}

export function toGeminiContents(messages: ApiChatMessage[]): GeminiContent[] {
  const windowed = messages.slice(-MAX_HISTORY_MESSAGES);

  // Gemini conversations must begin with a user turn; skip leading welcome/assistant messages.
  const firstUserIndex = windowed.findIndex((msg) => msg.role === 'user');
  if (firstUserIndex === -1) {
    return [];
  }

  const relevant = windowed.slice(firstUserIndex);
  const contents: GeminiContent[] = [];

  for (const msg of relevant) {
    const geminiRole: 'user' | 'model' = msg.role === 'assistant' ? 'model' : 'user';
    const prev = contents[contents.length - 1];

    if (prev && prev.role === geminiRole) {
      prev.parts.push({ text: msg.content });
    } else {
      contents.push({
        role: geminiRole,
        parts: [{ text: msg.content }],
      });
    }
  }

  return contents;
}

export function formatGeminiError(err: unknown): { status: number; message: string } {
  const rawMessage =
    err instanceof Error ? err.message : typeof err === 'string' ? err : 'Unexpected error';
  const statusFromErr =
    typeof err === 'object' && err !== null && 'status' in err && typeof err.status === 'number'
      ? err.status
      : undefined;

  const upper = rawMessage.toUpperCase();

  if (
    statusFromErr === 401 ||
    statusFromErr === 403 ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('PERMISSION_DENIED')
  ) {
    return {
      status: statusFromErr === 403 ? 403 : 400,
      message:
        'Unable to authenticate with Google Gemini. Please check your API key in Settings > Secrets.',
    };
  }

  if (statusFromErr === 429 || upper.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message:
        'Rate limit or quota reached for Google Gemini. Please wait a moment and try again.',
    };
  }

  if (statusFromErr === 404 || upper.includes('NOT_FOUND')) {
    return {
      status: 404,
      message: 'The configured Google Gemini model was not found. Please verify GEMINI_MODEL.',
    };
  }

  if (statusFromErr === 400) {
    return {
      status: 400,
      message: 'Google Gemini could not process this request. Please try rephrasing your message.',
    };
  }

  return {
    status: 502,
    message: 'Could not reach Google Gemini right now. Please try again in a moment.',
  };
}
