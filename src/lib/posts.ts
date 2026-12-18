import { getCollection, type CollectionEntry } from 'astro:content';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { parsePostDateFromFilename } from './post-date';
import { assertUniquePostSlugs, getPostSlug } from './slug';

export type Post = CollectionEntry<'blog'>;
export const POSTS_PER_PAGE = 10;

export interface DatedPost {
  post: Post;
  createdAt: Date;
}

export async function getPublishedPostsWithDates(): Promise<DatedPost[]> {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  assertUniquePostSlugs(posts);
  const datedPosts = await Promise.all(
    posts.map(async (post) => {
      const filePath = path.resolve(
        process.cwd(),
        post.filePath ?? path.join('src', 'content', 'blog', `${post.id}.md`),
      );
      const filenameDate = parsePostDateFromFilename(filePath);
      const file = filenameDate ? undefined : await stat(filePath);
      const createdAt =
        filenameDate?.getTime() ?? (file!.birthtimeMs > 0 ? file!.birthtimeMs : file!.mtimeMs);

      return { post, createdAt: new Date(createdAt) };
    }),
  );

  return datedPosts
    .sort(
      (left, right) =>
        right.createdAt.getTime() - left.createdAt.getTime() ||
        left.post.id.localeCompare(right.post.id),
    )
    .map((entry) => entry);
}

export async function getPublishedPosts(): Promise<Post[]> {
  return (await getPublishedPostsWithDates())
    .map(({ post }) => post)
    .sort((left, right) => Number(right.data.pinned) - Number(left.data.pinned));
}

export async function getCarouselPosts(): Promise<Post[]> {
  return (await getPublishedPostsWithDates())
    .map(({ post }) => post)
    .filter((post) => post.data.carousel)
    .sort((left, right) => Number(right.data.featured) - Number(left.data.featured));
}

export function postPath(post: Post): string {
  return `/posts/${getPostSlug(post)}/`;
}

export async function getPostPagination() {
  const allPosts = await getPublishedPosts();
  const { pages, totalPages } = paginatePosts(allPosts);

  return { allPosts, pages, totalPages };
}

export function postPagePath(page: number): string {
  return page === 1 ? '/' : `/page/${page}/`;
}

export function paginateItems<T>(items: T[], perPage = POSTS_PER_PAGE) {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const pages = Array.from({ length: totalPages }, (_, index) => ({
    currentPage: index + 1,
    items: items.slice(index * perPage, (index + 1) * perPage),
  }));

  return { pages, totalPages };
}

export function paginatePosts(posts: Post[], perPage = POSTS_PER_PAGE) {
  const { pages, totalPages } = paginateItems(posts, perPage);
  return {
    pages: pages.map(({ currentPage, items }) => ({
      currentPage,
      posts: items,
    })),
    totalPages,
  };
}

export function readingTime(body: string | undefined): number {
  const text = body?.replace(/```[\s\S]*?```/g, '').replace(/[#>*_`[\]-]/g, '') ?? '';
  const chineseCharacters = text.match(/[\u3400-\u9fff]/g)?.length ?? 0;
  const words = text
    .replace(/[\u3400-\u9fff]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  return Math.max(1, Math.ceil((chineseCharacters + words) / 400));
}
