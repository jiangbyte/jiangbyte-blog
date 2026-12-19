import type { MessageKey, MessageParams } from './messages';
import { resolveUiLocaleFromLanguages, translate, type UiLocale } from './translate';

export const UI_LOCALE_STORAGE_KEY = 'light-blog:ui-locale';

const isUiLocale = (value: string | null | undefined): value is UiLocale =>
  value === 'zh-CN' || value === 'en';

export function getStoredUiLocale(): UiLocale | null {
  try {
    const stored = window.localStorage.getItem(UI_LOCALE_STORAGE_KEY);
    return isUiLocale(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function detectEnvironmentLocale(): UiLocale {
  if (typeof navigator === 'undefined') return 'zh-CN';
  const languages =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language];
  return resolveUiLocaleFromLanguages(languages);
}

export function getUiLocale(): UiLocale {
  const current = document.documentElement.dataset.uiLocale;
  if (isUiLocale(current)) return current;

  return getStoredUiLocale() ?? detectEnvironmentLocale();
}

export function tCurrent(key: MessageKey, params?: MessageParams): string {
  return translate(getUiLocale(), key, params);
}

const parseValues = (
  element: HTMLElement,
  attribute: string,
  locale = getUiLocale(),
): MessageParams => {
  const parse = (name: string): MessageParams => {
    const value = element.getAttribute(name);
    if (!value) return {};
    try {
      return JSON.parse(value) as MessageParams;
    } catch {
      return {};
    }
  };

  return {
    ...parse(attribute),
    ...(locale === 'en' ? parse(`${attribute}-en`) : {}),
  };
};

export function applyUiTranslations(root: ParentNode = document): void {
  const locale = getUiLocale();
  document.documentElement.lang = locale;
  document.documentElement.dataset.uiLocale = locale;

  root.querySelectorAll<HTMLElement>('[data-i18n]').forEach((element) => {
    element.textContent = translate(
      locale,
      element.dataset.i18n as MessageKey,
      parseValues(element, 'data-i18n-values'),
    );
  });

  root.querySelectorAll<HTMLElement>('[data-i18n-placeholder]').forEach((element) => {
    element.setAttribute(
      'placeholder',
      translate(locale, element.dataset.i18nPlaceholder as MessageKey),
    );
  });

  root.querySelectorAll<HTMLElement>('[data-i18n-aria-label]').forEach((element) => {
    element.setAttribute(
      'aria-label',
      translate(
        locale,
        element.dataset.i18nAriaLabel as MessageKey,
        parseValues(element, 'data-i18n-values'),
      ),
    );
  });

  root.querySelectorAll<HTMLElement>('[data-i18n-title]').forEach((element) => {
    element.setAttribute(
      'title',
      translate(
        locale,
        element.dataset.i18nTitle as MessageKey,
        parseValues(element, 'data-i18n-values'),
      ),
    );
  });

  document.querySelectorAll<HTMLButtonElement>('button[data-ui-locale]').forEach((button) => {
    const active = button.dataset.uiLocale === locale;
    button.setAttribute('aria-pressed', String(active));
    button.setAttribute(
      'aria-label',
      translate(locale, button.dataset.uiLocale === 'en' ? 'locale.en' : 'locale.zh'),
    );
  });

  const title = document.querySelector<HTMLTitleElement>('title[data-i18n-title-key]');
  if (title) {
    const translated = translate(
      locale,
      title.dataset.i18nTitleKey as MessageKey,
      parseValues(title, 'data-i18n-title-values'),
    );
    const siteName = title.dataset.i18nTitleSite;
    document.title =
      siteName && translated !== siteName ? `${translated} · ${siteName}` : translated;
  }

  document.dispatchEvent(
    new CustomEvent('ui-locale-change', {
      detail: { locale },
    }),
  );
}

export function setUiLocale(locale: UiLocale): void {
  try {
    window.localStorage.setItem(UI_LOCALE_STORAGE_KEY, locale);
  } catch {
    // Keep the in-document preference when storage is unavailable.
  }
  document.documentElement.dataset.uiLocale = locale;
  applyUiTranslations();
}

export function onUiLocaleChange(handler: (locale: UiLocale) => void): () => void {
  const listener = (event: Event) => {
    handler((event as CustomEvent<{ locale: UiLocale }>).detail.locale);
  };
  document.addEventListener('ui-locale-change', listener);
  return () => document.removeEventListener('ui-locale-change', listener);
}
