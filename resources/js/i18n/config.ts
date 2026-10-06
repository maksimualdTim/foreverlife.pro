export const locales = ['ru', 'uz', 'kk'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'ru';

export const localeCookieName = 'locale';

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && locales.includes(value as Locale);
}

export function getBrowserLocale(): Locale {
  if (typeof document === 'undefined') {
    return defaultLocale;
  }

  const serverLocale = document.documentElement.lang;
  if (isLocale(serverLocale)) return serverLocale;

  const page = document.getElementById('app')?.dataset.page;
  if (page) {
    try {
      const locale: unknown = JSON.parse(page).props?.locale;
      if (isLocale(locale)) return locale;
    } catch {
      /* The server locale is synced after Inertia mounts. */
    }
  }
  return defaultLocale;
}
