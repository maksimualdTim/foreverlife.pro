import { Link, router, useForm } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { OfficeShell } from '@/features/office/components/office-shell';
import {
  Heading,
  Errors,
  Pager,
  panelClass,
  inputClass,
  buttonClass,
  money,
  date,
} from '@/features/commerce/components';
import type { Page } from '@/features/commerce/types';
type Period = {
  id: number;
  starts_at: string;
  ends_at: string;
  status: string;
};
type Props = {
  periods: Page<Period>;
  periodId: number | null;
  totals: { type: string; amount: string; recipients: number }[];
  activityCounts: { is_active: boolean; count: number }[];
  settlement: {
    started_at: string;
    completed_at: string | null;
    last_error: string | null;
  } | null;
  pendingEvents: Page<{
    id: number;
    type: string;
    attempts: number;
    last_error: string | null;
  }>;
  settings: { cashback_tiers: string | { minimum: string; rate: string }[] };
};
export default function Bonuses({
  periods,
  periodId,
  totals,
  activityCounts,
  settlement,
  pendingEvents,
  settings,
}: Props) {
  const { t } = useTranslation();
  const form = useForm({
    tiers:
      typeof settings.cashback_tiers === 'string'
        ? (JSON.parse(settings.cashback_tiers) as {
            minimum: string;
            rate: string;
          }[])
        : settings.cashback_tiers,
  });
  return (
    <>
      <Heading title={t('commerce.bonusReports')} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="grid gap-5">
          <section className={panelClass}>
            <h2 className="font-semibold">{t('commerce.periods')}</h2>
            <div className="mt-4 grid gap-2">
              {periods.data.map((period) => (
                <button
                  key={period.id}
                  className={`flex flex-wrap justify-between gap-3 rounded-xl p-3 text-left text-sm ${period.id === periodId ? 'bg-brand-action-soft' : 'bg-default-50'}`}
                  onClick={() =>
                    router.get('/office/admin/bonuses', {
                      period_id: period.id,
                    })
                  }
                >
                  <span>
                    {date(period.starts_at)} → {date(period.ends_at)}
                  </span>
                  <span>{t(`commerce.period_${period.status}`)}</span>
                </button>
              ))}
            </div>
            <Pager links={periods.links} />
          </section>
          <section className={panelClass}>
            <h2 className="font-semibold">{t('commerce.credited')}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {['cashback', 'invite', 'binary'].map((type) => (
                <div className="rounded-xl bg-default-50 p-4" key={type}>
                  <p className="text-sm text-default-500">
                    {t(`commerce.${type}`)}
                  </p>
                  <p className="mt-3 text-xl font-semibold">
                    {money(
                      totals.find((row) => row.type === type)?.amount ?? '0',
                    )}{' '}
                    {t('commerce.units')}
                  </p>
                  <p className="mt-2 text-xs text-default-500">
                    {totals.find((row) => row.type === type)?.recipients ?? 0}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex gap-5 text-sm">
              {activityCounts.map((row) => (
                <p key={String(row.is_active)}>
                  {t(row.is_active ? 'commerce.active' : 'commerce.inactive')}:{' '}
                  {row.count}
                </p>
              ))}
            </div>
            {settlement && (
              <div className="mt-5 grid gap-3 text-sm">
                <p>
                  {t('commerce.started')}: {date(settlement.started_at)}
                </p>
                {settlement.completed_at && (
                  <p>
                    {t('commerce.completed')}: {date(settlement.completed_at)}
                  </p>
                )}
                {settlement.last_error && (
                  <p className="text-danger">{settlement.last_error}</p>
                )}
                <p className="text-default-500">{t('commerce.manualUnlock')}</p>
                <Link
                  href="/office/admin/settings/maintenance"
                  className="text-brand-purple"
                >
                  {t('office.navigation.maintenance')} →
                </Link>
              </div>
            )}
          </section>
          <section className={panelClass}>
            <h2 className="font-semibold">{t('commerce.pendingEvents')}</h2>
            {pendingEvents.data.map((event) => (
              <div
                key={event.id}
                className="border-b border-default-100 py-4 text-sm"
              >
                <p>
                  {t(`commerce.event_${event.type}`)} · {t('commerce.attempts')}
                  : {event.attempts}
                </p>
                {event.last_error && (
                  <p className="mt-2 break-words text-danger">
                    {event.last_error}
                  </p>
                )}
              </div>
            ))}
            <Pager links={pendingEvents.links} />
          </section>
        </div>
        <form
          className={panelClass}
          onSubmit={(event) => {
            event.preventDefault();
            form.patch('/office/admin/bonus-settings');
          }}
        >
          <h2 className="font-semibold">{t('commerce.cashbackSettings')}</h2>
          <p className="mt-3 text-xs leading-6 text-default-500">
            {t('commerce.futureSettings')}
          </p>
          <div className="mt-4 space-y-4">
            {form.data.tiers.map((tier, index) => (
              <div key={index} className="flex items-end gap-3">
                {(['minimum', 'rate'] as const).map((field) => (
                  <label className="flex-1 text-xs" key={field}>
                    {t(
                      field === 'minimum'
                        ? 'commerce.minimum'
                        : 'commerce.percent',
                    )}
                    <input
                      required
                      inputMode="decimal"
                      className={inputClass}
                      value={tier[field]}
                      onChange={(event) =>
                        form.setData(
                          'tiers',
                          form.data.tiers.map((row, i) =>
                            i === index
                              ? { ...row, [field]: event.target.value }
                              : row,
                          ),
                        )
                      }
                    />
                  </label>
                ))}
                {index > 0 && (
                  <button
                    type="button"
                    className="pb-3 text-xs text-danger"
                    onClick={() =>
                      form.setData(
                        'tiers',
                        form.data.tiers.filter((_, i) => i !== index),
                      )
                    }
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            type="button"
            className="mt-5 text-sm text-brand-purple"
            onClick={() =>
              form.setData('tiers', [
                ...form.data.tiers,
                { minimum: '', rate: '' },
              ])
            }
          >
            + {t('commerce.create')}
          </button>
          <Errors errors={form.errors} />
          <button
            className={`${buttonClass} mt-5 w-full`}
            disabled={form.processing}
          >
            {t('commerce.save')}
          </button>
        </form>
      </div>
    </>
  );
}
Bonuses.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
