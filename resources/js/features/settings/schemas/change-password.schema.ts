import { z } from 'zod';

type Translate = (key: string) => string;

export type ChangePasswordFormValues = {
  currentPassword: string;

  newPassword: string;

  passwordConfirmation: string;
};

export function createChangePasswordSchema(t: Translate) {
  return z
    .object({
      currentPassword: z
        .string()
        .min(1, t('office.settings.password.validation.currentRequired')),

      newPassword: z
        .string()
        .min(8, t('office.settings.password.validation.minLength'))
        .max(128, t('office.settings.password.validation.maxLength')),

      passwordConfirmation: z
        .string()
        .min(1, t('office.settings.password.validation.confirmRequired'))
        .max(128, t('office.settings.password.validation.maxLength')),
    })
    .superRefine((data, ctx) => {
      if (data.newPassword !== data.passwordConfirmation) {
        ctx.addIssue({
          code: 'custom',

          path: ['passwordConfirmation'],

          message: t('office.settings.password.validation.notMatch'),
        });
      }

      if (data.currentPassword === data.newPassword) {
        ctx.addIssue({
          code: 'custom',

          path: ['newPassword'],

          message: t('office.settings.password.validation.samePassword'),
        });
      }
    });
}
