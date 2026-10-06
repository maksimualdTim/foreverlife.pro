import { Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import AuthLayout from '@/layouts/auth-layout';
export default function Welcome() {
  const { t } = useTranslation();
  return (
    <>
      <Head title="Forever Life" />
      <AuthLayout>
        <div className="w-full">
          <p className="text-xs font-semibold uppercase tracking-widest text-brand-purple">
            Forever Life
          </p>
          <h1 className="mt-5 text-4xl font-semibold leading-tight tracking-tight">
            {t('brand.slogan')}
          </h1>
          <p className="mt-5 text-base leading-7 text-muted">
            {t('brand.description')}
          </p>
          <div className="mt-9 grid gap-3">
            <Link
              href="/login"
              className="rounded-lg bg-brand-purple px-5 py-3 text-center font-semibold text-white"
            >
              {t('auth.login.submit')}
            </Link>
            <Link
              href="/register"
              className="rounded-lg border border-default-200 px-5 py-3 text-center font-semibold text-brand-purple"
            >
              {t('auth.login.signup')}
            </Link>
          </div>
        </div>
      </AuthLayout>
    </>
  );
}
