import { slugifyFilename } from './slug.ts';

export interface ProjectCategory {
  name: string;
  slug: string;
  href: string;
}

export interface ProjectCategoryTerm extends ProjectCategory {
  count: number;
}

function projectCategorySlug(value: string): string {
  const slug = slugifyFilename(value);
  if (!slug) {
    throw new Error(`无法从项目分类“${value}”生成拼音 URL。`);
  }
  return slug;
}

export function projectCategoryPath(category: string): string {
  return `/projects/category/${projectCategorySlug(category)}/`;
}

export function parseProjectCategory(value: string): ProjectCategory {
  const name = value.trim();
  if (!name) {
    throw new Error('项目分类不能为空。');
  }
  if (name.includes('/')) {
    throw new Error(`项目分类“${value}”必须为单个分类，不能包含 /。`);
  }

  return {
    name,
    slug: projectCategorySlug(name),
    href: projectCategoryPath(name),
  };
}

export function buildProjectCategories(
  projects: Array<{ category: string | ProjectCategory }>,
): ProjectCategoryTerm[] {
  const counts = new Map<string, number>();
  const categories = new Map<string, ProjectCategory>();

  projects.forEach(({ category }) => {
    const parsed = typeof category === 'string' ? parseProjectCategory(category) : category;
    const previous = categories.get(parsed.slug);
    if (previous && previous.name !== parsed.name) {
      throw new Error(
        `项目分类 URL 冲突：“${parsed.slug}”同时来自“${previous.name}”和“${parsed.name}”。`,
      );
    }
    categories.set(parsed.slug, parsed);
    counts.set(parsed.slug, (counts.get(parsed.slug) ?? 0) + 1);
  });

  return [...categories.values()]
    .map((category) => ({
      ...category,
      count: counts.get(category.slug) ?? 0,
    }))
    .sort(
      (left, right) => right.count - left.count || left.name.localeCompare(right.name, 'zh-CN'),
    );
}

export function filterProjectsByCategory<T extends { category: ProjectCategory }>(
  projects: T[],
  categorySlug: string,
): T[] {
  return projects.filter(({ category }) => category.slug === categorySlug);
}
