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

  const cookie = document.cookie
    .split('; ')
    .find((item) => item.startsWith(`${localeCookieName}=`));

  if (!cookie) {
    return defaultLocale;
  }

  const value = decodeURIComponent(cookie.split('=')[1] ?? '');

  return isLocale(value) ? value : defaultLocale;
}
