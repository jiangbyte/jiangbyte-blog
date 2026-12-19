import { slugifyFilename } from './slug.ts';

export interface TaxonomyTerm {
  name: string;
  slug: string;
  count: number;
}

export function taxonomySlug(name: string, label: string): string {
  const slug = slugifyFilename(name);
  if (!slug) {
    throw new Error(`无法从${label}“${name}”生成拼音 URL。`);
  }
  return slug;
}

export function categoryPath(category: string): string {
  return `/category/${taxonomySlug(category, '文章分类')}/`;
}

export function tagPath(tag: string): string {
  return `/tag/${taxonomySlug(tag, '文章标签')}/`;
}

export function buildTaxonomyTerms(values: string[], label: string): TaxonomyTerm[] {
  const counts = new Map<string, number>();
  values.forEach((value) => {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  });

  const seenSlugs = new Map<string, string>();
  return [...counts.entries()]
    .sort(
      ([leftName, leftCount], [rightName, rightCount]) =>
        rightCount - leftCount || leftName.localeCompare(rightName, 'zh-CN'),
    )
    .map(([name, count]) => {
      const slug = taxonomySlug(name, label);
      const previous = seenSlugs.get(slug);
      if (previous) {
        throw new Error(`${label} URL 冲突：“${slug}”同时来自“${previous}”和“${name}”。`);
      }
      seenSlugs.set(slug, name);
      return { name, slug, count };
    });
}
