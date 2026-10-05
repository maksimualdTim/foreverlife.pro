import { Head } from '@inertiajs/react';

import AuthLayout from '@/layouts/auth-layout';

import SignInForm from '@/features/auth/components/sign-in-form';

export default function LoginPage() {
  return (
    <>
      <Head title="Forever Life - счастье превыше всего!" />

      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}
