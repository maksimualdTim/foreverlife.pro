import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { Head } from '@inertiajs/react';

import AuthLayout from '@/layouts/auth-layout';

import SignInForm from '@/features/auth/components/sign-in-form';

export default function LoginPage({
  passwordReset = false,
}: {
  passwordReset?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <>
      <Head title={i18n.t('auth.login.title')} />

      <AuthLayout>
        <div className="flex w-full flex-col gap-5">
          {passwordReset && (
            <p
              role="status"
              className="rounded-xl bg-success/10 p-4 text-sm text-success"
            >
              {t('auth.recovery.success')}
            </p>
          )}
          <SignInForm />
        </div>
      </AuthLayout>
    </>
  );
}
