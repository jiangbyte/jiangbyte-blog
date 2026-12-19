import { getCollection, type CollectionEntry } from 'astro:content';
import { getPostDescription } from './description';
import {
  assertUniqueContentSequences,
  getCollectionRelativePath,
  parseContentFilename,
} from './content-filename';
import { hasCollectionMarkdown } from './content-layout';
import { slugifyFilename } from './slug';
import { buildTopicGroups } from './topics-model';

export type TopicEntry = CollectionEntry<'topics'>;
export type TopicReadme = TopicEntry;

export interface TopicArticle {
  entry: TopicEntry;
  createdAt: Date;
  dateKey: string;
  sequence: number;
  title: string;
  topicName: string;
  topicSlug: string;
  articleSlug: string;
}

export interface Topic {
  name: string;
  slug: string;
  path: string;
  count: number;
  description: string;
  latestDate?: Date;
  readme: TopicReadme;
  articles: TopicArticle[];
}

export function topicPath(slug: string): string {
  return `/topics/${slug}/`;
}

export function topicArticlePath(article: TopicArticle): string {
  return `/topics/${article.topicSlug}/${article.articleSlug}/`;
}

export async function getTopics(): Promise<Topic[]> {
  if (!hasCollectionMarkdown('topics')) return [];

  const rawEntries = await getCollection('topics');
  const isReadme = (entry: TopicEntry) =>
    getCollectionRelativePath(entry, 'topics').split('/').at(-1) === 'README.md';
  const readmes = rawEntries.filter(isReadme);
  const allEntries = rawEntries.filter((entry) => !isReadme(entry));
  assertUniqueContentSequences(allEntries, 'topics');
  const entries = allEntries.filter(({ data }) => !data.draft);
  const groups = buildTopicGroups(entries);
  const readmeByTopic = new Map<string, TopicReadme>();

  readmes.forEach((readme) => {
    const relativePath = getCollectionRelativePath(readme, 'topics');
    const segments = relativePath.split('/');
    if (segments.length !== 2 || !segments[0] || segments[1] !== 'README.md') {
      throw new Error(`专题 README 路径不合法：“${relativePath}”，应为 <专题目录>/README.md。`);
    }
    readmeByTopic.set(segments[0], readme);
  });

  const groupNames = new Set(groups.map((group) => group.name));
  const groupSlugs = new Map(groups.map((group) => [group.slug, group.name]));
  const readmeOnlyTopics = [...readmeByTopic.entries()]
    .filter(([name]) => !groupNames.has(name))
    .map(([name, readme]) => {
      const slug = slugifyFilename(name);
      if (!slug) {
        throw new Error(`无法从专题目录名“${name}”生成 URL slug。`);
      }
      const previous = groupSlugs.get(slug);
      if (previous) {
        throw new Error(`专题 URL 冲突：“${slug}”同时来自“${previous}”和“${name}”。`);
      }
      groupSlugs.set(slug, name);
      return { name, slug, readme, articles: [] };
    });

  const mergedTopics = [
    ...groups.map((group) => {
      const readme = readmeByTopic.get(group.name);
      if (!readme) {
        throw new Error(`专题“${group.name}”缺少 README.md。`);
      }
      return { ...group, readme };
    }),
    ...readmeOnlyTopics,
  ].sort((left, right) => {
    const leftTime = left.articles.reduce(
      (latest, article) => Math.max(latest, article.filename.date.getTime()),
      -1,
    );
    const rightTime = right.articles.reduce(
      (latest, article) => Math.max(latest, article.filename.date.getTime()),
      -1,
    );
    return rightTime - leftTime || left.name.localeCompare(right.name, 'zh-CN');
  });

  return mergedTopics.map((group) => {
    const latestDate = group.articles.reduce<Date | undefined>(
      (latest, article) =>
        !latest || article.filename.date.getTime() > latest.getTime()
          ? article.filename.date
          : latest,
      undefined,
    );
    return {
      name: group.name,
      slug: group.slug,
      path: topicPath(group.slug),
      count: group.articles.length,
      description: getPostDescription(group.readme),
      latestDate,
      readme: group.readme,
      articles: group.articles.map((article) => {
        const parsed = parseContentFilename(getCollectionRelativePath(article.entry, 'topics'));
        return {
          entry: article.entry,
          createdAt: parsed.date,
          dateKey: parsed.dateKey,
          sequence: parsed.sequence,
          title: parsed.title,
          topicName: article.topicName,
          topicSlug: article.topicSlug,
          articleSlug: article.articleSlug,
        };
      }),
    };
  });
}

export async function getPublishedTopicArticles(): Promise<TopicArticle[]> {
  const topics = await getTopics();
  return topics.flatMap((topic) => topic.articles);
}
