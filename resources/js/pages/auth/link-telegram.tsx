import { Button } from '@heroui/react';
import { Head, router, usePage, usePoll } from '@inertiajs/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Send } from 'lucide-react';
import AuthLayout from '@/layouts/auth-layout';
import type { TelegramVerification } from '@/features/auth/types';

export default function LinkTelegramPage({
  verification,
}: {
  verification: TelegramVerification | null;
}) {
  const { t } = useTranslation();
  const { errors } = usePage().props;
  const [processing, setProcessing] = useState(false);
  usePoll(2000, { only: ['verification'] });

  return (
    <>
      <Head title={t('auth.telegramLink.title')} />
      <AuthLayout>
        <div className="flex w-full flex-col gap-5">
          <Send className="size-10 text-brand-action" />
          <h1 className="text-2xl font-semibold">
            {t('auth.telegramLink.title')}
          </h1>
          <p className="text-sm leading-6 text-muted">
            {t('auth.telegramLink.subtitle')}
          </p>
          {verification ? (
            <>
              <p className="text-sm leading-6">
                {t('auth.telegramLink.share', { phone: verification.phone })}
              </p>
              <a
                href={verification.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center justify-center rounded-xl bg-brand-action px-4 text-sm font-medium text-white"
              >
                {t('auth.otp.openTelegram')}
              </a>
              <p role="status" className="text-center text-sm text-muted">
                {t('auth.otp.waiting')}
              </p>
            </>
          ) : (
            <Button
              isPending={processing}
              isDisabled={processing}
              className="bg-brand-action text-white"
              onPress={() =>
                router.post(
                  '/telegram/link',
                  {},
                  {
                    onStart: () => setProcessing(true),
                    onFinish: () => setProcessing(false),
                  },
                )
              }
            >
              {t('auth.telegramLink.link')}
            </Button>
          )}
          {errors.code && (
            <p role="alert" className="text-sm text-danger">
              {errors.code}
            </p>
          )}
          <Button
            variant="tertiary"
            isDisabled={processing}
            onPress={() => router.delete('/telegram/link')}
          >
            {t('auth.telegramLink.skip')}
          </Button>
        </div>
      </AuthLayout>
    </>
  );
}
