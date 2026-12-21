import { defineCollection, z } from 'astro:content';
import { glob, type LoaderContext } from 'astro/loaders';
import { isPublicOrRemoteAssetUrl, normalizeTyporaAssetUrl } from './lib/typora-paths';

type GlobOptions = Parameters<typeof glob>[0];

function typoraCoverLoader(globOptions: GlobOptions) {
  const baseLoader = glob(globOptions);

  return {
    ...baseLoader,
    load: async (context: LoaderContext) => {
      const parseData: LoaderContext['parseData'] = async (props) => {
        const data = { ...props.data } as typeof props.data & { cover?: unknown };
        if (typeof data.cover === 'string' && props.filePath) {
          data.cover = normalizeTyporaAssetUrl(data.cover, props.filePath);
        }
        return context.parseData({ ...props, data });
      };

      await baseLoader.load({ ...context, parseData });
    },
  };
}

const createBaseContentFields = <TImageSchema extends z.ZodTypeAny>(image: () => TImageSchema) => ({
  description: z.string().trim().optional(),
  tags: z.array(z.string()).max(3, { message: 'tags 最多只能设置 3 个。' }).default([]),
  cover: z
    .union([
      z.string().refine(isPublicOrRemoteAssetUrl, {
        message: 'cover 必须指向 public/、远程 URL 或 Markdown 旁的本地内容图片。',
      }),
      image(),
    ])
    .optional(),
  carousel: z.boolean().default(false),
  pinned: z.boolean().default(false),
  featured: z.boolean().default(false),
  slug: z.preprocess(
    (value) => (typeof value === 'string' && value.trim() === '' ? undefined : value),
    z
      .string()
      .trim()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
      .optional(),
  ),
  draft: z.boolean().default(false),
});

const blog = defineCollection({
  loader: typoraCoverLoader({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: ({ image }) =>
    z
      .object({
        ...createBaseContentFields(image),
        category: z.string().min(1),
      })
      .strict(),
});

const topics = defineCollection({
  loader: typoraCoverLoader({ pattern: '*/*.md', base: './src/content/topics' }),
  schema: ({ image }) => z.object(createBaseContentFields(image)).strict(),
});

const projects = defineCollection({
  loader: typoraCoverLoader({ pattern: '*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        ...createBaseContentFields(image),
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
