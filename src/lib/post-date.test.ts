import assert from 'node:assert/strict';
import test from 'node:test';
import { parsePostDateFromFilename } from './post-date.ts';

test('parses a YYYY-MM-DD prefix from a post filename', () => {
  const date = parsePostDateFromFilename('Ops/Nginx/2026-10-28-001-https-guide.md');
  assert.equal(date?.toISOString(), '2026-10-28T00:00:00.000Z');
});

test('returns null when a filename has no sequence or title', () => {
  assert.equal(parsePostDateFromFilename('Ops/Nginx/2026-10-28-https-guide.md'), null);
  assert.equal(parsePostDateFromFilename('Ops/Nginx/https-guide.md'), null);
});

test('rejects an invalid calendar date in a filename prefix', () => {
  assert.equal(parsePostDateFromFilename('2026-02-30-001-invalid.md'), null);
});

test('rejects a zero sequence', () => {
  assert.equal(parsePostDateFromFilename('2026-10-28-000-invalid.md'), null);
});
