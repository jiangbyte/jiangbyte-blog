import type { ImageMetadata } from 'astro';

export type CoverAsset = string | ImageMetadata;

export function getCoverSrc(cover?: CoverAsset): string | undefined {
  if (!cover) return undefined;
  return typeof cover === 'string' ? cover : cover.src;
}
