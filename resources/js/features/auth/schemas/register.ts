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
          message: t('validation.sponsorRequired'),
        }),

      firstName: z
        .string()
        .trim()
        .min(1, t('validation.firstNameRequired'))
        .max(100),

      lastName: z
        .string()
        .trim()
        .min(1, t('validation.lastNameRequired'))
        .max(100),

      phone: z
        .string()
        .min(1, t('validation.phoneRequired'))
        .refine(() => isPhoneValid(), {
          message: t('validation.phoneInvalid'),
        }),

      password: z.string().min(8, t('validation.passwordMin')),

      confirmPassword: z
        .string()
        .min(1, t('validation.confirmPasswordRequired')),

      /*
       * ВАЖНО:
       *
       * не z.literal(true),
       * потому что input формы до подтверждения = false.
       */
      agreementAccepted: z.boolean().refine((value) => value === true, {
        message: t('validation.agreementRequired'),
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ['confirmPassword'],

      message: t('validation.passwordMismatch'),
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
