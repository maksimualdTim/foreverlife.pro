import {
  useMemo,
  useState,
} from 'react';

import {
  Button,
  Spinner,
} from '@heroui/react';

import {
  CheckCircle2,
  KeyRound,
  LockKeyhole,
} from 'lucide-react';

import {
  FormProvider,
  useForm,
} from 'react-hook-form';

import {
  zodResolver,
} from '@hookform/resolvers/zod';

import {
  useTranslation,
} from 'react-i18next';

import PasswordField from '@/features/auth/components/password-field';

import {
  ChangePasswordError,
  changePassword,
} from '../api/change-password';

import {
  createChangePasswordSchema,
  type ChangePasswordFormValues,
} from '../schemas/change-password.schema';

export function ChangePasswordForm() {
  const {
    t,
  } = useTranslation(
    'translation',
    {
      keyPrefix:
        'office.settings.password',
    },
  );

  const [
    successMessage,
    setSuccessMessage,
  ] =
    useState<
      string | null
    >(null);

  const [
    requestError,
    setRequestError,
  ] =
    useState<
      string | null
    >(null);

  const schema =
    useMemo(
      () =>
        createChangePasswordSchema(
          (key) =>
            t(key),
        ),
      [t],
    );

  const form =
    useForm<ChangePasswordFormValues>({
      resolver:
        zodResolver(
          schema,
        ),

      mode: 'onChange',

      defaultValues: {
        currentPassword:
          '',

        newPassword:
          '',

        passwordConfirmation:
          '',
      },
    });

  const {
    formState: {
      isSubmitting,
      isValid,
    },
  } = form;

  const onSubmit =
    async (
      values:
        ChangePasswordFormValues,
    ) => {
      setRequestError(
        null,
      );

      setSuccessMessage(
        null,
      );

      try {
        await changePassword({
          current_password:
            values.currentPassword,

          new_password:
            values.newPassword,

          password_confirmation:
            values.passwordConfirmation,
        });

        form.reset();

        setSuccessMessage(
          t('success'),
        );
      } catch (error) {
        setRequestError(
          getChangePasswordErrorMessage(
            error,
            (key) =>
              t(key),
          ),
        );
      }
    };

  return (
    <div
      className="
        overflow-hidden
        rounded-2xl
        border
        border-default-200
        bg-background
      "
    >
      {/* Header */}
      <div
        className="
          flex
          items-start
          gap-4
          border-b
          border-default-200
          px-5
          py-5
          sm:px-6
        "
      >
        <div
          className="
            flex
            size-11
            shrink-0
            items-center
            justify-center
            rounded-xl
            bg-brand-action-soft
            text-brand-action
          "
        >
          <KeyRound
            size={21}
            strokeWidth={1.8}
          />
        </div>

        <div>
          <h2
            className="
              text-base
              font-semibold
              text-foreground
              sm:text-lg
            "
          >
            {t('title')}
          </h2>

          <p
            className="
              mt-1
              text-sm
              leading-5
              text-default-500
            "
          >
            {t(
              'description',
            )}
          </p>
        </div>
      </div>

      <FormProvider
        {...form}
      >
        <form
          onSubmit={
            form.handleSubmit(
              onSubmit,
            )
          }
        >
          <div
            className="
              px-5
              py-6
              sm:px-6
            "
          >
            <div
              className="
                grid
                grid-cols-1
                gap-5
                lg:grid-cols-3
              "
            >
              <PasswordField<ChangePasswordFormValues>
                name="currentPassword"
                label={t(
                  'current',
                )}
                placeholder={t(
                  'currentPlaceholder',
                )}
                autoComplete="current-password"
                showPasswordLabel={t(
                  'showPassword',
                )}
                hidePasswordLabel={t(
                  'hidePassword',
                )}
              />

              <PasswordField<ChangePasswordFormValues>
                name="newPassword"
                label={t(
                  'new',
                )}
                placeholder={t(
                  'newPlaceholder',
                )}
                autoComplete="new-password"
                showPasswordLabel={t(
                  'showPassword',
                )}
                hidePasswordLabel={t(
                  'hidePassword',
                )}
                minLength={8}
                maxLength={128}
              />

              <PasswordField<ChangePasswordFormValues>
                name="passwordConfirmation"
                label={t(
                  'repeat',
                )}
                placeholder={t(
                  'repeatPlaceholder',
                )}
                autoComplete="new-password"
                showPasswordLabel={t(
                  'showPassword',
                )}
                hidePasswordLabel={t(
                  'hidePassword',
                )}
                minLength={8}
                maxLength={128}
              />
            </div>

            {requestError && (
              <div
                role="alert"
                className="
                  mt-5
                  flex
                  items-start
                  gap-3
                  rounded-xl
                  border
                  border-danger/20
                  bg-danger/5
                  px-4
                  py-3
                  text-sm
                  text-danger
                "
              >
                <LockKeyhole
                  size={18}
                  strokeWidth={
                    1.8
                  }
                  className="
                    mt-0.5
                    shrink-0
                  "
                />

                <span>
                  {
                    requestError
                  }
                </span>
              </div>
            )}

            {successMessage && (
              <div
                role="status"
                className="
                  mt-5
                  flex
                  items-start
                  gap-3
                  rounded-xl
                  border
                  border-brand-teal/20
                  bg-brand-teal/5
                  px-4
                  py-3
                  text-sm
                  text-brand-teal
                "
              >
                <CheckCircle2
                  size={18}
                  strokeWidth={
                    1.8
                  }
                  className="
                    mt-0.5
                    shrink-0
                  "
                />

                <span>
                  {
                    successMessage
                  }
                </span>
              </div>
            )}
          </div>

          <div
            className="
              flex
              justify-end
              border-t
              border-default-200
              px-5
              py-4
              sm:px-6
            "
          >
            <Button
              type="submit"
              variant="primary"
              isPending={
                isSubmitting
              }
              isDisabled={
                !isValid
                || isSubmitting
              }
              className="
                min-w-[170px]
                bg-brand-action
                text-white

                hover:bg-brand-action-hover

                data-[pressed=true]:bg-brand-action-active
              "
            >
              {({
                isPending,
              }) => (
                <>
                  {isPending && (
                    <Spinner
                      size="sm"
                      color="current"
                    />
                  )}

                  {isPending
                    ? t(
                        'saving',
                      )
                    : t(
                        'change',
                      )}
                </>
              )}
            </Button>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}

type Translate = (
  key: string,
) => string;

function getChangePasswordErrorMessage(
  error: unknown,
  t: Translate,
): string {
  if (
    error
    instanceof
    ChangePasswordError
  ) {
    switch (
      error.code
    ) {
      case 'INVALID_CURRENT_PASSWORD':
        return t(
          'errors.invalidCurrent',
        );

      case 'PASSWORD_TOO_WEAK':
        return t(
          'errors.tooWeak',
        );

      case 'PASSWORD_SAME_AS_CURRENT':
        return t(
          'errors.samePassword',
        );

      case 'SESSION_EXPIRED':
        return t(
          'errors.sessionExpired',
        );

      case 'VALIDATION_ERROR':
        return (
          error.message
          || t(
            'errors.unknown',
          )
        );

      default:
        return t(
          'errors.unknown',
        );
    }
  }

  return t(
    'errors.unknown',
  );
}