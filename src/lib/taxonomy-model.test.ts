import assert from 'node:assert/strict';
import test from 'node:test';
import { buildTaxonomyTerms, categoryPath, tagPath, taxonomySlug } from './taxonomy-model.ts';

test('converts Chinese and mixed taxonomy names to pinyin slugs', () => {
  assert.equal(categoryPath('二分查找'), '/category/er-fen-cha-zhao/');
  assert.equal(tagPath('Java 包装类'), '/tag/java-bao-zhuang-lei/');
  assert.equal(taxonomySlug('CI/CD', '文章标签'), 'ci-cd');
});

test('builds taxonomy terms with slugs and counts', () => {
  const terms = buildTaxonomyTerms(
    ['二分查找', 'AI 编程', '二分查找', 'AI 编程', '二分查找'],
    '文章分类',
  );

  assert.deepEqual(terms, [
    { name: '二分查找', slug: 'er-fen-cha-zhao', count: 3 },
    { name: 'AI 编程', slug: 'ai-bian-cheng', count: 2 },
  ]);
});

test('rejects taxonomy slug collisions', () => {
  assert.throws(() => buildTaxonomyTerms(['C++', 'C#'], '文章标签'), /文章标签 URL 冲突/);
});
