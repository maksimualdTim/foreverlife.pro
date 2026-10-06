import { useMemo, useRef, useState } from 'react';

import { Link, router } from '@inertiajs/react';

import { Button, Checkbox } from '@heroui/react';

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
  const isPhoneValidRef = useRef(false);

  const [submitError, setSubmitError] = useState<SubmitErrorCode | null>(null);

  const loginSchema = useMemo(
    () => createLoginSchema(() => isPhoneValidRef.current),
    [],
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

    formState: { errors, isSubmitting },
  } = form;

  const onSubmit = (data: LoginFormValues) => {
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
        <h1 className="text-2xl font-semibold">Вход</h1>

        <p className="mt-2 text-sm text-muted">Войдите в свой аккаунт</p>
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
            label="Пароль"
            placeholder="Введите пароль"
            autoComplete="current-password"
            showPasswordLabel="Показать пароль"
            hidePasswordLabel="Скрыть пароль"
          />

          <div
            className="
              flex
              items-center
              justify-between
              gap-4
            "
          >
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
                    <Checkbox.Control
                      className="
                        before:bg-brand-action
                      "
                    >
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    Запомнить меня
                  </Checkbox.Content>
                </Checkbox>
              )}
            />

            <Link
              href="/reset-password"
              className="
                text-sm
                font-medium
                text-brand-action
                hover:text-brand-action-hover
                hover:underline
              "
            >
              Забыли пароль?
            </Link>
          </div>

          {submitError && <LoginError code={submitError} />}

          <Button
            type="submit"
            isDisabled={isSubmitting}
            className="
              w-full
              bg-brand-action
              text-white
              hover:bg-brand-action-hover
              active:bg-brand-action-active
            "
          >
            {isSubmitting ? 'Вход...' : 'Войти'}
          </Button>
        </form>
      </FormProvider>

      <p
        className="
          mt-6
          text-center
          text-sm
          text-muted
        "
      >
        Нет аккаунта?{' '}
        <Link
          href="/register"
          className="
            font-medium
            text-brand-action
            hover:text-brand-action-hover
            hover:underline
          "
        >
          Зарегистрироваться
        </Link>
      </p>
    </div>
  );
}

function LoginError({ code }: { code: SubmitErrorCode }) {
  const messages: Record<SubmitErrorCode, string> = {
    INVALID_CREDENTIALS: 'Неверный номер телефона или пароль.',

    ACCOUNT_NOT_ACTIVE: 'Аккаунт ещё не активирован.',

    ACCOUNT_BLOCKED: 'Аккаунт заблокирован.',

    NETWORK_ERROR: 'Не удалось подключиться к серверу.',

    UNKNOWN_ERROR: 'Произошла неизвестная ошибка.',
  };

  return (
    <div
      role="alert"
      className="
        rounded-lg
        bg-danger-50
        px-4
        py-3
        text-sm
        text-danger
      "
    >
      {messages[code]}
    </div>
  );
}
