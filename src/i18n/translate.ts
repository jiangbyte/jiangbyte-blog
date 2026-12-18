import { enMessages, type MessageKey, type MessageParams, zhCNMessages } from './messages.ts';

export type UiLocale = 'zh-CN' | 'en';

export function translate(locale: UiLocale, key: MessageKey, params: MessageParams = {}): string {
  const template = locale === 'en' ? enMessages[key] : zhCNMessages[key];
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}
