import { z } from 'zod';

export const loginSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, 'Введите номер телефона')
    .regex(/^\+998\d{9}$/, 'Введите корректный номер телефона'),

  password: z.string().min(1, 'Введите пароль'),

  remember: z.boolean(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
