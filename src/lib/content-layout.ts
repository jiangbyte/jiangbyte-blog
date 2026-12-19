import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { CONTENT_FILENAME_PATTERN, parseContentFilename } from './content-filename.ts';

const COLLECTIONS = new Set(['blog', 'topics', 'projects', 'pages']);

function walkMarkdownFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true })
    .sort((left, right) => left.name.localeCompare(right.name))
    .flatMap((entry) => {
      const target = path.join(directory, entry.name);
      if (entry.isDirectory()) return walkMarkdownFiles(target);
      return entry.isFile() && /\.md$/i.test(entry.name) ? [target] : [];
    });
}

export function validateContentLayout(
  contentRoot = path.resolve(process.cwd(), 'src', 'content'),
): void {
  if (!existsSync(contentRoot)) return;

  const seenSequences = new Map<string, Map<string, string>>();
  const topicDirectories = new Set<string>();
  const topicReadmes = new Set<string>();

  walkMarkdownFiles(contentRoot).forEach((filePath) => {
    const relativePath = path.relative(contentRoot, filePath).split(path.sep).join('/');
    const segments = relativePath.split('/');
    const collection = segments[0] ?? '';
    const collectionRelativePath = segments.slice(1).join('/');

    if (!COLLECTIONS.has(collection) || !collectionRelativePath) {
      throw new Error(
        `内容 Markdown 必须放在 blog、topics、projects 或 pages 集合目录中：${relativePath}`,
      );
    }

    const collectionSegments = segments.slice(1);

    if (collection === 'topics' && collectionSegments.length === 2) {
      const [topicName, filename] = collectionSegments;
      if (topicName && filename === 'README.md') {
        topicDirectories.add(topicName);
        topicReadmes.add(topicName);
        return;
      }
    }

    if (collectionSegments.at(-1) === 'README.md') {
      throw new Error(`README.md 只能位于 topics/<专题目录>/README.md：${relativePath}`);
    }

    const validLayout =
      collection === 'blog'
        ? collectionSegments.length >= 1
        : collection === 'topics'
          ? collectionSegments.length === 2
          : collectionSegments.length === 1;

    if (!validLayout) {
      const expected =
        collection === 'topics' ? 'topics/<专题目录>/<文章>.md' : `${collection}/<文章>.md`;
      throw new Error(`内容目录结构不合法：“${relativePath}”，应为 ${expected}。`);
    }

    const filename = collectionSegments.at(-1) ?? '';
    if (!CONTENT_FILENAME_PATTERN.test(filename)) {
      throw new Error(`内容文件名“${relativePath}”不符合 YYYY-MM-DD-NNN-标题.md 规范。`);
    }

    const parsed = parseContentFilename(filename);
    if (collection === 'topics' && collectionSegments[0]) {
      topicDirectories.add(collectionSegments[0]);
    }

    const collectionSequences = seenSequences.get(collection) ?? new Map<string, string>();
    const key = `${parsed.dateKey}-${parsed.sequenceText}`;
    const previous = collectionSequences.get(key);

    if (previous) {
      throw new Error(
        `内容序号冲突：${collection} 集合中的“${previous}”和“${collectionRelativePath}”都使用了 ${key}。`,
      );
    }

    collectionSequences.set(key, collectionRelativePath);
    seenSequences.set(collection, collectionSequences);
  });

  topicDirectories.forEach((topicName) => {
    if (!topicReadmes.has(topicName)) {
      throw new Error(`专题“${topicName}”缺少 README.md。`);
    }
  });
}

export function hasCollectionMarkdown(
  collection: 'blog' | 'topics' | 'projects' | 'pages',
  contentRoot = path.resolve(process.cwd(), 'src', 'content'),
): boolean {
  const directory = path.join(contentRoot, collection);
  if (!existsSync(directory)) return false;
  return walkMarkdownFiles(directory).length > 0;
}

export function hasTopicArticles(
  contentRoot = path.resolve(process.cwd(), 'src', 'content'),
): boolean {
  const directory = path.join(contentRoot, 'topics');
  if (!existsSync(directory)) return false;
  return walkMarkdownFiles(directory).some((file) => path.basename(file) !== 'README.md');
}

export function hasTopicReadmes(
  contentRoot = path.resolve(process.cwd(), 'src', 'content'),
): boolean {
  const directory = path.join(contentRoot, 'topics');
  if (!existsSync(directory)) return false;
  return walkMarkdownFiles(directory).some((file) => path.basename(file) === 'README.md');
}
