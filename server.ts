import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, type GenerateContentResponse } from '@google/genai';
import {
  formatGeminiError,
  resolveGeminiModel,
  toGeminiContents,
  validateChatRequest,
} from './src/utils/chatValidation.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = resolveGeminiModel(process.env.GEMINI_MODEL);

const SYSTEM_INSTRUCTION =
  'You are My AI, a helpful, clear, and concise AI assistant powered by Google Gemini. ' +
  'Format code snippets using markdown fenced code blocks with the language name, and keep answers well-structured and readable on both desktop and mobile screens.';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isRetryableError(err: unknown): boolean {
  if (typeof err === 'object' && err !== null && 'status' in err) {
    const status = (err as { status?: number }).status;
    return status === 500 || status === 503 || status === 504;
  }
  return false;
}

async function openGeminiStreamWithRetry(
  ai: GoogleGenAI,
  contents: ReturnType<typeof toGeminiContents>,
  maxAttempts = 2
): Promise<AsyncGenerator<GenerateContentResponse>> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await ai.models.generateContentStream({
        model: GEMINI_MODEL,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });
    } catch (err) {
      lastError = err;
      if (attempt < maxAttempts && isRetryableError(err)) {
        await new Promise((resolve) => setTimeout(resolve, 400 * attempt));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      model: GEMINI_MODEL,
    });
  });

  app.post('/api/chat', async (req, res) => {
    const validation = validateChatRequest(req.body);
    if (!validation.ok) {
      res.status(400).json({ error: validation.error });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Google Gemini API key is not configured on the server. Please configure GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const contents = toGeminiContents(validation.messages);
    if (contents.length === 0) {
      res.status(400).json({ error: 'At least one user message is required.' });
      return;
    }

    const wantsStream = req.body?.stream !== false;
    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    if (!wantsStream) {
      try {
        const response = await ai.models.generateContent({
          model: GEMINI_MODEL,
          contents,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });
        const reply = response.text?.trim() || '';
        res.json({ reply });
      } catch (err) {
        const formatted = formatGeminiError(err);
        res.status(formatted.status).json({ error: formatted.message });
      }
      return;
    }

    try {
      const stream = await openGeminiStreamWithRetry(ai, contents);

      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders();

      let emittedAnyText = false;

      for await (const chunk of stream) {
        if (clientClosed) {
          break;
        }
        const delta = chunk.text;
        if (delta) {
          emittedAnyText = true;
          res.write(`data: ${JSON.stringify({ delta })}\n\n`);
        }
      }

      if (!clientClosed) {
        if (!emittedAnyText) {
          res.write(
            `data: ${JSON.stringify({
              error: 'Google Gemini returned an empty response. Please try again.',
            })}\n\n`
          );
        } else {
          res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        }
        res.end();
      }
    } catch (err) {
      const formatted = formatGeminiError(err);
      if (res.headersSent) {
        if (!clientClosed) {
          res.write(`data: ${JSON.stringify({ error: formatted.message })}\n\n`);
          res.end();
        }
      } else {
        res.status(formatted.status).json({ error: formatted.message });
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`My AI server running on http://localhost:${PORT} (model: ${GEMINI_MODEL})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start My AI server:', err);
  process.exit(1);
});
