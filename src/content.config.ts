import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const baseContentFields = {
  description: z.string().trim().optional(),
  tags: z.array(z.string()).default([]),
  cover: z.string().optional(),
  carousel: z.boolean().default(false),
  pinned: z.boolean().default(false),
  featured: z.boolean().default(false),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  draft: z.boolean().default(false),
};

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z
    .object({
      ...baseContentFields,
      category: z.string().min(1),
    })
    .strict(),
});

const topics = defineCollection({
  loader: glob({ pattern: '*/*.md', base: './src/content/topics' }),
  schema: z.object(baseContentFields).strict(),
});

const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z
    .object({
      ...baseContentFields,
      category: z
        .string()
        .trim()
        .min(1)
        .refine((value) => !value.includes('/'), {
          message: '项目分类必须为单个分类，不能包含 /',
        }),
    })
    .strict(),
});

const pages = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/pages' }),
  schema: z
    .object({
      description: z.string().min(1),
      resume: z.boolean().default(false),
    })
    .strict(),
});

export const collections = { blog, topics, projects, pages };
