import { Button } from '@heroui/react';
import { Head, useForm } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { type ReactNode } from 'react';

import i18n from '@/i18n';
import { OfficeShell } from '@/features/office/components/office-shell';

type PaymentRates = {
  usd_uzs_rate: string;
  usd_kzt_rate: string;
};

type CentralBankRates = {
  usd_uzs: string;
  kzt_uzs: string;
  usd_kzt: string;
  date: string;
};

type Props = {
  settings: PaymentRates;
  referenceRates: CentralBankRates | null;
  referenceRatesUnavailable: boolean;
};

export default function PaymentSettingsPage({
  settings,
  referenceRates,
  referenceRatesUnavailable,
}: Props) {
  useTranslation();

  const form = useForm<PaymentRates>(settings);

  const submit = () => {
    form.patch('/office/admin/settings/payments', {
      preserveScroll: true,
    });
  };

  return (
    <>
      <Head title={i18n.t('ui.paymentSettingsTitle')} />

      <section className="mx-auto w-full max-w-4xl">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {i18n.t('ui.paymentSettingsTitle')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-default-500">
            {i18n.t('ui.paymentSettingsDescription')}
          </p>
        </header>

        <div className="grid gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-foreground">
              {i18n.t('ui.paymentSettingsLocal')}
            </h2>

            <div className="mt-5 space-y-4">
              <RateInput
                id="usd-uzs-rate"
                label={i18n.t('ui.paymentSettingsUsdUzs')}
                value={form.data.usd_uzs_rate}
                error={form.errors.usd_uzs_rate}
                onChange={(value) => {
                  form.setData('usd_uzs_rate', value);
                  form.clearErrors('usd_uzs_rate');
                }}
              />

              <RateInput
                id="usd-kzt-rate"
                label={i18n.t('ui.paymentSettingsUsdKzt')}
                value={form.data.usd_kzt_rate}
                error={form.errors.usd_kzt_rate}
                onChange={(value) => {
                  form.setData('usd_kzt_rate', value);
                  form.clearErrors('usd_kzt_rate');
                }}
              />
            </div>

            {form.recentlySuccessful && (
              <p role="status" className="mt-4 text-sm text-success">
                {i18n.t('ui.paymentSettingsSaved')}
              </p>
            )}

            <Button
              variant="primary"
              className="mt-6 w-full sm:w-auto"
              isPending={form.processing}
              isDisabled={form.processing}
              onPress={submit}
            >
              {form.processing
                ? i18n.t('ui.paymentSettingsSaving')
                : i18n.t('ui.paymentSettingsSave')}
            </Button>
          </section>

          <section className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-semibold text-foreground">
              {i18n.t('ui.paymentSettingsReference')}
            </h2>

            {referenceRatesUnavailable || referenceRates === null ? (
              <p
                role="status"
                className="mt-4 text-sm leading-6 text-default-500"
              >
                {i18n.t('ui.paymentSettingsUnavailable')}
              </p>
            ) : (
              <>
                <div className="mt-5 space-y-4">
                  <ReferenceRate
                    label={i18n.t('ui.paymentSettingsUsdUzs')}
                    value={`${referenceRates.usd_uzs} UZS`}
                  />
                  <ReferenceRate
                    label="1 KZT → UZS"
                    value={`${referenceRates.kzt_uzs} UZS`}
                  />
                  <ReferenceRate
                    label={i18n.t('ui.paymentSettingsUsdKzt')}
                    value={`${referenceRates.usd_kzt} KZT`}
                  />
                </div>
                <p className="mt-5 text-xs text-default-500">
                  {i18n.t('ui.paymentSettingsUpdatedAt', {
                    date: referenceRates.date,
                  })}
                </p>
                <p className="mt-2 text-xs leading-5 text-default-400">
                  USD/KZT = (USD/UZS) ÷ (KZT/UZS)
                </p>
              </>
            )}
          </section>
        </div>
      </section>
    </>
  );
}

function RateInput({
  id,
  label,
  value,
  error,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min="0.0001"
        max="1000000"
        step="0.0001"
        inputMode="decimal"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        className={`mt-2 h-12 w-full rounded-xl border bg-content1 px-4 text-base tabular-nums text-foreground outline-none transition focus:border-brand-action focus:ring-2 focus:ring-brand-action/10 ${error ? 'border-danger focus:border-danger focus:ring-danger/10' : 'border-default-200'}`}
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error || i18n.t('ui.paymentSettingsInvalid')}
        </p>
      )}
    </div>
  );
}

function ReferenceRate({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-default-100 pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-default-500">{label}</span>
      <span className="text-sm font-semibold tabular-nums text-foreground">
        {value}
      </span>
    </div>
  );
}

PaymentSettingsPage.layout = (page: ReactNode) => (
  <OfficeShell>{page}</OfficeShell>
);
