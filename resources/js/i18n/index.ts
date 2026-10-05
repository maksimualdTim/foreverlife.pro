import i18n from 'i18next';

import { initReactI18next } from 'react-i18next';

import { defaultLocale, getBrowserLocale, locales } from './config';

import ru from './locales/ru.json';
import uz from './locales/uz.json';
import kk from './locales/kk.json';

void i18n.use(initReactI18next).init({
  resources: {
    ru: {
      translation: ru,
    },

    uz: {
      translation: uz,
    },

    kk: {
      translation: kk,
    },
  },

  lng: getBrowserLocale(),

  fallbackLng: defaultLocale,

  supportedLngs: [...locales],

  interpolation: {
    escapeValue: false,
  },

  returnNull: false,
});

export default i18n;
