export type InlineToken =
  | { type: 'text'; value: string }
  | { type: 'code'; value: string }
  | { type: 'bold'; value: string }
  | { type: 'italic'; value: string };

export type MessageBlock =
  | { type: 'code'; language: string; content: string }
  | { type: 'paragraph'; tokens: InlineToken[] }
  | { type: 'list'; ordered: boolean; items: InlineToken[][] };

const INLINE_PATTERN = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g;

export function parseInlineTokens(text: string): InlineToken[] {
  if (!text) {
    return [];
  }

  const tokens: InlineToken[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(INLINE_PATTERN)) {
    const matchIndex = match.index ?? 0;
    const raw = match[0];

    if (matchIndex > lastIndex) {
      tokens.push({ type: 'text', value: text.slice(lastIndex, matchIndex) });
    }

    if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push({ type: 'code', value: raw.slice(1, -1) });
    } else if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push({ type: 'bold', value: raw.slice(2, -2) });
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push({ type: 'italic', value: raw.slice(1, -1) });
    } else {
      tokens.push({ type: 'text', value: raw });
    }

    lastIndex = matchIndex + raw.length;
  }

  if (lastIndex < text.length) {
    tokens.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return tokens;
}

function parseTextSegment(segment: string): MessageBlock[] {
  const blocks: MessageBlock[] = [];
  const lines = segment.split('\n');

  let paragraphLines: string[] = [];
  let listOrdered: boolean | null = null;
  let listItems: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    const joined = paragraphLines.join('\n').trim();
    if (joined) {
      blocks.push({ type: 'paragraph', tokens: parseInlineTokens(joined) });
    }
    paragraphLines = [];
  };

  const flushList = () => {
    if (listItems.length === 0 || listOrdered === null) return;
    blocks.push({
      type: 'list',
      ordered: listOrdered,
      items: listItems.map((item) => parseInlineTokens(item)),
    });
    listItems = [];
    listOrdered = null;
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed) {
      flushParagraph();
      flushList();
      continue;
    }

    const unorderedMatch = /^[-*]\s+(.+)$/.exec(trimmed);
    const orderedMatch = /^\d+\.\s+(.+)$/.exec(trimmed);

    if (unorderedMatch) {
      flushParagraph();
      if (listOrdered === true) {
        flushList();
      }
      listOrdered = false;
      listItems.push(unorderedMatch[1]);
      continue;
    }

    if (orderedMatch) {
      flushParagraph();
      if (listOrdered === false) {
        flushList();
      }
      listOrdered = true;
      listItems.push(orderedMatch[1]);
      continue;
    }

    flushList();
    paragraphLines.push(line);
  }

  flushParagraph();
  flushList();

  return blocks;
}

export function parseMessageBlocks(markdown: string): MessageBlock[] {
  if (!markdown) {
    return [];
  }

  const normalized = markdown.replace(/\r\n?/g, '\n');
  const blocks: MessageBlock[] = [];
  const lines = normalized.split('\n');

  let textBuffer: string[] = [];
  let inCodeBlock = false;
  let codeLanguage = '';
  let codeBuffer: string[] = [];

  const flushText = () => {
    if (textBuffer.length === 0) return;
    blocks.push(...parseTextSegment(textBuffer.join('\n')));
    textBuffer = [];
  };

  for (const line of lines) {
    const fenceMatch = /^```([a-zA-Z0-9_+#.-]*)\s*$/.exec(line.trim());

    if (fenceMatch) {
      if (!inCodeBlock) {
        flushText();
        inCodeBlock = true;
        codeLanguage = fenceMatch[1] || '';
        codeBuffer = [];
      } else {
        blocks.push({
          type: 'code',
          language: codeLanguage,
          content: codeBuffer.join('\n'),
        });
        inCodeBlock = false;
        codeLanguage = '';
        codeBuffer = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeBuffer.push(line);
    } else {
      textBuffer.push(line);
    }
  }

  if (inCodeBlock) {
    // Gracefully handle unclosed fenced code blocks while streaming.
    blocks.push({
      type: 'code',
      language: codeLanguage,
      content: codeBuffer.join('\n'),
    });
  } else {
    flushText();
  }

  return blocks;
}
