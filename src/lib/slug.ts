import { pinyin } from 'pinyin-pro';
import { parseContentFilename } from './content-filename.ts';

export const POST_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

interface SlugSource {
  id: string;
  filePath?: string;
  data: {
    slug?: string;
  };
}

export function slugifyFilename(value: string): string {
  const transliterated = pinyin(value.normalize('NFKC'), {
    toneType: 'none',
    type: 'array',
    nonZh: 'consecutive',
  })
    .join(' ')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  return transliterated
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

export function validatePostSlug(slug: string, source: string): string {
  if (!POST_SLUG_PATTERN.test(slug)) {
    throw new Error(
      `文章“${source}”的 slug“${slug}”不合法。slug 只能包含小写字母、数字和单个连字符。`,
    );
  }
  return slug;
}

export function getContentSlug(post: SlugSource): string {
  if (post.data.slug !== undefined) {
    return validatePostSlug(post.data.slug, post.id);
  }

  const parsed = parseContentFilename(post.filePath ?? post.id);
  const slug = slugifyFilename(parsed.title);

  if (!slug) {
    throw new Error(
      `无法从文章文件名“${post.filePath ?? post.id}”生成拼音 URL。请在 frontmatter 中设置合法的 slug。`,
    );
  }
  return slug;
}

export function getPostSlug(post: SlugSource): string {
  return getContentSlug(post);
}

export function assertUniqueSlugs(posts: SlugSource[], label = '文章'): void {
  const seen = new Map<string, string>();

  posts.forEach((post) => {
    const slug = getContentSlug(post);
    const previous = seen.get(slug);
    if (previous) {
      throw new Error(
        `${label} URL 冲突：“${slug}”同时来自“${previous}”和“${post.filePath ?? post.id}”。`,
      );
    }
    seen.set(slug, post.filePath ?? post.id);
  });
}

export function assertUniquePostSlugs(posts: SlugSource[]): void {
  assertUniqueSlugs(posts);
}
