import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { ChatMessage } from './ChatMessage';
import { STARTER_PROMPTS } from '../data/fitnessData';
import {
  MAX_MESSAGE_LENGTH,
  type ApiChatMessage,
  type ChatMessageItem,
} from '../utils/chatValidation';

const WELCOME_MESSAGE =
  "Hi! I'm your My Home Work AI Fitness Assistant, powered by Google Gemini. Ask for gentle home workout ideas, warm-up tips, or rest-day guidance. Remember to listen to your body and check with a trusted adult or qualified professional if you have health questions or pain.";

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function createWelcomeMessages(): ChatMessageItem[] {
  return [
    {
      id: 'welcome',
      role: 'assistant',
      content: WELCOME_MESSAGE,
    },
  ];
}

export function AiFitnessAssistant() {
  const [messages, setMessages] = useState<ChatMessageItem[]>(createWelcomeMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const scrollToBottom = useCallback((instant = false) => {
    const container = chatContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: instant ? 'auto' : 'smooth',
    });
  }, []);

  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Keep latest message visible when Android soft keyboard opens or closes.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const handleViewportResize = () => scrollToBottom(true);
    vv.addEventListener('resize', handleViewportResize);
    return () => vv.removeEventListener('resize', handleViewportResize);
  }, [scrollToBottom]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleInputChange = (value: string) => {
    setInput(value);
    requestAnimationFrame(resizeTextarea);
  };

  const handleNewChat = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
    setMessages(createWelcomeMessages());
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }
  };

  const sendMessage = async (overrideText?: string) => {
    const trimmed = (overrideText ?? input).trim();
    if (!trimmed || isLoading) return;

    const userMessage: ChatMessageItem = {
      id: createId(),
      role: 'user',
      content: trimmed,
    };

    const assistantId = createId();
    const placeholderAssistant: ChatMessageItem = {
      id: assistantId,
      role: 'assistant',
      content: '',
      isStreaming: true,
    };

    const apiHistory: ApiChatMessage[] = [
      ...messages
        .filter((m) => !m.isError && m.id !== 'welcome')
        .map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content: trimmed },
    ];

    setMessages((prev) => [...prev, userMessage, placeholderAssistant]);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
    setIsLoading(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiHistory, stream: true }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') || '';

      if (!response.ok) {
        let errorMsg = 'Something went wrong while contacting Google Gemini.';
        if (contentType.includes('application/json')) {
          const data = (await response.json()) as { error?: string };
          if (data.error) errorMsg = data.error;
        }
        throw new Error(errorMsg);
      }

      if (contentType.includes('text/event-stream') && response.body) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let accumulated = '';

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const events = buffer.split('\n\n');
          buffer = events.pop() ?? '';

          for (const eventChunk of events) {
            const line = eventChunk
              .split('\n')
              .find((l) => l.startsWith('data: '));
            if (!line) continue;

            const payload = JSON.parse(line.slice(6)) as {
              delta?: string;
              done?: boolean;
              error?: string;
            };

            if (payload.error) {
              throw new Error(payload.error);
            }

            if (payload.delta) {
              accumulated += payload.delta;
              const nextContent = accumulated;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: nextContent, isStreaming: true }
                    : m
                )
              );
            }
          }
        }

        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content:
                    accumulated.trim() ||
                    'Google Gemini returned an empty response. Please try again.',
                  isError: !accumulated.trim(),
                  isStreaming: false,
                }
              : m
          )
        );
      } else {
        const data = (await response.json()) as { reply?: string; error?: string };
        if (data.error) {
          throw new Error(data.error);
        }
        const reply = data.reply?.trim();
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId
              ? {
                  ...m,
                  content:
                    reply || 'Google Gemini returned an empty response. Please try again.',
                  isError: !reply,
                  isStreaming: false,
                }
              : m
          )
        );
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return;
      }
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Network error. Please check your connection and try again.';

      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: errorMessage,
                isError: true,
                isStreaming: false,
              }
            : m
        )
      );
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void sendMessage();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    const isTouchDevice =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches;
    if (isTouchDevice) return;

    e.preventDefault();
    void sendMessage();
  };

  const canSend = input.trim().length > 0 && !isLoading;
  const showStarters = messages.length === 1 && !isLoading;

  return (
    <section
      aria-labelledby="assistant-heading"
      className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6 sm:px-6 lg:py-8"
    >
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium text-blue-400">
          Powered by Google Gemini · General Wellness Guidance
        </p>
        <h1
          id="assistant-heading"
          className="text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
        >
          AI Fitness Assistant
        </h1>
        <p className="max-w-2xl text-[15px] leading-relaxed text-slate-300">
          Ask for gentle home routines, stretching ideas, or pacing advice. This assistant shares
          general age-appropriate movement information and does not diagnose injuries or medical
          conditions.
        </p>
      </div>

      {/* Preserved existing Gemini Chatbot integrated seamlessly into Page 4 */}
      <div className="chat-shell h-[64dvh] min-h-[420px] max-h-[680px]">
        <div className="chat-shell-header">
          <div className="brand">
            <div className="brand-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L14.8 8.6L22 9.3L16.5 14L18.2 21L12 17.3L5.8 21L7.5 14L2 9.3L9.2 8.6L12 2Z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-semibold tracking-tight text-slate-50">
                My Home Work Assistant
              </h2>
              <p className="text-xs text-slate-400">
                Encourages rest, hydration, and safe pacing
              </p>
            </div>
          </div>

          <button
            id="new-chat-btn"
            className="new-chat-btn"
            type="button"
            aria-label="Start a new chat"
            title="New Chat"
            onClick={handleNewChat}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" strokeLinecap="round" />
            </svg>
            <span>New Chat</span>
          </button>
        </div>

        <div
          id="chat-container"
          ref={chatContainerRef}
          className="chat-container"
          aria-live="polite"
        >
          <div id="chat-messages" className="chat-messages">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}

            {showStarters && (
              <div className="mt-2 grid gap-2.5 sm:grid-cols-2" aria-label="Suggested questions">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="min-h-[44px] rounded-xl border border-slate-700/70 bg-[#0c142a] px-4 py-3 text-left text-sm leading-snug text-slate-200 transition-colors hover:border-blue-400/50 hover:bg-[#131f3d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="input-area">
          <form id="chat-form" className="chat-form" autoComplete="off" onSubmit={handleSubmit}>
            <textarea
              id="message-input"
              ref={textareaRef}
              className="message-input"
              rows={1}
              placeholder="Ask about a gentle stretch, warm-up, or rest day..."
              aria-label="Message AI Fitness Assistant"
              maxLength={MAX_MESSAGE_LENGTH}
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
            />
            <button
              id="send-btn"
              className="send-btn"
              type="submit"
              aria-label="Send message"
              disabled={!canSend}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <path
                  d="M12 19V5M5 12l7-7 7 7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </form>
          <p className="disclaimer">
            General fitness information only—not medical advice. Stop if anything hurts and ask a
            trusted adult or qualified professional. Conversations are not stored.
          </p>
        </div>
      </div>
    </section>
  );
}
