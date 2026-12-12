import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { ChatMessage } from './components/ChatMessage';
import {
  MAX_MESSAGE_LENGTH,
  type ApiChatMessage,
  type ChatMessageItem,
} from './utils/chatValidation';

const WELCOME_MESSAGE =
  "Hi! I'm My AI, powered by Google Gemini. Ask me anything—from coding questions to quick summaries.";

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

export default function App() {
  const [messages, setMessages] = useState<ChatMessageItem[]>(createWelcomeMessages);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const chatContainerRef = useRef<HTMLElement | null>(null);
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

  const sendMessage = async () => {
    const trimmed = input.trim();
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
    // Allow natural newline entry on touch keyboards (Android); send on desktop Enter.
    const isTouchDevice =
      typeof window !== 'undefined' &&
      window.matchMedia('(pointer: coarse)').matches;
    if (isTouchDevice) return;

    e.preventDefault();
    void sendMessage();
  };

  const canSend = input.trim().length > 0 && !isLoading;

  return (
    <div className="app">
      {/* Top Header */}
      <header className="header">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2L14.8 8.6L22 9.3L16.5 14L18.2 21L12 17.3L5.8 21L7.5 14L2 9.3L9.2 8.6L12 2Z" />
            </svg>
          </div>
          <h1 className="brand-title">My AI</h1>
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
      </header>

      {/* Chat Area */}
      <main
        id="chat-container"
        ref={chatContainerRef}
        className="chat-container"
        aria-live="polite"
      >
        <div id="chat-messages" className="chat-messages">
          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}
        </div>
      </main>

      {/* Input Area */}
      <footer className="input-area">
        <form id="chat-form" className="chat-form" autoComplete="off" onSubmit={handleSubmit}>
          <textarea
            id="message-input"
            ref={textareaRef}
            className="message-input"
            rows={1}
            placeholder="Message My AI..."
            aria-label="Message My AI"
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
        <p className="disclaimer">My AI can make mistakes. Conversations are not stored.</p>
      </footer>
    </div>
  );
}
