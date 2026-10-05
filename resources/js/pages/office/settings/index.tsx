import type {
  ReactNode,
} from 'react';

import {
  Head,
} from '@inertiajs/react';

import {
  useTranslation,
} from 'react-i18next';

import {
  OfficeShell,
} from '@/features/office/components/office-shell';

import {
  ChangePasswordForm,
} from '@/features/settings/components/change-password-form';

export default function SettingsPage() {
  const {
    t,
  } = useTranslation(
    'translation',
    {
      keyPrefix:
        'office.settings',
    },
  );

  return (
    <>
      <Head
        title={t('title')}
      />

      <section
        className="
          mx-auto
          w-full
          max-w-6xl
        "
      >
        <div className="mb-6">
          <h1
            className="
              text-2xl
              font-semibold
              text-foreground
            "
          >
            {t('title')}
          </h1>

          <p
            className="
              mt-1
              text-sm
              text-default-500
            "
          >
            {t(
              'description',
            )}
          </p>
        </div>

        <ChangePasswordForm />
      </section>
    </>
  );
}

SettingsPage.layout = (
  page: ReactNode,
) => (
  <OfficeShell>
    {page}
  </OfficeShell>
);