import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildProjectCategories,
  filterProjectsByCategory,
  parseProjectCategory,
} from './project-category.ts';

test('parses a single project category with a pinyin URL', () => {
  const category = parseProjectCategory('前端');
  assert.equal(category.name, '前端');
  assert.equal(category.slug, 'qian-duan');
  assert.equal(category.href, '/projects/category/qian-duan/');
});

test('rejects hierarchical and empty project categories', () => {
  assert.throws(() => parseProjectCategory('个人项目/前端'), /必须为单个分类/);
  assert.throws(() => parseProjectCategory('   '), /不能为空/);
});

test('builds flat project categories with counts', () => {
  const categories = buildProjectCategories([
    { category: '前端' },
    { category: '工具' },
    { category: '前端' },
    { category: '验证' },
  ]);

  assert.deepEqual(
    categories.map((category) => [category.name, category.slug, category.count]),
    [
      ['前端', 'qian-duan', 2],
      ['工具', 'gong-ju', 1],
      ['验证', 'yan-zheng', 1],
    ],
  );
});

test('filters projects by one category and rejects slug collisions', () => {
  const projects = [
    { id: '1', category: parseProjectCategory('前端') },
    { id: '2', category: parseProjectCategory('工具') },
    { id: '3', category: parseProjectCategory('前端') },
  ];

  assert.deepEqual(
    filterProjectsByCategory(projects, 'qian-duan').map(({ id }) => id),
    ['1', '3'],
  );
  assert.throws(
    () => buildProjectCategories([{ category: 'C++' }, { category: 'C#' }]),
    /项目分类 URL 冲突/,
  );
});
