import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import i18n from './index';
import { isLocale } from './config';

export function useServerLocale() {
  const { locale } = usePage().props;
  useEffect(() => {
    if (isLocale(locale) && i18n.language !== locale)
      void i18n.changeLanguage(locale);
    if (isLocale(locale)) document.documentElement.lang = locale;
  }, [locale]);
}
