import { z } from 'zod';

type Translate = (
  key: string,
) => string;

export type ChangePasswordFormValues = {
  currentPassword: string;

  newPassword: string;

  passwordConfirmation: string;
};

export function createChangePasswordSchema(
  t: Translate,
) {
  return z
    .object({
      currentPassword:
        z
          .string()
          .min(
            1,
            t(
              'validation.currentRequired',
            ),
          ),

      newPassword:
        z
          .string()
          .min(
            8,
            t(
              'validation.minLength',
            ),
          )
          .max(
            128,
            t(
              'validation.maxLength',
            ),
          ),

      passwordConfirmation:
        z
          .string()
          .min(
            1,
            t(
              'validation.confirmRequired',
            ),
          )
          .max(
            128,
            t(
              'validation.maxLength',
            ),
          ),
    })
    .superRefine(
      (
        data,
        ctx,
      ) => {
        if (
          data.newPassword
          !==
          data.passwordConfirmation
        ) {
          ctx.addIssue({
            code: 'custom',

            path: [
              'passwordConfirmation',
            ],

            message: t(
              'validation.notMatch',
            ),
          });
        }

        if (
          data.currentPassword
          === data.newPassword
        ) {
          ctx.addIssue({
            code: 'custom',

            path: [
              'newPassword',
            ],

            message: t(
              'validation.samePassword',
            ),
          });
        }
      },
    );
}