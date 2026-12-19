import {
  compareContentOrder,
  getCollectionRelativePath,
  parseContentFilename,
  type ParsedContentFilename,
} from './content-filename.ts';
import { getContentSlug, slugifyFilename } from './slug.ts';

export interface TopicEntrySource {
  id: string;
  filePath?: string;
  data: {
    slug?: string;
    pinned?: boolean;
  };
}

export interface TopicArticleRecord<T extends TopicEntrySource> {
  entry: T;
  filename: ParsedContentFilename;
  topicName: string;
  topicSlug: string;
  articleSlug: string;
}

export interface TopicGroup<T extends TopicEntrySource> {
  name: string;
  slug: string;
  latestDate: Date;
  articles: TopicArticleRecord<T>[];
}

export function buildTopicGroups<T extends TopicEntrySource>(entries: T[]): TopicGroup<T>[] {
  const groups = new Map<string, TopicGroup<T>>();
  const topicSlugs = new Map<string, string>();

  entries.forEach((entry) => {
    const relativePath = getCollectionRelativePath(entry, 'topics');
    const segments = relativePath.split('/');

    if (segments.length !== 2 || !segments[0] || !segments[1]) {
      throw new Error(`专题文章路径不合法：“${relativePath}”，应为 <专题目录>/<文章>.md。`);
    }

    const [topicName, filename] = segments;
    const parsed = parseContentFilename(filename);
    const topicSlug = slugifyFilename(topicName);

    if (!topicSlug) {
      throw new Error(`无法从专题目录名“${topicName}”生成 URL slug。`);
    }

    const previousTopic = topicSlugs.get(topicSlug);
    if (previousTopic && previousTopic !== topicName) {
      throw new Error(`专题 URL 冲突：“${topicSlug}”同时来自“${previousTopic}”和“${topicName}”。`);
    }
    topicSlugs.set(topicSlug, topicName);

    const articleSlug = getContentSlug(entry);
    const group = groups.get(topicName) ?? {
      name: topicName,
      slug: topicSlug,
      latestDate: parsed.date,
      articles: [],
    };
    const duplicateArticle = group.articles.find((article) => article.articleSlug === articleSlug);

    if (duplicateArticle) {
      throw new Error(
        `专题“${topicName}”中的文章 URL 冲突：“${articleSlug}”同时来自“${duplicateArticle.entry.id}”和“${entry.id}”。`,
      );
    }

    group.articles.push({
      entry,
      filename: parsed,
      topicName,
      topicSlug,
      articleSlug,
    });
    groups.set(topicName, group);
  });

  return [...groups.values()]
    .map((group) => {
      const latestDate = group.articles.reduce(
        (latest, article) =>
          article.filename.date.getTime() > latest.getTime() ? article.filename.date : latest,
        group.latestDate,
      );
      const articles = group.articles
        .sort(
          (left, right) =>
            Number(Boolean(right.entry.data.pinned)) - Number(Boolean(left.entry.data.pinned)) ||
            compareContentOrder(left.filename, right.filename) ||
            left.entry.id.localeCompare(right.entry.id),
        )
        .map((article) => article);

      return {
        ...group,
        articles,
        latestDate,
      };
    })
    .sort(
      (left, right) =>
        right.latestDate.getTime() - left.latestDate.getTime() ||
        left.name.localeCompare(right.name, 'zh-CN'),
    );
}
