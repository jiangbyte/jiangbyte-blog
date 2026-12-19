import { getCollection, type CollectionEntry } from 'astro:content';
import { assertUniqueContentSequences } from './content-filename';

export type PageEntry = CollectionEntry<'pages'>;

async function getValidatedPages(): Promise<PageEntry[]> {
  const pages = await getCollection('pages');
  assertUniqueContentSequences(pages, 'pages');
  return pages;
}

export async function getAboutPage(): Promise<PageEntry> {
  const page = (await getValidatedPages()).find((entry) => {
    const filename = entry.filePath?.split('/').at(-1) ?? entry.id;
    return /-about\.md$/i.test(filename);
  });

  if (!page) {
    throw new Error('未找到 src/content/pages 下的 about 页面 Markdown。');
  }

  return page;
}

export async function getResumePage(): Promise<PageEntry> {
  const page = (await getValidatedPages()).find(({ data }) => data.resume);

  if (!page) {
    throw new Error('未找到 src/content/pages 下设置了 resume: true 的页面 Markdown。');
  }

  return page;
}
