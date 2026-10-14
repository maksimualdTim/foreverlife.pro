import { Head } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import RegistrationForm from '@/features/auth/components/registration-form';
import TelegramVerificationStep from '@/features/auth/components/telegram-verification';
import type {
  RegistrationDraft,
  TelegramVerification,
} from '@/features/auth/types';
import type { SponsorSearchItem } from '@/features/auth/api/sponsors';
import AuthLayout from '@/layouts/auth-layout';

type Props = {
  verification: TelegramVerification | null;
  draft: RegistrationDraft;
  sponsor: SponsorSearchItem | null;
  offer: { version: string; locale: string; url: string };
};

export default function RegisterPage({
  verification,
  draft,
  sponsor,
  offer,
}: Props) {
  const { t } = useTranslation();
  return (
    <>
      <Head title={t('ui.registration')} />
      <AuthLayout>
        {verification ? (
          <TelegramVerificationStep
            key={`${verification.id}:${verification.otpExpiresAt}`}
            verification={verification}
            verifyUrl="/register/verify"
            resendUrl="/register/resend"
            backUrl="/register/edit"
            backLabel={t('auth.otp.editRegistration')}
          />
        ) : (
          <RegistrationForm offer={offer} draft={draft} sponsor={sponsor} />
        )}
      </AuthLayout>
    </>
  );
}
