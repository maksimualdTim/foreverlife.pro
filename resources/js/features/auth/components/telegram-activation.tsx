import { Button } from '@heroui/react';
import { router } from '@inertiajs/react';
import { ExternalLink, LoaderCircle, RefreshCw, Send } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useRegistrationActivation } from '../hooks/use-registration-activation';

type Props = {
  phone: string;

  activationUrl: string;

  expiresAt: string;

  initiallyExpired: boolean;
};

export default function TelegramActivationStep({
  phone,
  activationUrl,
  expiresAt: _expiresAt,
  initiallyExpired,
}: Props) {
  const { t } = useTranslation();

  const { status, error } = useRegistrationActivation(initiallyExpired);

  const expired = status === 'expired';

  const authenticated = status === 'authenticated';

  return (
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
          {t('auth.register.telegram.title')}
        </h1>

        <p
          className="
            mt-2
            text-sm
            leading-6
            text-muted
          "
        >
          {t('auth.register.telegram.subtitle', {
            phone,
          })}
        </p>
      </div>

      {!expired && (
        <>
          <div
            className="
              rounded-2xl
              border
              border-default-200
              bg-default-50
              p-5
            "
          >
            <ol
              className="
                space-y-4
                text-sm
                leading-6
                text-foreground
              "
            >
              <li>1. Откройте Telegram-бот.</li>

              <li>2. Нажмите кнопку подтверждения номера.</li>

              <li>3. Отправьте номер через кнопку Telegram.</li>
            </ol>
          </div>

          <Button
            type="button"
            onPress={() => {
              window.open(activationUrl, '_blank', 'noopener,noreferrer');
            }}
            isDisabled={authenticated}
            className="
              mt-6
              w-full
              bg-brand-action
              text-white
            "
          >
            <Send className="size-4" />

            {t('auth.register.telegram.open')}

            <ExternalLink className="size-4" />
          </Button>
        </>
      )}

      {status === 'pending' && (
        <div
          className="
            mt-4
            flex items-center
            justify-center
            gap-2
            text-sm
            text-muted
          "
        >
          <LoaderCircle
            className="
              size-4
              animate-spin
            "
          />

          {t('auth.register.telegram.waiting')}
        </div>
      )}

      {authenticated && (
        <div
          className="
            mt-4
            flex items-center
            justify-center
            gap-2
            text-sm
            text-muted
          "
        >
          <LoaderCircle
            className="
              size-4
              animate-spin
            "
          />

          {t('auth.register.telegram.completing')}
        </div>
      )}

      {expired && (
        <div className="mt-5">
          <div
            className="
              rounded-xl
              bg-danger-50
              p-4
              text-sm
              text-danger
            "
          >
            {t('auth.register.telegram.expired')}
          </div>

          <Button
            type="button"
            onPress={() => {
              router.post(
                '/register/activation/resend',
                {},
                {
                  preserveScroll: true,
                },
              );
            }}
            className="
              mt-4
              w-full
              bg-brand-action
              text-white
            "
          >
            <RefreshCw className="size-4" />

            {t('auth.register.telegram.resend')}
          </Button>
        </div>
      )}

      {error && (
        <div
          className="
            mt-4
            rounded-xl
            bg-danger-50
            p-4
            text-sm
            text-danger
          "
        >
          {t('auth.register.telegram.error')}
        </div>
      )}
    </div>
  );
}
