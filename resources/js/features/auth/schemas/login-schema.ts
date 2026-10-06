import { createLoginSchema } from './signin.schema';

export { createLoginSchema };
export type { LoginFormValues } from './signin.schema';
export const loginSchema = createLoginSchema((phone) =>
  /^\+[1-9]\d{7,14}$/.test(phone),
);
