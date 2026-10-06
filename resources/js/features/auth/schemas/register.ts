import { z } from 'zod';

type Translate = (key: string) => string;

export const createRegisterSchema = (
  t: Translate,
  isPhoneValid: () => boolean,
) =>
  z
    .object({
      sponsorId: z
        .number()
        .int()
        .positive()
        .optional()
        .refine((value): value is number => value !== undefined, {
          message: t('validation.signup.sponsor.required'),
        }),

      firstName: z
        .string()
        .trim()
        .min(1, t('validation.signup.firstName.required'))
        .max(50, t('validation.nameMax')),

      lastName: z
        .string()
        .trim()
        .min(1, t('validation.signup.lastName.required'))
        .max(50, t('validation.nameMax')),

      phone: z
        .string()
        .min(1, t('validation.signup.phone.required'))
        .refine(() => isPhoneValid(), {
          message: t('validation.signup.phone.invalid'),
        }),

      password: z
        .string()
        .min(8, t('validation.signup.password.min'))
        .max(128, t('validation.passwordMax')),

      confirmPassword: z
        .string()
        .min(1, t('validation.signup.confirmPassword.required')),

      /*
       * ВАЖНО:
       *
       * не z.literal(true),
       * потому что input формы до подтверждения = false.
       */
      agreementAccepted: z.boolean().refine((value) => value === true, {
        message: t('validation.signup.agreement.required'),
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ['confirmPassword'],

      message: t('validation.signup.confirmPassword.mismatch'),
    });

export type RegisterSchema = ReturnType<typeof createRegisterSchema>;

/*
 * Что может находиться внутри RHF
 * ДО успешной валидации.
 */
export type RegisterFormValues = z.input<RegisterSchema>;

/*
 * Что гарантированно приходит
 * в handleSubmit после Zod.
 */
export type RegisterSubmitValues = z.output<RegisterSchema>;
