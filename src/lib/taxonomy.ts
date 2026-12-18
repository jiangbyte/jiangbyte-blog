import { getPublishedPosts } from './posts';

export interface Category {
  name: string;
  count: number;
}

export async function getCategories(): Promise<Category[]> {
  const posts = await getPublishedPosts();
  const counts = new Map<string, number>();

  posts.forEach((post) => {
    const category = post.data.category;
    counts.set(category, (counts.get(category) ?? 0) + 1);
  });

  return [...counts.entries()]
    .sort(
      ([leftName, leftCount], [rightName, rightCount]) =>
        rightCount - leftCount || leftName.localeCompare(rightName, 'zh-CN'),
    )
    .map(([name, count]) => ({ name, count }));
}

export function categoryPath(category: string): string {
  return `/category/${encodeURIComponent(category)}/`;
}

export function tagPath(tag: string): string {
  return `/tag/${encodeURIComponent(tag)}/`;
}
