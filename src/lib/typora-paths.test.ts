import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { isPublicOrRemoteAssetUrl, normalizeTyporaAssetUrl } from './typora-paths.ts';

test('normalizes Typora filename tokens and Windows separators', () => {
  const source = path.join(tmpdir(), '2026-12-20-001-测试文章.md');

  assert.equal(
    normalizeTyporaAssetUrl('./${filename}.assets/cover.png', source),
    './2026-12-20-001-测试文章.assets/cover.png',
  );
  assert.equal(
    normalizeTyporaAssetUrl('assets\\$filename.png', source),
    'assets/2026-12-20-001-测试文章.png',
  );
});

test('resolves content-root Typora paths relative to the Markdown file', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'typora-paths-'));
  const contentRoot = path.join(root, 'content');
  const sourceDir = path.join(contentRoot, 'blog', 'Test');
  const assetPath = path.join(sourceDir, 'assets', 'cover.png');
  mkdirSync(path.dirname(assetPath), { recursive: true });
  writeFileSync(assetPath, 'image');

  const source = path.join(sourceDir, '2026-12-20-001-测试文章.md');
  assert.equal(
    normalizeTyporaAssetUrl('/assets/cover.png', source, contentRoot),
    './assets/cover.png',
  );
  assert.equal(
    normalizeTyporaAssetUrl('/assets/missing.png', source, contentRoot),
    '/assets/missing.png',
  );
  assert.equal(
    normalizeTyporaAssetUrl('/img/projects/cover.png', source, contentRoot),
    '/img/projects/cover.png',
  );
});

test('keeps remote and public URLs unchanged', () => {
  const source = path.join(tmpdir(), '2026-12-20-001-测试文章.md');

  assert.equal(
    normalizeTyporaAssetUrl('https://example.com/cover.png', source),
    'https://example.com/cover.png',
  );
  assert.equal(isPublicOrRemoteAssetUrl('/img/projects/cover.png'), true);
  assert.equal(isPublicOrRemoteAssetUrl('https://example.com/cover.png'), true);
  assert.equal(isPublicOrRemoteAssetUrl('./assets/cover.png'), false);
  assert.equal(isPublicOrRemoteAssetUrl('assets/cover.png'), false);
});
