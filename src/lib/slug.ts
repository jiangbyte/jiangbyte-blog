import { pinyin } from 'pinyin-pro';

export const POST_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

interface SlugSource {
  id: string;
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

export function getPostSlug(post: SlugSource): string {
  if (post.data.slug !== undefined) {
    return validatePostSlug(post.data.slug, post.id);
  }

  const filename =
    post.id
      .split('/')
      .at(-1)
      ?.replace(/\.(?:md|mdx)$/i, '') ?? '';
  const slug = slugifyFilename(filename);

  if (!slug) {
    throw new Error(
      `无法从文章文件名“${post.id}”生成拼音 URL。请在 frontmatter 中设置合法的 slug。`,
    );
  }
  return slug;
}

export function assertUniquePostSlugs(posts: SlugSource[]): void {
  const seen = new Map<string, string>();

  posts.forEach((post) => {
    const slug = getPostSlug(post);
    const previous = seen.get(slug);
    if (previous) {
      throw new Error(`文章 URL 冲突：“${slug}”同时来自“${previous}”和“${post.id}”。`);
    }
    seen.set(slug, post.id);
  });
}
