export const CONTENT_FILENAME_PATTERN = /^(\d{4})-(\d{2})-(\d{2})-(\d{3})-(.+)\.md$/;

export interface ParsedContentFilename {
  filename: string;
  date: Date;
  dateKey: string;
  sequence: number;
  sequenceText: string;
  title: string;
}

export interface ContentEntrySource {
  id: string;
  filePath?: string;
}

function normalizePath(value: string): string {
  return value.replaceAll('\\', '/').replace(/^\.?\//, '');
}

export function parseContentFilename(source: string): ParsedContentFilename {
  const normalized = normalizePath(source);
  const leaf = normalized.split('/').at(-1) ?? '';
  const filename = /\.md$/i.test(leaf) ? leaf : `${leaf}.md`;
  const match = CONTENT_FILENAME_PATTERN.exec(filename);

  if (!match) {
    throw new Error(`内容文件名“${source}”不符合 YYYY-MM-DD-NNN-标题.md 规范。`);
  }

  const filenameMatch = match[0]!;
  const yearText = match[1]!;
  const monthText = match[2]!;
  const dayText = match[3]!;
  const sequenceText = match[4]!;
  const title = match[5]!;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const sequence = Number(sequenceText);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    throw new Error(`内容文件名“${source}”包含无效日期。`);
  }

  if (sequence < 1) {
    throw new Error(`内容文件名“${source}”的序号必须在 001–999 之间。`);
  }

  if (!title || title !== title.trim()) {
    throw new Error(`内容文件名“${source}”必须在序号后包含非空标题。`);
  }

  return {
    filename: filenameMatch,
    date,
    dateKey: `${yearText}-${monthText}-${dayText}`,
    sequence,
    sequenceText,
    title,
  };
}

export function getCollectionRelativePath(entry: ContentEntrySource, collection: string): string {
  const source = normalizePath(entry.filePath ?? entry.id);
  const contentMarker = `content/${collection}/`;
  const nestedMarker = `/${contentMarker}`;
  const markerIndex = source.lastIndexOf(nestedMarker);

  if (markerIndex >= 0) {
    return source.slice(markerIndex + nestedMarker.length);
  }

  if (source.startsWith(contentMarker)) {
    return source.slice(contentMarker.length);
  }

  if (source.startsWith(`${collection}/`)) {
    return source.slice(collection.length + 1);
  }

  return source;
}

export function getContentTitle(entry: ContentEntrySource): string {
  return parseContentFilename(entry.filePath ?? entry.id).title;
}

export function getContentDate(entry: ContentEntrySource): Date {
  return parseContentFilename(entry.filePath ?? entry.id).date;
}

export function compareContentOrder(
  left: Pick<ParsedContentFilename, 'date' | 'sequence'>,
  right: Pick<ParsedContentFilename, 'date' | 'sequence'>,
): number {
  return right.date.getTime() - left.date.getTime() || right.sequence - left.sequence;
}

export function assertUniqueContentSequences(
  entries: ContentEntrySource[],
  collection: string,
): void {
  const seen = new Map<string, string>();

  entries.forEach((entry) => {
    const relativePath = getCollectionRelativePath(entry, collection);
    const parsed = parseContentFilename(relativePath);
    const key = `${parsed.dateKey}-${parsed.sequenceText}`;
    const previous = seen.get(key);

    if (previous) {
      throw new Error(
        `内容序号冲突：${collection} 集合中的“${previous}”和“${relativePath}”都使用了 ${key}。`,
      );
    }

    seen.set(key, relativePath);
  });
}
