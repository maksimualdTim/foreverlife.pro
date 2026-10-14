export type TelegramVerification = {
  id: number;
  phone: string;
  telegramUrl: string;
  contactConfirmed: boolean;
  otpExpiresAt: string | null;
  expiresAt: string;
  verified: boolean;
  locked: boolean;
};

export type RegistrationDraft = {
  first_name?: string;
  last_name?: string;
  phone?: string;
  sponsor_id?: number;
  agreement_accepted?: boolean;
};
