import assert from 'node:assert/strict';
import test from 'node:test';
import {
  assertUniqueContentSequences,
  compareContentOrder,
  getContentDate,
  getCollectionRelativePath,
  parseContentFilename,
} from './content-filename.ts';

test('parses date, sequence, and exact title from a content filename', () => {
  const parsed = parseContentFilename(
    'content/blog/Ops/Nginx/2026-10-28-003-静态站发布，别把整个仓库一起推.md',
  );

  assert.equal(parsed.date.toISOString(), '2026-10-28T00:00:00.000Z');
  assert.equal(parsed.dateKey, '2026-10-28');
  assert.equal(parsed.sequence, 3);
  assert.equal(parsed.title, '静态站发布，别把整个仓库一起推');
});

test('rejects non-canonical content filenames', () => {
  assert.throws(() => parseContentFilename('2026-10-28-文章.md'), /不符合/);
  assert.throws(() => parseContentFilename('2026-10-28-03-文章.md'), /不符合/);
  assert.throws(() => parseContentFilename('2026-10-28-000-文章.md'), /001–999/);
  assert.throws(() => parseContentFilename('2026-02-30-001-文章.md'), /无效日期/);
  assert.throws(() => parseContentFilename('2026-10-28-001-.md'), /不符合/);
});

test('reads the publication date from a content entry', () => {
  const date = getContentDate({
    id: 'Ops/Nginx/2026-10-28-003-静态站发布，别把整个仓库一起推',
    filePath: 'content/blog/Ops/Nginx/2026-10-28-003-静态站发布，别把整个仓库一起推.md',
  });

  assert.equal(date.toISOString(), '2026-10-28T00:00:00.000Z');
});

test('extracts collection-relative paths from the top-level content directory', () => {
  assert.equal(
    getCollectionRelativePath(
      {
        id: 'nested',
        filePath: '/workspace/blog/content/blog/Ops/Nginx/2026-10-28-003-静态站发布.md',
      },
      'blog',
    ),
    'Ops/Nginx/2026-10-28-003-静态站发布.md',
  );
  assert.equal(
    getCollectionRelativePath(
      {
        id: 'relative',
        filePath: 'content/topics/STM32/2026-10-28-001-文章.md',
      },
      'topics',
    ),
    'STM32/2026-10-28-001-文章.md',
  );
});

test('sorts newer dates first and higher same-day sequence first', () => {
  const older = parseContentFilename('2026-10-28-001-older.md');
  const later = parseContentFilename('2026-10-29-001-later.md');
  const sameDaySecond = parseContentFilename('2026-10-28-002-second.md');

  assert.ok(compareContentOrder(later, sameDaySecond) < 0);
  assert.ok(compareContentOrder(sameDaySecond, older) < 0);
});

test('rejects duplicate date and sequence pairs inside one collection', () => {
  assert.throws(
    () =>
      assertUniqueContentSequences(
        [
          {
            id: 'one',
            filePath: 'content/blog/A/2026-10-28-001-one.md',
          },
          {
            id: 'two',
            filePath: 'content/blog/B/2026-10-28-001-two.md',
          },
        ],
        'blog',
      ),
    /内容序号冲突/,
  );
});
