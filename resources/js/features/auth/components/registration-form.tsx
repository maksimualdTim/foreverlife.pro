import { router } from '@inertiajs/react';
import {
  Button,
  Checkbox,
  FieldError,
  Input,
  Label,
  TextField,
} from '@heroui/react';
import { ExternalLink } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';

import PasswordField from './password-field';
import PhoneField from './phone-field';
import SponsorField from './sponsor-field';

import {
  createRegisterSchema,
  type RegisterFormValues,
  type RegisterSubmitValues,
} from '../schemas/register';

type Props = {
  offer: {
    version: string;

    locale: string;

    url: string;
  };
};

export default function RegistrationForm({ offer }: Props) {
  const { t } = useTranslation();

  const [processing, setProcessing] = useState(false);

  const phoneValidRef = useRef(false);

  const schema = useMemo(
    () => createRegisterSchema(t, () => phoneValidRef.current),
    [t],
  );

  const form = useForm<RegisterFormValues, unknown, RegisterSubmitValues>({
    resolver: zodResolver(schema),

    defaultValues: {
      sponsorId: undefined,

      firstName: '',

      lastName: '',

      phone: '',

      password: '',

      confirmPassword: '',

      agreementAccepted: false,
    },
  });

  const {
    register,
    control,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = form;

  const submit = handleSubmit((values) => {
    if (processing || values.sponsorId === undefined) {
      return;
    }

    clearErrors();

    router.post(
      '/register',
      {
        first_name: values.firstName,

        last_name: values.lastName,

        phone: values.phone,

        sponsor_id: values.sponsorId,

        password: values.password,

        password_confirmation: values.confirmPassword,

        agreement_accepted: values.agreementAccepted,
      },
      {
        preserveScroll: true,

        onStart: () => {
          setProcessing(true);
        },

        onFinish: () => {
          setProcessing(false);
        },

        onError: (serverErrors) => {
          const fields = {
            first_name: 'firstName',

            last_name: 'lastName',

            phone: 'phone',

            sponsor_id: 'sponsorId',

            password: 'password',

            password_confirmation: 'confirmPassword',

            agreement_accepted: 'agreementAccepted',
          } as const;

          for (const [serverField, message] of Object.entries(serverErrors)) {
            const field = fields[serverField as keyof typeof fields];
            if (!field) {
              continue;
            }

            setError(field, {
              type: 'server',

              message: String(message),
            });
          }
        },
      },
    );
  });

  return (
    <FormProvider {...form}>
      <div
        className="
          w-full
          max-w-md
        "
      >
        <div className="mb-8">
          <h1
            className="
              text-2xl
              font-semibold
              text-foreground
            "
          >
            {t('auth.register.title')}
          </h1>

          <p
            className="
              mt-2
              text-sm
              text-muted
            "
          >
            {t('auth.register.subtitle')}
          </p>
        </div>

        <form className="space-y-5" noValidate onSubmit={submit}>
          <Controller
            name="sponsorId"
            control={control}
            render={({ field }) => (
              <SponsorField
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.sponsorId?.message}
                isRequired
              />
            )}
          />

          <div
            className="
              grid
              grid-cols-1
              gap-5
              sm:grid-cols-2
            "
          >
            <TextField isRequired isInvalid={Boolean(errors.firstName)}>
              <Label>{t('auth.register.firstName')}</Label>

              <Input {...register('firstName')} autoComplete="given-name" />

              {errors.firstName?.message && (
                <FieldError>{errors.firstName.message}</FieldError>
              )}
            </TextField>

            <TextField isRequired isInvalid={Boolean(errors.lastName)}>
              <Label>{t('auth.register.lastName')}</Label>

              <Input {...register('lastName')} autoComplete="family-name" />

              {errors.lastName?.message && (
                <FieldError>{errors.lastName.message}</FieldError>
              )}
            </TextField>
          </div>

          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <PhoneField
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                onValidityChange={(valid) => {
                  phoneValidRef.current = valid;
                }}
                label={t('auth.register.phone')}
                error={errors.phone?.message}
                isRequired
              />
            )}
          />

          <PasswordField<RegisterFormValues>
            name="password"
            label={t('auth.register.password')}
            placeholder={t('auth.register.passwordPlaceholder')}
            autoComplete="new-password"
            showPasswordLabel={t('auth.register.showPassword')}
            hidePasswordLabel={t('auth.register.hidePassword')}
          />

          <PasswordField<RegisterFormValues>
            name="confirmPassword"
            label={t('auth.register.confirmPassword')}
            placeholder={t('auth.register.confirmPasswordPlaceholder')}
            autoComplete="new-password"
            showPasswordLabel={t('auth.register.showPassword')}
            hidePasswordLabel={t('auth.register.hidePassword')}
          />

          <Controller
            name="agreementAccepted"
            control={control}
            render={({ field }) => (
              <TextField isInvalid={Boolean(errors.agreementAccepted)}>
                <Checkbox
                  isSelected={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                  }}
                >
                  <Checkbox.Content>
                    <Checkbox.Control
                      className="
                        before:bg-brand-action
                      "
                    >
                      <Checkbox.Indicator />
                    </Checkbox.Control>

                    <span
                      className="
                        text-sm
                        leading-5
                      "
                    >
                      {t('auth.register.offer.acceptPrefix')}{' '}
                      <a
                        href={offer.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="
                          font-medium
                          text-brand-action
                          hover:underline
                        "
                        onClick={(event) => {
                          event.stopPropagation();
                        }}
                      >
                        {t('auth.register.offer.link')}

                        <ExternalLink
                          className="
                            ml-1
                            inline
                            size-3.5
                          "
                        />
                      </a>
                    </span>
                  </Checkbox.Content>
                </Checkbox>

                {errors.agreementAccepted?.message && (
                  <FieldError className="mt-2">
                    {errors.agreementAccepted.message}
                  </FieldError>
                )}
              </TextField>
            )}
          />

          <Button
            type="submit"
            isPending={processing}
            isDisabled={processing}
            className="
              w-full
              bg-brand-action
              text-white
            "
          >
            {t('auth.register.createAccount')}
          </Button>
        </form>
      </div>
    </FormProvider>
  );
}
