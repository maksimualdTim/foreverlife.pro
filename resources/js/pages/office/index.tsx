import type { ReactNode } from 'react';
import { Head, Link, usePage, usePoll } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import { OfficeShell } from '@/features/office/components/office-shell';
import type { SharedPageProps } from '@/features/office/types';
import type { Activity } from '@/features/commerce/types';
import {
  ActivityVolumes,
  panelClass,
  money,
} from '@/features/commerce/components';
import { formatMinorUnits, moneyToMinorUnits } from '@/features/wallet/money';

type Props = {
  period: { starts_at: string; ends_at: string };
  activity: Activity | null;
  rankVolumes: Record<string, string> | null;
  wallets: Record<string, string>;
  rank: number;
};
export default function OfficePage({
  period,
  activity,
  rankVolumes,
  wallets,
  rank,
}: Props) {
  const { t } = useTranslation();
  const { auth } = usePage<SharedPageProps>().props;
  usePoll(
    15000,
    { only: ['period', 'activity', 'rankVolumes', 'wallets', 'rank'] },
    { autoStart: auth.user?.role === 'partner' },
  );
  const expected = formatMinorUnits(
    moneyToMinorUnits(activity?.cashback ?? '0') +
      moneyToMinorUnits(activity?.invite ?? '0') +
      moneyToMinorUnits(activity?.binary ?? '0'),
  );
  const remaining =
    moneyToMinorUnits(activity?.personal_pv ?? '0') >= 2500n
      ? 0n
      : 2500n - moneyToMinorUnits(activity?.personal_pv ?? '0');
  const rankCode =
    [
      'none',
      'partner',
      'leader',
      'bronze',
      'silver',
      'gold',
      'platinum',
      'ruby',
      'emerald',
      'brilliant',
      'prime',
    ][rank + 1] ?? 'none';
  return (
    <>
      <Head title={t('office.home.title')} />
      <section className="mb-7 rounded-xl border-t-4 border-brand-gold bg-brand-purple p-6 text-white sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
          Forever Life · {auth.user?.market}
        </p>
        <h1 className="mt-4 text-2xl font-semibold sm:text-4xl">
          {t('office.home.welcome', { name: auth.user?.firstName })}
        </h1>
        <p className="mt-3 text-sm text-white/70">ID {auth.user?.publicId}</p>
      </section>
      {auth.user?.role === 'partner' ? (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            {(['regular_balance', 'gift_balance'] as const).map((wallet) => (
              <Link href="/office/balance" key={wallet} className={panelClass}>
                <h2 className="text-sm text-default-500">
                  {t(`commerce.${wallet}`)}
                </h2>
                <p className="mt-3 text-2xl font-semibold">
                  {money(wallets[wallet])}{' '}
                  <span className="text-sm font-normal">
                    {t('commerce.units')}
                  </span>
                </p>
              </Link>
            ))}
            <Link href="/office/status" className={panelClass}>
              <h2 className="text-sm text-default-500">{t('commerce.rank')}</h2>
              <p className="mt-3 text-2xl font-semibold">
                {t(`office.status.ranks.${rankCode}`)}
              </p>
            </Link>
          </div>
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <section className={`${panelClass} order-2 lg:order-1`}>
              <ActivityVolumes
                activity={activity}
                period={period}
                rankVolumes={rankVolumes}
              />
              {!activity?.is_active && (
                <p className="mt-5 text-sm">
                  {t('commerce.remainingPv')}:{' '}
                  <strong>{formatMinorUnits(remaining)} PV</strong>
                </p>
              )}
            </section>
            <section className={`${panelClass} order-1 lg:order-2`}>
              <h2 className="text-sm text-default-500">
                {t('commerce.expected')}
              </h2>
              <p className="mt-4 text-3xl font-semibold">
                {expected} {t('commerce.units')}
              </p>
              <p className="mt-3 text-xs leading-6 text-default-500">
                {t('commerce.expectedRule')}
              </p>
              <div className="mt-5">
                {(['cashback', 'invite', 'binary'] as const).map((type) => (
                  <div
                    key={type}
                    className="flex justify-between border-t border-default-100 py-4 text-sm"
                  >
                    <span>{t(`commerce.${type}`)}</span>
                    <strong>
                      {money(activity?.[type] ?? '0')} {t('commerce.units')}
                    </strong>
                  </div>
                ))}
              </div>
              <div className="mt-5 flex flex-wrap gap-4 text-sm text-brand-purple">
                <a href="/catalog">{t('commerce.catalog')} ↗</a>
                <Link href="/office/orders">{t('commerce.orders')}</Link>
              </div>
            </section>
          </div>
        </>
      ) : auth.user?.role === 'admin' ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ['/office/admin/orders', 'orders'],
            ['/office/admin/packages', 'managePackages'],
            ['/office/admin/bonuses', 'bonusReports'],
          ].map(([url, key]) => (
            <Link key={url} className={panelClass} href={url}>
              {t(`commerce.${key}`)}
            </Link>
          ))}
        </div>
      ) : (
        <Link className={panelClass} href="/office/settings">
          {t('office.navigation.settings')}
        </Link>
      )}
    </>
  );
}
OfficePage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
