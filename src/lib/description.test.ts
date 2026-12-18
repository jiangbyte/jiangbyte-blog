import assert from 'node:assert/strict';
import test from 'node:test';
import { getPostDescription, stripMarkdown } from './description.ts';

test('keeps an explicit description unchanged', () => {
  assert.equal(
    getPostDescription({
      body: '正文内容',
      data: { description: '  手工编写摘要  ' },
    }),
    '手工编写摘要',
  );
});

test('builds a plain-text description from Markdown when missing', () => {
  assert.equal(
    getPostDescription({
      body: '## 开始\n\n这是 **正文**，包含[链接](https://example.com)和`代码`。\n\n```ts\nhidden()\n```',
      data: {},
    }),
    '开始 这是 正文 ，包含链接和 代码 。',
  );
});

test('treats an empty description as missing', () => {
  assert.equal(getPostDescription({ body: '自动摘要', data: { description: '   ' } }), '自动摘要');
});

test('truncates automatic descriptions to 160 characters', () => {
  const description = getPostDescription({ body: '字'.repeat(200), data: {} });
  assert.equal([...description].length, 160);
  assert.equal(description.endsWith('…'), true);
});

test('strips headings, images, links and HTML', () => {
  assert.equal(
    stripMarkdown('# 标题\n![图](a.png)\n[文字](b.md)\n<div>内容</div>'),
    '标题 文字 内容',
  );
});
