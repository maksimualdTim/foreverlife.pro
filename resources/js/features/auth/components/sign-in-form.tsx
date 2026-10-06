import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { useMemo, useRef, useState } from 'react';

import { Link, router } from '@inertiajs/react';

import { Button, Checkbox, Label } from '@heroui/react';

import { Controller, FormProvider, useForm } from 'react-hook-form';

import { zodResolver } from '@hookform/resolvers/zod';

import {
  createLoginSchema,
  type LoginFormValues,
} from '../schemas/signin.schema';

import PhoneField from './phone-field';
import PasswordField from './password-field';

type SubmitErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_NOT_ACTIVE'
  | 'ACCOUNT_BLOCKED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export default function SignInForm() {
  const { t } = useTranslation();
  const [processing, setProcessing] = useState(false);
  const isPhoneValidRef = useRef(false);

  const [submitError, setSubmitError] = useState<SubmitErrorCode | null>(null);

  const loginSchema = useMemo(
    () => createLoginSchema(() => isPhoneValidRef.current, t),
    [t],
  );

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),

    defaultValues: {
      phone: '',
      password: '',
      remember: false,
    },
  });

  const {
    control,
    handleSubmit,
    trigger,
    setError,

    formState: { errors },
  } = form;

  const onSubmit = (data: LoginFormValues) => {
    if (processing) return;
    setSubmitError(null);

    router.post(
      '/login',
      {
        phone: data.phone,
        password: data.password,
        remember: data.remember,
      },
      {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),

        onError: (serverErrors) => {
          const auth = serverErrors.auth;

          switch (auth) {
            case 'INVALID_CREDENTIALS':
            case 'ACCOUNT_NOT_ACTIVE':
            case 'ACCOUNT_BLOCKED':
              setSubmitError(auth);
              break;

            default:
              if (auth) {
                setSubmitError('UNKNOWN_ERROR');
              }
          }

          if (typeof serverErrors.phone === 'string') {
            setError('phone', {
              type: 'server',
              message: serverErrors.phone,
            });
          }

          if (typeof serverErrors.password === 'string') {
            setError('password', {
              type: 'server',
              message: serverErrors.password,
            });
          }
        },
      },
    );
  };

  return (
    <div className="w-full max-w-md">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">{i18n.t('ui.loginTitle')}</h1>

        <p className="mt-2 text-sm text-muted">{i18n.t('ui.loginSubtitle')}</p>
      </div>

      <FormProvider {...form}>
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <PhoneField
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                onValidityChange={(isValid) => {
                  isPhoneValidRef.current = isValid;

                  if (errors.phone) {
                    void trigger('phone');
                  }
                }}
                error={errors.phone?.message}
                isRequired
              />
            )}
          />

          <PasswordField<LoginFormValues>
            name="password"
            label={i18n.t('ui.password')}
            placeholder={i18n.t('ui.passwordPlaceholder')}
            autoComplete="current-password"
            showPasswordLabel={i18n.t('ui.showPassword')}
            hidePasswordLabel={i18n.t('ui.hidePassword')}
          />

          <div className="flex items-center justify-between gap-4">
            <Controller
              name="remember"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="remember"
                  isSelected={field.value}
                  onChange={field.onChange}
                >
                  <Checkbox.Content>
                    <Checkbox.Control className="before:bg-brand-action">
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <Label>{i18n.t('ui.remember')}</Label>
                  </Checkbox.Content>
                </Checkbox>
              )}
            />

            <a
              href="mailto:foreverlifepro@gmail.com"
              className="text-sm font-medium text-brand-action hover:text-brand-action-hover hover:underline"
            >
              {i18n.t('ui.forgotPassword')}
            </a>
          </div>

          {submitError && <LoginError code={submitError} />}

          <Button
            type="submit"
            isDisabled={processing}
            className="w-full bg-brand-action text-white hover:bg-brand-action-hover active:bg-brand-action-active"
          >
            {processing ? i18n.t('ui.loggingIn') : i18n.t('ui.login')}
          </Button>
        </form>
      </FormProvider>

      <p className="mt-6 text-center text-sm text-muted">
        {i18n.t('ui.noAccount')}{' '}
        <Link
          href="/register"
          className="font-medium text-brand-action hover:text-brand-action-hover hover:underline"
        >
          {i18n.t('ui.register')}
        </Link>
      </p>
    </div>
  );
}

function LoginError({ code }: { code: SubmitErrorCode }) {
  useTranslation();
  const messages: Record<SubmitErrorCode, string> = {
    INVALID_CREDENTIALS: i18n.t('ui.invalidCredentials'),

    ACCOUNT_NOT_ACTIVE: i18n.t('ui.accountPending'),

    ACCOUNT_BLOCKED: i18n.t('ui.accountBlocked'),

    NETWORK_ERROR: i18n.t('ui.connectionError'),

    UNKNOWN_ERROR: i18n.t('ui.unknownError'),
  };

  return (
    <div
      role="alert"
      className="rounded-lg bg-danger-50 px-4 py-3 text-sm text-danger"
    >
      {messages[code]}
    </div>
  );
}
