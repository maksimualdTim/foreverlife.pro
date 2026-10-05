export type ChangePasswordInput = {
  current_password: string;

  new_password: string;

  password_confirmation: string;
};

export type ChangePasswordErrorCode =
  | 'INVALID_CURRENT_PASSWORD'
  | 'PASSWORD_SAME_AS_CURRENT'
  | 'PASSWORD_TOO_WEAK'
  | 'VALIDATION_ERROR'
  | 'SESSION_EXPIRED'
  | 'UNKNOWN';

type ErrorResponse = {
  code?: string;

  message?: string;

  errors?: Record<
    string,
    string[]
  >;
};

export class ChangePasswordError extends Error {
  constructor(
    public readonly code:
      ChangePasswordErrorCode,

    message: string,

    public readonly status:
      number,
  ) {
    super(message);

    this.name =
      'ChangePasswordError';
  }
}

function getCsrfToken(): string {
  return (
    document
      .querySelector<HTMLMetaElement>(
        'meta[name="csrf-token"]',
      )
      ?.content
    ?? ''
  );
}

export async function changePassword(
  input: ChangePasswordInput,
): Promise<void> {
  const response =
    await fetch(
      '/office/settings/password',
      {
        method: 'PATCH',

        credentials:
          'same-origin',

        headers: {
          Accept:
            'application/json',

          'Content-Type':
            'application/json',

          'X-CSRF-TOKEN':
            getCsrfToken(),
        },

        body:
          JSON.stringify(
            input,
          ),
      },
    );

  if (response.ok) {
    return;
  }

  if (
    response.status === 419
  ) {
    throw new ChangePasswordError(
      'SESSION_EXPIRED',
      'Session expired.',
      response.status,
    );
  }

  let payload:
    ErrorResponse = {};

  try {
    payload =
      await response.json();
  } catch {
    // Ignore invalid JSON.
  }

  if (
    payload.code
    ===
    'INVALID_CURRENT_PASSWORD'
  ) {
    throw new ChangePasswordError(
      'INVALID_CURRENT_PASSWORD',
      payload.message
      ?? 'Invalid current password.',
      response.status,
    );
  }

  if (
    payload.code
    ===
    'PASSWORD_SAME_AS_CURRENT'
  ) {
    throw new ChangePasswordError(
      'PASSWORD_SAME_AS_CURRENT',
      payload.message
      ?? 'Password is unchanged.',
      response.status,
    );
  }

  if (
    payload.errors
      ?.new_password
      ?.length
  ) {
    throw new ChangePasswordError(
      'PASSWORD_TOO_WEAK',
      payload.errors
        .new_password[0],
      response.status,
    );
  }

  const validationMessage =
    Object.values(
      payload.errors ?? {},
    )
      .flat()
      .at(0);

  if (validationMessage) {
    throw new ChangePasswordError(
      'VALIDATION_ERROR',
      validationMessage,
      response.status,
    );
  }

  throw new ChangePasswordError(
    'UNKNOWN',
    payload.message
    ?? 'Failed to change password.',
    response.status,
  );
}