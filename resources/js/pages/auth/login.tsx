import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { Head } from '@inertiajs/react';

import AuthLayout from '@/layouts/auth-layout';

import SignInForm from '@/features/auth/components/sign-in-form';

export default function LoginPage() {
  useTranslation();
  return (
    <>
      <Head title={i18n.t('auth.login.title')} />

      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}
