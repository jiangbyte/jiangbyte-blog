import { parseContentFilename } from './content-filename.ts';

export type ContentDateLocale = 'zh-CN' | 'en';

export function parsePostDateFromFilename(source: string): Date | null {
  try {
    return parseContentFilename(source).date;
  } catch {
    return null;
  }
}

const contentDateFormatters: Record<ContentDateLocale, Intl.DateTimeFormat> = {
  'zh-CN': new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }),
  en: new Intl.DateTimeFormat('en', {
    timeZone: 'UTC',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }),
};

export function formatContentDate(date: Date, locale: ContentDateLocale): string {
  return contentDateFormatters[locale].format(date);
}
