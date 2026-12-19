import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  hasCollectionMarkdown,
  hasTopicArticles,
  hasTopicReadmes,
  validateContentLayout,
} from './content-layout.ts';

function withContentRoot(run: (root: string) => void) {
  const root = mkdtempSync(path.join(tmpdir(), 'blog-content-layout-'));
  try {
    run(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function writeMarkdown(root: string, relativePath: string) {
  const target = path.join(root, relativePath);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, '---\ndescription: test\n---\n', 'utf8');
}

test('accepts topic directories, flat projects, and per-collection sequences', () => {
  withContentRoot((root) => {
    writeMarkdown(root, 'topics/STM32/README.md');
    writeMarkdown(root, 'topics/STM32/2026-12-19-001-第一篇文章.md');
    writeMarkdown(root, 'projects/2026-12-19-001-项目.md');
    writeMarkdown(root, 'blog/Ops/2026-12-19-001-博客.md');

    assert.doesNotThrow(() => validateContentLayout(root));
    assert.equal(hasCollectionMarkdown('topics', root), true);
    assert.equal(hasTopicArticles(root), true);
    assert.equal(hasTopicReadmes(root), true);
    assert.equal(hasCollectionMarkdown('pages', root), false);
  });
});

test('rejects nested articles inside a topic or directly under the wrong collection', () => {
  withContentRoot((root) => {
    writeMarkdown(root, 'topics/STM32/README.md');
    writeMarkdown(root, 'topics/STM32/子目录/2026-12-19-001-文章.md');
    assert.throws(() => validateContentLayout(root), /内容目录结构不合法/);
  });

  withContentRoot((root) => {
    writeMarkdown(root, 'projects/子目录/2026-12-19-001-项目.md');
    assert.throws(() => validateContentLayout(root), /内容目录结构不合法/);
  });
});

test('requires a README in every topic directory', () => {
  withContentRoot((root) => {
    writeMarkdown(root, 'topics/STM32/2026-12-19-001-文章.md');
    assert.throws(() => validateContentLayout(root), /缺少 README\.md/);
  });
});

test('rejects duplicate date and sequence within one collection', () => {
  withContentRoot((root) => {
    writeMarkdown(root, 'projects/2026-12-19-001-项目一.md');
    writeMarkdown(root, 'projects/2026-12-19-001-项目二.md');

    assert.throws(() => validateContentLayout(root), /内容序号冲突/);
  });
});
