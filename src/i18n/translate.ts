import { enMessages, type MessageKey, type MessageParams, zhCNMessages } from './messages.ts';

export type UiLocale = 'zh-CN' | 'en';

export function resolveUiLocaleFromLanguages(
  languages: readonly string[] | null | undefined,
  fallback: UiLocale = 'en',
): UiLocale {
  const candidates = (languages ?? []).map((language) => language.trim()).filter(Boolean);
  const supported = candidates.find((language) => /^(?:zh|en)(?:[-_]|$)/i.test(language));
  const preferred = supported ?? candidates[0] ?? fallback;
  return /^zh(?:[-_]|$)/i.test(preferred) ? 'zh-CN' : 'en';
}

export function translate(locale: UiLocale, key: MessageKey, params: MessageParams = {}): string {
  const template = locale === 'en' ? enMessages[key] : zhCNMessages[key];
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}
