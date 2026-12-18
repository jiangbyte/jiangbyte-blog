import assert from 'node:assert/strict';
import test from 'node:test';
import { assertUniquePostSlugs, getPostSlug, slugifyFilename } from './slug.ts';

test('keeps existing ASCII filenames stable', () => {
  assert.equal(slugifyFilename('markdown-showcase'), 'markdown-showcase');
});

test('converts mixed Chinese and English filenames to pinyin', () => {
  assert.equal(slugifyFilename('用 Astro 搭博客'), 'yong-astro-da-bo-ke');
});

test('normalizes punctuation and numbers', () => {
  assert.equal(slugifyFilename('中文标题：测试 2026'), 'zhong-wen-biao-ti-ce-shi-2026');
  assert.equal(slugifyFilename('🚀发布'), 'fa-bu');
});

test('allows a validated explicit slug override', () => {
  const post = { id: '中文文章', data: { slug: 'manual-post' } };
  assert.equal(getPostSlug(post), 'manual-post');
});

test('rejects invalid explicit slugs', () => {
  assert.throws(() => getPostSlug({ id: 'example', data: { slug: '中文-slug' } }), /不合法/);
});

test('rejects filenames that cannot produce a slug', () => {
  assert.throws(() => getPostSlug({ id: '🚀', data: {} }), /无法从文章文件名/);
});

test('rejects duplicate generated slugs', () => {
  assert.throws(
    () =>
      assertUniquePostSlugs([
        { id: '用 Astro 搭博客', data: {} },
        { id: '用-Astro-搭博客', data: {} },
      ]),
    /文章 URL 冲突/,
  );
});
