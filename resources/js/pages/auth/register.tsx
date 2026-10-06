import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { Head } from '@inertiajs/react';

import RegistrationForm from '@/features/auth/components/registration-form';
import TelegramActivationStep from '@/features/auth/components/telegram-activation';
import AuthLayout from '@/layouts/auth-layout';

export type RegistrationPageProps = {
  pendingRegistration: {
    userId: number;

    phone: string;

    activationUrl: string;

    expiresAt: string;

    expired: boolean;
  } | null;

  offer: {
    version: string;

    locale: string;

    url: string;
  };
};

export default function RegisterPage({
  pendingRegistration,
  offer,
}: RegistrationPageProps) {
  useTranslation();
  return (
    <>
      <Head title={i18n.t('ui.registration')} />

      <AuthLayout>
        {pendingRegistration ? (
          <TelegramActivationStep
            phone={pendingRegistration.phone}
            activationUrl={pendingRegistration.activationUrl}
            expiresAt={pendingRegistration.expiresAt}
            initiallyExpired={pendingRegistration.expired}
          />
        ) : (
          <RegistrationForm offer={offer} />
        )}
      </AuthLayout>
    </>
  );
}
