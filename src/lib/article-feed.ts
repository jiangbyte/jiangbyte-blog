import type { CoverAsset } from './covers';
import { getPostDescription } from './description';
import { getPublishedPostsWithDates, paginateItems, postPath, type DatedPost } from './posts';
import { getPublishedProjectsWithDates, projectPath } from './projects';
import { getTopics, topicArticlePath, type TopicArticle } from './topics';

export type ArticleFeedEntry =
  | ({ kind: 'blog' } & DatedPost)
  | {
      kind: 'topic';
      article: TopicArticle;
      createdAt: Date;
      title: string;
      sequence: number;
    };

function compareArticleEntries(left: ArticleFeedEntry, right: ArticleFeedEntry): number {
  return (
    right.createdAt.getTime() - left.createdAt.getTime() ||
    right.sequence - left.sequence ||
    left.kind.localeCompare(right.kind) ||
    left.title.localeCompare(right.title, 'zh-CN')
  );
}

export function articleEntryIsPinned(entry: ArticleFeedEntry): boolean {
  return entry.kind === 'blog' ? entry.post.data.pinned : entry.article.entry.data.pinned;
}

export function articleEntryTags(entry: ArticleFeedEntry): string[] {
  return entry.kind === 'blog' ? entry.post.data.tags : entry.article.entry.data.tags;
}

export function articleEntryHref(entry: ArticleFeedEntry): string {
  return entry.kind === 'blog' ? postPath(entry.post) : topicArticlePath(entry.article);
}

export async function getPublishedArticleEntries(
  options: { pinnedFirst?: boolean } = {},
): Promise<ArticleFeedEntry[]> {
  const [posts, topics] = await Promise.all([getPublishedPostsWithDates(), getTopics()]);
  const entries: ArticleFeedEntry[] = [
    ...posts.map((post) => ({ kind: 'blog' as const, ...post })),
    ...topics.flatMap((topic) =>
      topic.articles.map((article) => ({
        kind: 'topic' as const,
        article,
        createdAt: article.createdAt,
        title: article.title,
        sequence: article.sequence,
      })),
    ),
  ].sort(compareArticleEntries);

  return options.pinnedFirst
    ? entries.sort(
        (left, right) => Number(articleEntryIsPinned(right)) - Number(articleEntryIsPinned(left)),
      )
    : entries;
}

export async function getArticleFeedPagination() {
  const allEntries = await getPublishedArticleEntries({ pinnedFirst: true });
  const { pages, totalPages } = paginateItems(allEntries);

  return {
    allEntries,
    pages: pages.map(({ currentPage, items }) => ({
      currentPage,
      entries: items,
    })),
    totalPages,
  };
}

export interface CarouselEntry {
  kind: 'blog' | 'topic' | 'project';
  title: string;
  description: string;
  href: string;
  label: string;
  body?: string;
  cover?: CoverAsset;
  pinned: boolean;
  featured: boolean;
  createdAt: Date;
}

export async function getCarouselEntries(): Promise<CarouselEntry[]> {
  const [posts, topics, projects] = await Promise.all([
    getPublishedPostsWithDates(),
    getTopics(),
    getPublishedProjectsWithDates(),
  ]);

  return [
    ...posts
      .filter(({ post }) => post.data.carousel)
      .map(({ post, createdAt, title }) => ({
        kind: 'blog' as const,
        title,
        description: getPostDescription(post),
        href: postPath(post),
        label: post.data.category,
        body: post.body,
        cover: post.data.cover,
        pinned: post.data.pinned,
        featured: post.data.featured,
        createdAt,
      })),
    ...topics.flatMap((topic) =>
      topic.articles
        .filter(({ entry }) => entry.data.carousel)
        .map((article) => ({
          kind: 'topic' as const,
          title: article.title,
          description: getPostDescription(article.entry),
          href: topicArticlePath(article),
          label: topic.name,
          body: article.entry.body,
          cover: article.entry.data.cover,
          pinned: article.entry.data.pinned,
          featured: article.entry.data.featured,
          createdAt: article.createdAt,
        })),
    ),
    ...projects
      .filter(({ project }) => project.data.carousel)
      .map(({ project, createdAt, title, category }) => ({
        kind: 'project' as const,
        title,
        description: getPostDescription(project),
        href: projectPath(project),
        label: category.name,
        body: project.body,
        cover: project.data.cover,
        pinned: project.data.pinned,
        featured: project.data.featured,
        createdAt,
      })),
  ].sort(
    (left, right) =>
      Number(right.featured) - Number(left.featured) ||
      Number(right.pinned) - Number(left.pinned) ||
      right.createdAt.getTime() - left.createdAt.getTime(),
  );
}
