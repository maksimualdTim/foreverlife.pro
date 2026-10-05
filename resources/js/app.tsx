import './i18n';

import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';

void createInertiaApp({
  title: (title) => (title ? `${title} — ForeverLife` : 'ForeverLife'),

  strictMode: true,
});
