import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_GEMINI_MODEL,
  MAX_HISTORY_MESSAGES,
  MAX_MESSAGE_LENGTH,
  formatGeminiError,
  resolveGeminiModel,
  toGeminiContents,
  validateChatRequest,
} from './chatValidation';
import { parseInlineTokens, parseMessageBlocks } from './chatFormatter';

test('validateChatRequest accepts valid user and multi-turn messages', () => {
  const result = validateChatRequest({
    messages: [
      { role: 'assistant', content: 'Welcome!' },
      { role: 'user', content: '  Hello Gemini  ' },
    ],
  });

  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.messages.length, 2);
    assert.equal(result.messages[1].content, 'Hello Gemini');
  }
});

test('validateChatRequest rejects empty, oversized, or invalid payloads', () => {
  assert.equal(validateChatRequest(null).ok, false);
  assert.equal(validateChatRequest({ messages: [] }).ok, false);
  assert.equal(
    validateChatRequest({ messages: [{ role: 'user', content: '   ' }] }).ok,
    false
  );
  assert.equal(
    validateChatRequest({
      messages: [{ role: 'user', content: 'a'.repeat(MAX_MESSAGE_LENGTH + 1) }],
    }).ok,
    false
  );
  assert.equal(
    validateChatRequest({ messages: [{ role: 'system', content: 'hi' }] }).ok,
    false
  );
  assert.equal(
    validateChatRequest({ messages: [{ role: 'assistant', content: 'hi' }] }).ok,
    false
  );
});

test('toGeminiContents drops leading assistant greeting, maps roles, and caps history', () => {
  const contents = toGeminiContents([
    { role: 'assistant', content: 'Hi! How can I help?' },
    { role: 'user', content: 'First question' },
    { role: 'assistant', content: 'First answer' },
    { role: 'user', content: 'Second question' },
  ]);

  assert.deepEqual(contents, [
    { role: 'user', parts: [{ text: 'First question' }] },
    { role: 'model', parts: [{ text: 'First answer' }] },
    { role: 'user', parts: [{ text: 'Second question' }] },
  ]);

  const longHistory = Array.from({ length: MAX_HISTORY_MESSAGES + 10 }, (_, idx) => ({
    role: (idx % 2 === 0 ? 'user' : 'assistant') as 'user' | 'assistant',
    content: `msg-${idx}`,
  }));
  const trimmed = toGeminiContents(longHistory);
  assert.ok(trimmed.length <= MAX_HISTORY_MESSAGES);
  assert.equal(trimmed[0].role, 'user');
});

test('resolveGeminiModel falls back to gemini-4-hydrogen for missing or deprecated models', () => {
  assert.equal(resolveGeminiModel(undefined), DEFAULT_GEMINI_MODEL);
  assert.equal(resolveGeminiModel('gpt-4o-mini'), DEFAULT_GEMINI_MODEL);
  assert.equal(resolveGeminiModel('gemini-1.5-flash'), DEFAULT_GEMINI_MODEL);
  assert.equal(resolveGeminiModel('gemini-2.0-flash'), DEFAULT_GEMINI_MODEL);
  assert.equal(resolveGeminiModel('gemini-4-hydrogen'), 'gemini-4-hydrogen');
});

test('formatGeminiError maps API status codes cleanly', () => {
  const authErr = formatGeminiError(Object.assign(new Error('API_KEY_INVALID'), { status: 400 }));
  assert.match(authErr.message, /Settings > Secrets/);

  const quotaErr = formatGeminiError(Object.assign(new Error('RESOURCE_EXHAUSTED'), { status: 429 }));
  assert.equal(quotaErr.status, 429);
});

test('parseMessageBlocks handles paragraphs, code blocks, lists, and unclosed streaming fences', () => {
  const sample = [
    'Here is **bold** and `inline` code:',
    '',
    '```js',
    'console.log("hello");',
    '```',
    '',
    '- First item',
    '- Second *item*',
  ].join('\n');

  const blocks = parseMessageBlocks(sample);
  assert.equal(blocks.length, 3);
  assert.equal(blocks[0].type, 'paragraph');
  assert.equal(blocks[1].type, 'code');
  if (blocks[1].type === 'code') {
    assert.equal(blocks[1].language, 'js');
    assert.equal(blocks[1].content, 'console.log("hello");');
  }
  assert.equal(blocks[2].type, 'list');
  if (blocks[2].type === 'list') {
    assert.equal(blocks[2].ordered, false);
    assert.equal(blocks[2].items.length, 2);
  }

  // Unclosed code fence while streaming should still parse safely as code block
  const streaming = parseMessageBlocks('```ts\nconst x = 1;');
  assert.equal(streaming.length, 1);
  assert.equal(streaming[0].type, 'code');
});

test('parseInlineTokens treats raw HTML tags as literal text', () => {
  const tokens = parseInlineTokens('<script>alert(1)</script> and **ok**');
  assert.deepEqual(tokens, [
    { type: 'text', value: '<script>alert(1)</script> and ' },
    { type: 'bold', value: 'ok' },
  ]);
});
