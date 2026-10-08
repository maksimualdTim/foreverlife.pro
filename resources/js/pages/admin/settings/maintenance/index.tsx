import { Button } from '@heroui/react';
import { Head, useForm } from '@inertiajs/react';
import { CheckCircle2, CircleAlert, LockKeyhole } from 'lucide-react';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import i18n from '@/i18n';
import { OfficeShell } from '@/features/office/components/office-shell';

type Settings = {
  enabled: boolean;
  message: string;
};

type Props = {
  settings: Settings;
};

export default function MaintenanceSettingsPage({ settings }: Props) {
  const { t } = useTranslation();
  const form = useForm<Settings>(settings);

  const submit = () => {
    form.patch('/office/admin/settings/maintenance', {
      preserveScroll: true,
    });
  };

  return (
    <>
      <Head title={i18n.t('ui.maintenanceSettingsTitle')} />

      <section className="mx-auto w-full max-w-4xl">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {t('ui.maintenanceSettingsTitle')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-default-500">
            {t('ui.maintenanceSettingsDescription')}
          </p>
        </header>

        <section className="rounded-2xl border border-default-200 bg-content1 p-5 shadow-sm sm:p-6">
          <div
            className={`flex items-start gap-3 rounded-xl border p-4 ${form.data.enabled ? 'border-danger-200 bg-danger-50' : 'border-success-200 bg-success-50'}`}
            role="status"
            aria-live="polite"
          >
            {form.data.enabled ? (
              <CircleAlert
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-danger"
                size={20}
              />
            ) : (
              <CheckCircle2
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-success"
                size={20}
              />
            )}
            <div>
              <p className="font-semibold text-foreground">
                {form.data.enabled
                  ? t('ui.maintenanceStatusOn')
                  : t('ui.maintenanceStatusOff')}
              </p>
              <p className="mt-1 text-sm leading-6 text-default-600">
                {form.data.enabled
                  ? t('ui.maintenanceAccessBlocked')
                  : t('ui.maintenanceAccessAvailable')}
              </p>
            </div>
          </div>

          <form
            className="mt-6 space-y-6"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-default-200 p-4 transition hover:border-default-300">
              <input
                type="checkbox"
                role="switch"
                checked={form.data.enabled}
                onChange={(event) =>
                  form.setData('enabled', event.target.checked)
                }
                className="mt-1 h-5 w-5 shrink-0 accent-brand-action"
              />
              <span className="min-w-0">
                <span className="block font-medium text-foreground">
                  {t('ui.maintenanceEnabledLabel')}
                </span>
                <span className="mt-1 block text-sm leading-6 text-default-500">
                  {t('ui.maintenanceEnabledDescription')}
                </span>
              </span>
            </label>

            <div>
              <label
                htmlFor="office-maintenance-message"
                className="text-sm font-medium text-foreground"
              >
                {t('ui.maintenanceMessageLabel')}
              </label>
              <textarea
                id="office-maintenance-message"
                rows={5}
                maxLength={2000}
                value={form.data.message}
                onChange={(event) => {
                  form.setData('message', event.target.value);
                  form.clearErrors('message');
                }}
                aria-invalid={Boolean(form.errors.message)}
                aria-describedby="office-maintenance-message-help"
                className={`mt-2 w-full resize-y rounded-xl border bg-content1 px-4 py-3 text-sm leading-6 text-foreground outline-none transition focus:border-brand-action focus:ring-2 focus:ring-brand-action/10 ${form.errors.message ? 'border-danger focus:border-danger focus:ring-danger/10' : 'border-default-200'}`}
              />
              <p
                id="office-maintenance-message-help"
                className="mt-2 text-xs leading-5 text-default-500"
              >
                {t('ui.maintenanceMessageHelp')}
              </p>
              {form.errors.message && (
                <p role="alert" className="mt-2 text-sm text-danger">
                  {form.errors.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 border-t border-default-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              {form.recentlySuccessful ? (
                <p role="status" className="text-sm text-success">
                  {t('ui.maintenanceSettingsSaved')}
                </p>
              ) : (
                <p className="flex items-center gap-2 text-xs leading-5 text-default-500">
                  <LockKeyhole aria-hidden="true" size={15} />
                  {t('ui.maintenanceAdminBypass')}
                </p>
              )}

              <Button
                type="submit"
                variant="primary"
                className="w-full sm:w-auto"
                isPending={form.processing}
                isDisabled={form.processing}
              >
                {form.processing
                  ? t('ui.maintenanceSettingsSaving')
                  : t('ui.maintenanceSettingsSave')}
              </Button>
            </div>
          </form>
        </section>
      </section>
    </>
  );
}

MaintenanceSettingsPage.layout = (page: ReactNode) => (
  <OfficeShell>{page}</OfficeShell>
);
