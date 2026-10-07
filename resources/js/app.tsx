import i18n from './i18n';
import { isLocale } from './i18n/config';

import '../css/app.css';

import { Toast } from '@heroui/react';
import { createInertiaApp } from '@inertiajs/react';

void createInertiaApp({
  title: (title) => (title ? `${title} — ForeverLife` : 'ForeverLife'),

  strictMode: true,

  withApp: (app, { page }) => {
    if (isLocale(page.props.locale)) {
      void i18n.changeLanguage(page.props.locale);
    }

    return (
      <>
        <Toast.Provider placement="top end" maxVisibleToasts={4} />

        {app}
      </>
    );
  },
});
