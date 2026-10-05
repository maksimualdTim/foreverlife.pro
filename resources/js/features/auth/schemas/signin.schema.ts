import { z } from 'zod';

export function createLoginSchema(isPhoneValid: () => boolean) {
  return z.object({
    phone: z
      .string()
      .min(1, 'Введите номер телефона')
      .refine(() => isPhoneValid(), {
        message: 'Введите корректный номер телефона',
      }),

    password: z.string().min(1, 'Введите пароль'),

    remember: z.boolean(),
  });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
