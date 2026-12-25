import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PASSTHROUGH_PATTERN = /^(?:https?:|data:|blob:|#)/i;
const DEFAULT_CONTENT_ROOT = path.resolve(process.cwd(), 'content');

function decodePath(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function toFsPath(filePath: string): string {
  return filePath.startsWith('file:') ? fileURLToPath(filePath) : filePath;
}

export function isPublicOrRemoteAssetUrl(value: string): boolean {
  const trimmed = value.trim();
  return !trimmed || PASSTHROUGH_PATTERN.test(trimmed) || trimmed.startsWith('/');
}

export function normalizeTyporaAssetUrl(
  value: string,
  filePath: string,
  contentRoot = DEFAULT_CONTENT_ROOT,
): string {
  if (PASSTHROUGH_PATTERN.test(value)) return value;

  const sourcePath = toFsPath(filePath);
  const sourceDir = path.dirname(sourcePath);
  const filename = path.basename(sourcePath, path.extname(sourcePath));
  const normalized = value
    .replaceAll('${filename}', filename)
    .replaceAll('$filename', filename)
    .replaceAll('\\', '/');

  if (!normalized.startsWith('/')) return normalized;

  const relativePath = normalized.replace(/^\/+/, '');
  const diskPath = path.resolve(sourceDir, decodePath(relativePath));
  const root = path.resolve(contentRoot);
  const insideContent = diskPath.startsWith(`${root}${path.sep}`);

  return insideContent && existsSync(diskPath) ? `./${relativePath}` : normalized;
}
