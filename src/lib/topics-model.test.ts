import assert from 'node:assert/strict';
import test from 'node:test';
import { buildTopicGroups } from './topics-model.ts';

test('groups articles by topic directory and orders newest first', () => {
  const groups = buildTopicGroups([
    {
      id: 'stm32-ru-men',
      filePath: 'src/content/topics/STM32 入门/2026-10-01-001-旧文章.md',
      data: {},
    },
    {
      id: 'stm32-ru-men',
      filePath: 'src/content/topics/STM32 入门/2026-11-01-002-新文章.md',
      data: {},
    },
    {
      id: 'nginx',
      filePath: 'src/content/topics/Nginx/2026-10-15-001-反向代理.md',
      data: {},
    },
  ]);

  assert.deepEqual(
    groups.map((group) => group.name),
    ['STM32 入门', 'Nginx'],
  );
  assert.deepEqual(
    groups[0]?.articles.map((article) => article.filename.title),
    ['新文章', '旧文章'],
  );
  assert.equal(groups[0]?.slug, 'stm32-ru-men');
});

test('rejects duplicate topic slugs', () => {
  assert.throws(
    () =>
      buildTopicGroups([
        {
          id: 'topic-a',
          filePath: 'src/content/topics/Topic A/2026-10-01-001-one.md',
          data: {},
        },
        {
          id: 'topic-b',
          filePath: 'src/content/topics/Topic-A/2026-10-01-002-two.md',
          data: {},
        },
      ]),
    /专题 URL 冲突/,
  );
});

test('puts pinned topic articles first without changing the topic latest date', () => {
  const groups = buildTopicGroups([
    {
      id: 'old',
      filePath: 'src/content/topics/示例/2026-11-01-001-旧文章.md',
      data: { pinned: true },
    },
    {
      id: 'new',
      filePath: 'src/content/topics/示例/2026-12-01-001-新文章.md',
      data: {},
    },
  ]);

  assert.deepEqual(
    groups[0]?.articles.map((article) => article.filename.title),
    ['旧文章', '新文章'],
  );
  assert.equal(groups[0]?.latestDate.toISOString(), '2026-12-01T00:00:00.000Z');
});
