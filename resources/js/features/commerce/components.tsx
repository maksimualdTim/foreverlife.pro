import { Head, Link } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { formatOfficeDecimal } from '@/i18n/number';
import { PageHeader } from '@/features/office/components/page-header';
import { formatMinorUnits, moneyToMinorUnits } from '@/features/wallet/money';
import type { Activity, Page, Product } from './types';

export const inputClass =
  'mt-2 w-full rounded-xl border border-default-200 bg-content1 px-4 py-3 text-sm text-foreground outline-none focus:border-brand-action focus:ring-2 focus:ring-brand-action/10';
export const buttonClass =
  'inline-flex items-center justify-center rounded-xl bg-brand-action px-5 py-3 text-sm font-semibold text-white disabled:opacity-50';
export const panelClass =
  'rounded-xl border border-default-200 bg-content1 p-5 sm:p-6';
export const money = (value: string) =>
  formatMinorUnits(moneyToMinorUnits(value));
export const productName = (product: Product, locale: string) =>
  product.translations[locale]?.name ??
  product.translations.ru?.name ??
  product.sku;
export const date = (value: string) =>
  new Intl.DateTimeFormat(
    i18n.language === 'kk'
      ? 'kk-KZ'
      : i18n.language === 'uz'
        ? 'uz-UZ'
        : 'ru-RU',
    { timeZone: 'Asia/Tashkent', dateStyle: 'short', timeStyle: 'short' },
  ).format(new Date(value));
export function Heading({ title }: { title: string }) {
  return (
    <>
      <Head title={title} />
      <PageHeader title={title} description="" />
    </>
  );
}
export function Errors({ errors }: { errors: Record<string, string> }) {
  return Object.keys(errors).length ? (
    <div
      role="alert"
      className="my-4 rounded-xl bg-danger/10 p-4 text-sm text-danger"
    >
      {Object.entries(errors).map(([key, message]) => (
        <p key={key}>{message}</p>
      ))}
    </div>
  ) : null;
}
export function Pager({ links }: { links: Page<unknown>['links'] }) {
  const { t } = useTranslation();
  return (
    <nav
      aria-label={t('shop.pagination')}
      className="mt-5 flex flex-wrap gap-2"
    >
      {links
        .filter((link) => link.url)
        .map((link, index) => (
          <Link
            key={index}
            href={link.url!}
            aria-current={link.active ? 'page' : undefined}
            className={`rounded-lg border px-3 py-2 text-sm ${link.active ? 'bg-brand-purple text-white' : 'bg-content1'}`}
          >
            {link.label.replace(/&laquo;/g, '←').replace(/&raquo;/g, '→')}
          </Link>
        ))}
    </nav>
  );
}
export function ActivityVolumes({
  activity,
  period,
  rankVolumes,
}: {
  activity: Partial<Activity & { matched_pv: string }> | null | undefined;
  period?: { starts_at: string; ends_at: string };
  rankVolumes?: Record<string, string> | null;
}) {
  const { t } = useTranslation();
  const matched =
    moneyToMinorUnits(activity?.left_pv ?? '0') <
    moneyToMinorUnits(activity?.right_pv ?? '0')
      ? (activity?.left_pv ?? '0')
      : (activity?.right_pv ?? '0');
  return (
    <div className="grid gap-4 text-sm">
      {period && (
        <p className="text-xs text-default-500">
          {t('commerce.currentPeriod')}: {date(period.starts_at)} →{' '}
          {date(
            new Date(new Date(period.ends_at).getTime() - 1000).toISOString(),
          )}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs ${activity?.is_active ? 'bg-green-50 text-green-800' : 'bg-gray-100 text-gray-600'}`}
        >
          <span
            className={`size-2 rounded-full ${activity?.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
          />
          {t(activity?.is_active ? 'commerce.active' : 'commerce.inactive')}
        </span>
        <strong>
          {t('commerce.program')} {activity?.program ?? 'A'}
        </strong>
      </div>
      {activity?.expires_at && (
        <p>
          {t('commerce.expiration')}: {date(activity.expires_at)}
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 rounded-xl bg-default-50 p-4">
        <span>
          {t('commerce.personalPv')} · {t('commerce.withUpgrade')}
        </span>
        <strong className="text-right">
          {formatOfficeDecimal(activity?.personal_pv ?? '0')} PV
        </strong>
        <span>{t('commerce.withoutUpgrade')}</span>
        <strong className="text-right">
          {formatOfficeDecimal(activity?.personal_pv_without_upgrade ?? '0')} PV
        </strong>
      </div>
      <h3 className="font-semibold">{t('commerce.periodVolumes')}</h3>
      <div className="grid gap-3">
        {(['left', 'right'] as const).map((side) => (
          <div className="rounded-xl border border-default-200 p-4" key={side}>
            <h4 className="mb-2 font-medium">{t(`commerce.${side}`)}</h4>
            <p className="flex justify-between gap-2">
              <span>{t('commerce.withUpgrade')}</span>
              <strong>
                {formatOfficeDecimal(activity?.[`${side}_pv`] ?? '0')} PV
              </strong>
            </p>
            <p className="mt-2 flex justify-between gap-2 text-default-500">
              <span>{t('commerce.withoutUpgrade')}</span>
              <span>
                {formatOfficeDecimal(
                  activity?.[`${side}_pv_without_upgrade`] ?? '0',
                )}{' '}
                PV
              </span>
            </p>
          </div>
        ))}
      </div>
      <p className="flex justify-between rounded-xl bg-brand-action-soft p-4">
        <span>{t('commerce.matched')}</span>
        <strong>{formatOfficeDecimal(matched)} PV</strong>
      </p>
      {rankVolumes && (
        <>
          <h3 className="font-semibold">{t('commerce.rankVolumes')}</h3>
          {(['left', 'right'] as const).map((side) => (
            <div className="flex justify-between gap-3" key={side}>
              <span>{t(`commerce.${side}`)}</span>
              <div className="text-right">
                <p>
                  {formatOfficeDecimal(
                    rankVolumes[`${side}_volume_with_upgrade`] ?? '0',
                  )}{' '}
                  PV
                </p>
                <p className="mt-1 text-xs text-default-500">
                  {t('commerce.withoutUpgrade')}:{' '}
                  {formatOfficeDecimal(
                    rankVolumes[`${side}_volume_without_upgrade`] ?? '0',
                  )}{' '}
                  PV
                </p>
              </div>
            </div>
          ))}
        </>
      )}
      {!activity?.recalculated_at && (
        <p role="status" className="animate-pulse text-xs text-default-500">
          {t('commerce.projectionPending')}
        </p>
      )}
    </div>
  );
}
