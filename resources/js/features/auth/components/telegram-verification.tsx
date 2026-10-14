import { Button, InputOTP, REGEXP_ONLY_DIGITS } from '@heroui/react';
import { router, useForm, usePoll } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Send } from 'lucide-react';
import type { TelegramVerification } from '../types';

type Props = {
  verification: TelegramVerification;
  verifyUrl: string;
  resendUrl: string;
  backUrl: string;
  backMethod?: 'post' | 'delete';
  backLabel: string;
};

export default function TelegramVerificationStep({
  verification,
  verifyUrl,
  resendUrl,
  backUrl,
  backMethod = 'post',
  backLabel,
}: Props) {
  const { t } = useTranslation();
  const form = useForm({ code: '' });
  const [now, setNow] = useState(() => Date.now());
  const [resending, setResending] = useState(false);
  const [goingBack, setGoingBack] = useState(false);
  const expiry = verification.otpExpiresAt
    ? Date.parse(verification.otpExpiresAt)
    : null;
  const seconds =
    expiry === null ? 0 : Math.max(0, Math.ceil((expiry - now) / 1000));
  const linkExpired = Date.parse(verification.expiresAt) <= now;
  const expired = expiry !== null && seconds === 0;
  const { start, stop } = usePoll(
    2000,
    { only: ['verification'] },
    { autoStart: false },
  );

  useEffect(() => {
    if (!verification.contactConfirmed && !linkExpired) start();
    else stop();
    return stop;
  }, [verification.contactConfirmed, linkExpired, start, stop]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const error = Object.values(form.errors)[0];
  const busy = form.processing || resending || goingBack;

  return (
    <div className="flex w-full max-w-md flex-col gap-5">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">
          {t('auth.otp.title')}
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          {t('auth.otp.subtitle', { phone: verification.phone })}
        </p>
      </div>
      {!verification.contactConfirmed && !linkExpired && (
        <>
          <ol className="flex list-inside list-decimal flex-col gap-3 rounded-2xl border border-default-200 p-5 text-sm leading-6">
            <li>{t('auth.otp.openStep')}</li>
            <li>{t('auth.otp.contactStep')}</li>
            <li>{t('auth.otp.codeStep')}</li>
          </ol>
          <a
            href={verification.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-brand-action px-4 text-sm font-medium text-white"
          >
            <Send className="size-4" />
            {t('auth.otp.openTelegram')}
            <ExternalLink className="size-4" />
          </a>
          <p role="status" className="text-center text-sm text-muted">
            {t('auth.otp.waiting')}
          </p>
        </>
      )}
      {verification.contactConfirmed && !linkExpired && (
        <>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              form.post(verifyUrl, { preserveScroll: true });
            }}
            className="flex flex-col gap-5"
          >
            <label htmlFor="telegram-otp" className="text-sm font-medium">
              {t('auth.otp.label')}
            </label>
            <InputOTP
              id="telegram-otp"
              name="code"
              aria-describedby="otp-status otp-error"
              value={form.data.code}
              onChange={(code) => {
                form.setData('code', code);
                form.clearErrors();
              }}
              maxLength={6}
              pattern={REGEXP_ONLY_DIGITS}
              autoComplete="one-time-code"
              inputMode="numeric"
              isInvalid={Boolean(error)}
              isDisabled={busy || expired || verification.locked}
            >
              <InputOTP.Group>
                {[0, 1, 2].map((index) => (
                  <InputOTP.Slot key={index} index={index} />
                ))}
              </InputOTP.Group>
              <InputOTP.Separator />
              <InputOTP.Group>
                {[3, 4, 5].map((index) => (
                  <InputOTP.Slot key={index} index={index} />
                ))}
              </InputOTP.Group>
            </InputOTP>
            <p id="otp-status" className="text-sm text-muted">
              {expired
                ? t('auth.otp.expired')
                : t('auth.otp.remaining', {
                    time: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`,
                  })}
            </p>
            {verification.locked && (
              <p role="alert" className="text-sm text-danger">
                {t('auth.otp.locked')}
              </p>
            )}
            <Button
              type="submit"
              isPending={form.processing}
              isDisabled={
                busy ||
                expired ||
                verification.locked ||
                form.data.code.length !== 6
              }
              className="w-full bg-brand-action text-white"
            >
              {t('auth.otp.verify')}
            </Button>
          </form>
          <Button
            variant="secondary"
            isPending={resending}
            isDisabled={!expired || busy}
            onPress={() =>
              router.post(
                resendUrl,
                {},
                {
                  preserveScroll: true,
                  onStart: () => {
                    form.clearErrors();
                    setResending(true);
                  },
                  onError: (errors) =>
                    form.setError('code', Object.values(errors)[0]),
                  onFinish: () => setResending(false),
                },
              )
            }
          >
            {t('auth.otp.resend')}
          </Button>
        </>
      )}
      {linkExpired && (
        <p role="alert" className="text-sm text-danger">
          {t('auth.otp.linkExpired')}
        </p>
      )}
      {error && (
        <p id="otp-error" role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <Button
        variant="tertiary"
        isDisabled={busy}
        isPending={goingBack}
        onPress={() =>
          router.visit(backUrl, {
            method: backMethod,
            preserveState: false,
            onStart: () => setGoingBack(true),
            onFinish: () => setGoingBack(false),
          })
        }
      >
        {backLabel}
      </Button>
    </div>
  );
}
