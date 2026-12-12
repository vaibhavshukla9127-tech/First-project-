import { useState, type ReactNode } from 'react';
import { parseMessageBlocks, type InlineToken } from '../utils/chatFormatter';
import type { ChatMessageItem } from '../utils/chatValidation';

interface ChatMessageProps {
  message: ChatMessageItem;
}

function renderInlineTokens(tokens: InlineToken[], keyPrefix: string): ReactNode[] {
  return tokens.map((token, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (token.type) {
      case 'code':
        return <code key={key}>{token.value}</code>;
      case 'bold':
        return <strong key={key}>{token.value}</strong>;
      case 'italic':
        return <em key={key}>{token.value}</em>;
      default:
        return token.value;
    }
  });
}

function CodeBlock({ language, content }: { language: string; content: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts; ignore silently.
    }
  };

  return (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        <span>{language || 'code'}</span>
        <button
          type="button"
          className="copy-code-btn"
          onClick={handleCopy}
          aria-label={copied ? 'Code copied' : `Copy ${language || 'code'} snippet`}
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre>
        <code>{content}</code>
      </pre>
    </div>
  );
}

export function ChatMessage({ message }: ChatMessageProps) {
  if (message.role === 'user') {
    return (
      <div className="message-row user" data-testid="message-user">
        <div className="message-bubble">{message.content}</div>
      </div>
    );
  }

  const rowClass = message.isError ? 'message-row assistant error' : 'message-row assistant';
  const blocks = !message.isError ? parseMessageBlocks(message.content) : [];

  return (
    <div
      className={rowClass}
      data-testid={message.isError ? 'message-error' : 'message-assistant'}
      role={message.isError ? 'alert' : undefined}
    >
      <div className="ai-avatar" aria-hidden="true">
        AI
      </div>
      <div className="message-bubble">
        {message.isStreaming && !message.content ? (
          <div className="typing-indicator" aria-label="My AI is typing">
            <span />
            <span />
            <span />
          </div>
        ) : message.isError ? (
          <p>{message.content}</p>
        ) : (
          blocks.map((block, index) => {
            const blockKey = `${message.id}-b-${index}`;
            if (block.type === 'code') {
              return (
                <CodeBlock key={blockKey} language={block.language} content={block.content} />
              );
            }
            if (block.type === 'list') {
              const ListTag = block.ordered ? 'ol' : 'ul';
              return (
                <ListTag key={blockKey}>
                  {block.items.map((itemTokens, itemIdx) => (
                    <li key={`${blockKey}-li-${itemIdx}`}>
                      {renderInlineTokens(itemTokens, `${blockKey}-li-${itemIdx}`)}
                    </li>
                  ))}
                </ListTag>
              );
            }
            return <p key={blockKey}>{renderInlineTokens(block.tokens, blockKey)}</p>;
          })
        )}
      </div>
    </div>
  );
}
