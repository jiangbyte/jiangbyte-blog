import { getCollection, type CollectionEntry } from 'astro:content';
import {
  assertUniqueContentSequences,
  compareContentOrder,
  getCollectionRelativePath,
  parseContentFilename,
} from './content-filename';
import { hasCollectionMarkdown } from './content-layout';
import {
  buildProjectCategories,
  parseProjectCategory,
  type ProjectCategory,
  type ProjectCategoryTerm,
} from './project-category';
import { assertUniqueSlugs, getContentSlug } from './slug';

export type Project = CollectionEntry<'projects'>;

export interface DatedProject {
  project: Project;
  createdAt: Date;
  dateKey: string;
  sequence: number;
  title: string;
  category: ProjectCategory;
}

export function projectPath(project: Project): string {
  return `/projects/${getContentSlug(project)}/`;
}

export async function getPublishedProjectsWithDates(): Promise<DatedProject[]> {
  if (!hasCollectionMarkdown('projects')) return [];

  const allProjects = await getCollection('projects');
  assertUniqueContentSequences(allProjects, 'projects');
  const projects = allProjects.filter(({ data }) => !data.draft);
  assertUniqueSlugs(projects, '项目');

  return projects
    .map((project) => {
      const parsed = parseContentFilename(getCollectionRelativePath(project, 'projects'));
      const category = parseProjectCategory(project.data.category);
      return {
        project,
        createdAt: parsed.date,
        dateKey: parsed.dateKey,
        sequence: parsed.sequence,
        title: parsed.title,
        category,
      };
    })
    .sort(
      (left, right) =>
        Number(right.project.data.pinned) - Number(left.project.data.pinned) ||
        compareContentOrder(
          { date: left.createdAt, sequence: left.sequence },
          { date: right.createdAt, sequence: right.sequence },
        ) ||
        left.project.id.localeCompare(right.project.id),
    );
}

export async function getPublishedProjects(): Promise<Project[]> {
  return (await getPublishedProjectsWithDates()).map(({ project }) => project);
}

export async function getProjectCategories(): Promise<ProjectCategoryTerm[]> {
  return buildProjectCategories(await getPublishedProjectsWithDates());
}
