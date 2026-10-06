import i18n from '@/i18n';
import { z } from 'zod';

export function createLoginSchema(
  isPhoneValid: (phone: string) => boolean,
  t: (key: string) => string = i18n.t.bind(i18n),
) {
  return z.object({
    phone: z
      .string()
      .trim()
      .min(1, t('ui.phoneRequired'))
      .refine((phone) => isPhoneValid(phone), {
        message: t('ui.phoneInvalid'),
      }),

    password: z
      .string()
      .min(1, t('ui.passwordPlaceholder'))
      .max(128, t('validation.passwordMax')),

    remember: z.boolean(),
  });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
