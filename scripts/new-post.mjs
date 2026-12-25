#!/usr/bin/env node

import fs from 'node:fs/promises';
import path from 'node:path';
import { stdin, stdout } from 'node:process';
import { emitKeypressEvents } from 'node:readline';
import { createInterface } from 'node:readline/promises';

const PROJECT_ROOT = path.resolve(process.argv[2] || path.resolve(import.meta.dirname, '..'));
const BLOG_ROOT = path.join(PROJECT_ROOT, 'content/blog');
const SITE_TIME_ZONE = 'Asia/Shanghai';
const MAX_SEQUENCE = 999;
const YAML_PLAIN_SCALAR = /^[\p{L}\p{N}][\p{L}\p{N} ._-]*$/u;
const YAML_RESERVED_SCALAR = /^(?:true|false|null|~|yes|no|on|off|y|n)$/i;

const isInteractive = Boolean(stdin.isTTY && stdout.isTTY);
let pipedReadline;
let pipedLines;

try {
  await main();
} catch (error) {
  if (error?.name === 'AbortError') {
    console.error('\n已取消。');
    process.exitCode = 130;
  } else if (error?.code === 'EEXIST') {
    console.error('\n创建失败：同名文章已经存在。');
    process.exitCode = 1;
  } else {
    console.error(`\n创建失败：${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  }
} finally {
  pipedReadline?.close();
}

async function main() {
  const blogStat = await fs.stat(BLOG_ROOT).catch(() => null);
  if (!blogStat?.isDirectory()) {
    throw new Error(`文章目录不存在: ${toPosix(path.relative(PROJECT_ROOT, BLOG_ROOT))}`);
  }

  const title = await askRequired('文章名');
  const filenameTitle = createFilenameTitle(title);
  const [directories, categories] = await Promise.all([
    listBlogDirectories(BLOG_ROOT),
    listBlogCategories(BLOG_ROOT),
  ]);
  const destination = await askDirectory(directories);
  const category = await askCategory(categories);
  const dateKey = formatDateKey(new Date());
  const sequence = await getNextSequence(BLOG_ROOT, dateKey);
  const filename = `${dateKey}-${String(sequence).padStart(3, '0')}-${filenameTitle}.md`;
  const targetDirectory = path.join(BLOG_ROOT, destination);
  const targetPath = path.join(targetDirectory, filename);

  await fs.mkdir(targetDirectory, { recursive: true });
  await fs.writeFile(targetPath, createFrontmatter(category), { encoding: 'utf8', flag: 'wx' });

  console.log(`\n已创建: ${toPosix(path.relative(PROJECT_ROOT, targetPath))}`);
}

async function askRequired(label) {
  while (true) {
    const value = (await askLine(`${label}: `)).trim();
    if (value) return value;
    console.log(`${label}不能为空。`);
  }
}

async function askLine(prompt) {
  if (!isInteractive) {
    pipedReadline ??= createInterface({ input: stdin, crlfDelay: Infinity });
    pipedLines ??= pipedReadline[Symbol.asyncIterator]();
    stdout.write(prompt);
    const { value, done } = await pipedLines.next();
    if (done) {
      throw new Error('输入已结束，无法继续读取。');
    }
    return value;
  }

  const readline = createInterface({ input: stdin, output: stdout });
  try {
    return await readline.question(prompt);
  } finally {
    readline.close();
  }
}

async function listBlogDirectories(root) {
  const directories = [{ relativePath: '', depth: 0 }];

  async function visit(relativePath) {
    const entries = await fs.readdir(path.join(root, relativePath), { withFileTypes: true });
    const childDirectories = entries
      .filter(
        (entry) =>
          entry.isDirectory() &&
          entry.name.toLowerCase() !== 'assets' &&
          !entry.name.startsWith('.') &&
          !entry.name.startsWith('_'),
      )
      .sort((left, right) =>
        left.name.localeCompare(right.name, 'zh-CN', { numeric: true, sensitivity: 'base' }),
      );

    for (const entry of childDirectories) {
      const childRelativePath = path.join(relativePath, entry.name);
      directories.push({
        relativePath: childRelativePath,
        depth: childRelativePath.split(path.sep).length,
      });
      await visit(childRelativePath);
    }
  }

  await visit('');
  return directories;
}

async function listBlogCategories(root) {
  const counts = new Map();

  async function visit(directory) {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        if (
          entry.name.toLowerCase() !== 'assets' &&
          !entry.name.startsWith('.') &&
          !entry.name.startsWith('_')
        ) {
          await visit(entryPath);
        }
        continue;
      }
      if (!entry.isFile() || !entry.name.endsWith('.md')) continue;

      const category = parseFrontmatterCategory(await fs.readFile(entryPath, 'utf8'));
      if (category) {
        counts.set(category, (counts.get(category) ?? 0) + 1);
      }
    }
  }

  await visit(root);
  return [...counts.entries()]
    .sort(
      ([leftName, leftCount], [rightName, rightCount]) =>
        rightCount - leftCount || leftName.localeCompare(rightName, 'zh-CN'),
    )
    .map(([name, count]) => ({ name, count }));
}

async function askDirectory(directories) {
  const options = directories.map((directory) => {
    const displayPath = directory.relativePath ? `blog/${toPosix(directory.relativePath)}` : 'blog';
    return {
      label: `${'  '.repeat(directory.depth)}${displayPath}`,
      value: directory.relativePath,
    };
  });
  options.push({ label: '＋ 新建目录', value: null, accent: true });

  const selected = await selectOption('选择文章目录', options);
  if (selected.value !== null) {
    return selected.value;
  }

  while (true) {
    const answer = (await askLine('新目录（相对 blog，例如 Tools/NewTool）: ')).trim();
    try {
      return parseNewBlogDirectory(answer);
    } catch (error) {
      console.log(error instanceof Error ? error.message : String(error));
    }
  }
}

async function askCategory(categories) {
  const options = categories.map(({ name, count }) => ({
    label: `${name}（${count} 篇）`,
    value: name,
  }));
  options.push({ label: '＋ 新建分类', value: null, accent: true });

  const selected = await selectOption('选择文章分类', options);
  if (selected.value !== null) {
    return selected.value;
  }

  while (true) {
    const answer = (await askLine('新分类名称: ')).trim();
    if (!answer) {
      console.log('分类名称不能为空。');
      continue;
    }
    if (/[\r\n]/.test(answer)) {
      console.log('分类名称只能占一行。');
      continue;
    }
    return answer;
  }
}

async function selectOption(title, options) {
  if (!isInteractive) {
    return selectByNumber(title, options);
  }

  let selectedIndex = 0;
  let offset = 0;
  let renderedLines = 0;
  const visibleCount = Math.max(3, Math.min(options.length, (stdout.rows || 24) - 5));
  const color = (text, code) => (process.env.NO_COLOR ? text : `\x1b[${code}m${text}\x1b[0m`);

  emitKeypressEvents(stdin);
  stdin.setRawMode(true);
  stdin.resume();
  stdout.write('\x1b[?25l');

  return new Promise((resolve, reject) => {
    const render = () => {
      if (selectedIndex < offset) offset = selectedIndex;
      if (selectedIndex >= offset + visibleCount) offset = selectedIndex - visibleCount + 1;

      if (renderedLines > 0) {
        stdout.write(`\x1b[${renderedLines}A\r\x1b[0J`);
      }

      const visibleOptions = options.slice(offset, offset + visibleCount);
      const lines = [
        color(`${title}（↑/↓ 或 j/k 选择 · Enter 确认 · q 取消）`, '1;36'),
        ...visibleOptions.map((option, visibleIndex) => {
          const index = offset + visibleIndex;
          const label = `  ${option.label}`;
          if (index === selectedIndex) {
            return color(`❯ ${option.label}`, '1;30;46');
          }
          return option.accent ? color(label, '1;32') : label;
        }),
      ];

      if (options.length > visibleCount) {
        lines.push(color(`${selectedIndex + 1}/${options.length}`, '2'));
      }

      stdout.write(`${lines.join('\n')}\n`);
      renderedLines = lines.length;
    };

    const cleanup = () => {
      stdin.off('keypress', onKeypress);
      if (stdin.isTTY && stdin.isRaw) {
        stdin.setRawMode(false);
      }
      stdin.pause();
      if (renderedLines > 0) {
        stdout.write(`\x1b[${renderedLines}A\r\x1b[0J`);
      }
      stdout.write('\x1b[?25h');
    };

    const cancel = () => {
      cleanup();
      const error = new Error('Cancelled');
      error.name = 'AbortError';
      reject(error);
    };

    const onKeypress = (input, key) => {
      if ((key.ctrl && key.name === 'c') || key.name === 'escape' || input === 'q') {
        cancel();
        return;
      }

      if (key.name === 'up' || input === 'k') {
        selectedIndex = (selectedIndex - 1 + options.length) % options.length;
        render();
        return;
      }

      if (key.name === 'down' || input === 'j') {
        selectedIndex = (selectedIndex + 1) % options.length;
        render();
        return;
      }

      if (key.name === 'return' || key.name === 'enter') {
        const selected = options[selectedIndex];
        cleanup();
        console.log(`${title}: ${selected.label.trim()}`);
        resolve(selected);
      }
    };

    stdin.on('keypress', onKeypress);
    render();
  });
}

async function selectByNumber(title, options) {
  console.log(`\n${title}:`);
  for (const [index, option] of options.entries()) {
    console.log(`  ${String(index + 1).padStart(2)}. ${option.label}`);
  }

  while (true) {
    const answer = (await askLine('输入编号: ')).trim();
    const index = Number(answer) - 1;
    if (Number.isInteger(index) && index >= 0 && index < options.length) {
      return options[index];
    }
    console.log(`请输入 1-${options.length} 之间的编号。`);
  }
}

function parseNewBlogDirectory(value) {
  const normalizedInput = value.trim().replaceAll('\\', '/');
  if (!normalizedInput) {
    throw new Error('目录不能为空。');
  }
  if (normalizedInput.startsWith('/') || /^[A-Za-z]:\//.test(normalizedInput)) {
    throw new Error('请输入相对 content/blog 的目录路径。');
  }

  const normalizedPath = path.posix.normalize(normalizedInput).replace(/\/+$/, '');
  if (normalizedPath === '.' || normalizedPath === '..' || normalizedPath.startsWith('../')) {
    throw new Error('目录不能跳出 content/blog。');
  }

  const segments = normalizedPath.split('/').filter(Boolean);
  if (
    segments.some(
      (segment) =>
        segment.toLowerCase() === 'assets' || segment.startsWith('.') || segment.startsWith('_'),
    )
  ) {
    throw new Error('目录名不能是 assets，也不能以 . 或 _ 开头。');
  }

  return path.join(...segments);
}

function parseFrontmatterCategory(markdown) {
  const normalized = markdown.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const frontmatter = /^---\n([\s\S]*?)\n---(?:\n|$)/.exec(normalized)?.[1];
  if (!frontmatter) return '';

  const rawValue = /^category:\s*(.*?)\s*$/m.exec(frontmatter)?.[1];
  if (!rawValue) return '';

  if (rawValue.length >= 2 && rawValue.startsWith("'") && rawValue.endsWith("'")) {
    return rawValue.slice(1, -1).replaceAll("''", "'").trim();
  }
  if (rawValue.length >= 2 && rawValue.startsWith('"') && rawValue.endsWith('"')) {
    try {
      const parsed = JSON.parse(rawValue);
      if (typeof parsed === 'string') return parsed.trim();
    } catch {
      // 非标准 JSON 转义时回退到普通文本，避免因为旧文章格式阻塞创建流程。
    }
  }
  return rawValue.trim();
}

function createFrontmatter(category) {
  return `---
description: ''
category: ${formatYamlString(category)}
tags: []
cover: ''
carousel: false
pinned: false
featured: false
slug: ''
draft: true
---

`;
}

function formatYamlString(value) {
  if (YAML_PLAIN_SCALAR.test(value) && /\p{L}/u.test(value) && !YAML_RESERVED_SCALAR.test(value)) {
    return value;
  }
  return JSON.stringify(value);
}

function createFilenameTitle(title) {
  const normalized = title
    .normalize('NFC')
    .replace(/[\\/:*?"<>|\p{Cc}]+/gu, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.\s]+$/g, '');

  if (!/[\p{L}\p{N}]/u.test(normalized)) {
    throw new Error('文章名至少需要包含一个文字或数字。');
  }

  return normalized;
}

function formatDateKey(date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: SITE_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(date)
      .filter((part) => part.type !== 'literal')
      .map((part) => [part.type, part.value]),
  );

  return `${parts.year}-${parts.month}-${parts.day}`;
}

async function getNextSequence(root, dateKey) {
  let maxSequence = 0;
  const pattern = new RegExp(`^${dateKey}-(\\d{3})-.+\\.md$`);

  async function visit(directory) {
    const entries = await fs.readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        await visit(entryPath);
        continue;
      }
      if (!entry.isFile()) continue;

      const match = pattern.exec(entry.name);
      if (match) {
        maxSequence = Math.max(maxSequence, Number(match[1]));
      }
    }
  }

  await visit(root);

  if (maxSequence >= MAX_SEQUENCE) {
    throw new Error(`${dateKey} 的序号已用完（最多 ${MAX_SEQUENCE} 篇）。`);
  }

  return maxSequence + 1;
}

function toPosix(value) {
  return value.split(path.sep).join('/');
}
