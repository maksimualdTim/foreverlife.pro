import { Button, FieldError, Input, Label, TextField } from '@heroui/react';
import { Form, Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import AuthLayout from '@/layouts/auth-layout';
import PhoneField from '@/features/auth/components/phone-field';
import TelegramVerificationStep from '@/features/auth/components/telegram-verification';
import type { TelegramVerification } from '@/features/auth/types';

export default function ResetPasswordPage({
  verification,
  branchSelection,
}: {
  verification: TelegramVerification | null;
  branchSelection: { phone: string; markets: string[] } | null;
}) {
  const { t } = useTranslation();
  const { errors: pageErrors } = usePage().props;
  const form = useForm({ phone: '' });
  const [selectingBranch, setSelectingBranch] = useState(false);

  return (
    <>
      <Head title={t('auth.recovery.title')} />
      <AuthLayout>
        {verification?.verified ? (
          <div className="flex w-full flex-col gap-6">
            <h1 className="text-2xl font-semibold">
              {t('auth.recovery.newPassword')}
            </h1>
            <p className="text-sm text-muted">
              {t('auth.recovery.passwordHint')}
            </p>
            <Form
              action="/reset-password"
              method="post"
              className="flex flex-col gap-5"
            >
              {({ errors, processing }) => (
                <>
                  <TextField isRequired isInvalid={Boolean(errors.password)}>
                    <Label>{t('auth.register.password')}</Label>
                    <Input
                      name="password"
                      type="password"
                      minLength={8}
                      maxLength={128}
                      autoComplete="new-password"
                    />
                    {errors.password && (
                      <FieldError>{errors.password}</FieldError>
                    )}
                  </TextField>
                  <TextField isRequired>
                    <Label>{t('auth.register.confirmPassword')}</Label>
                    <Input
                      name="password_confirmation"
                      type="password"
                      minLength={8}
                      maxLength={128}
                      autoComplete="new-password"
                    />
                  </TextField>
                  {errors.code && (
                    <p role="alert" className="text-sm text-danger">
                      {errors.code}
                    </p>
                  )}
                  <Button
                    type="submit"
                    isPending={processing}
                    isDisabled={processing}
                    className="w-full bg-brand-action text-white"
                  >
                    {t('auth.recovery.save')}
                  </Button>
                  <Button
                    variant="tertiary"
                    isDisabled={processing}
                    onPress={() => router.delete('/forgot-password')}
                  >
                    {t('auth.recovery.startAgain')}
                  </Button>
                </>
              )}
            </Form>
          </div>
        ) : verification ? (
          <TelegramVerificationStep
            key={`${verification.id}:${verification.otpExpiresAt}`}
            verification={verification}
            verifyUrl="/forgot-password/verify"
            resendUrl="/forgot-password/resend"
            backUrl="/forgot-password"
            backMethod="delete"
            backLabel={t('auth.recovery.changePhone')}
          />
        ) : branchSelection ? (
          <div className="flex w-full flex-col gap-6">
            <div>
              <h1 className="text-2xl font-semibold">
                {t('auth.recovery.branchTitle')}
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted">
                {t('auth.recovery.branchSubtitle', {
                  phone: branchSelection.phone,
                })}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {branchSelection.markets.map((market) => (
                <Button
                  key={market}
                  variant="secondary"
                  isDisabled={selectingBranch}
                  onPress={() =>
                    router.post(
                      '/forgot-password/branch',
                      { market },
                      {
                        onStart: () => setSelectingBranch(true),
                        onFinish: () => setSelectingBranch(false),
                      },
                    )
                  }
                >
                  {t(market === 'KZ' ? 'ui.kazakhstan' : 'ui.uzbekistan')}
                </Button>
              ))}
            </div>
            {Object.values(pageErrors)[0] && (
              <p role="alert" className="text-sm text-danger">
                {Object.values(pageErrors)[0]}
              </p>
            )}
            <Button
              variant="tertiary"
              isDisabled={selectingBranch}
              onPress={() =>
                router.delete('/forgot-password', { preserveState: false })
              }
            >
              {t('auth.recovery.changePhone')}
            </Button>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-6">
            <div>
              <h1 className="text-2xl font-semibold">
                {t('auth.recovery.title')}
              </h1>
              <p className="mt-2 text-sm leading-6 text-muted">
                {t('auth.recovery.subtitle')}
              </p>
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                form.post('/forgot-password');
              }}
              className="flex flex-col gap-5"
            >
              <PhoneField
                value={form.data.phone}
                onChange={(phone) => form.setData('phone', phone)}
                error={form.errors.phone}
                isRequired
              />
              {pageErrors.code && (
                <p role="alert" className="text-sm text-danger">
                  {pageErrors.code}
                </p>
              )}
              <Button
                type="submit"
                isPending={form.processing}
                isDisabled={form.processing}
                className="w-full bg-brand-action text-white"
              >
                {t('auth.recovery.send')}
              </Button>
            </form>
            <Link
              href="/login"
              className="text-center text-sm font-medium text-brand-action hover:underline"
            >
              {t('auth.recovery.backToLogin')}
            </Link>
          </div>
        )}
      </AuthLayout>
    </>
  );
}
