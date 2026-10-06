import type { ReactNode } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
  ArrowUpRight,
  Network,
  Users,
  WalletCards,
  Award,
  Settings,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { OfficeShell } from '@/features/office/components/office-shell';
import type { SharedPageProps } from '@/features/office/types';

export default function OfficePage() {
  const { t } = useTranslation();
  const { auth } = usePage<SharedPageProps>().props;
  const sections = [
    { href: '/office/balance', key: 'balance', icon: WalletCards },
    { href: '/office/tree', key: 'structure', icon: Network },
    { href: '/office/partners', key: 'partners', icon: Users },
    { href: '/office/status', key: 'status', icon: Award },
    { href: '/office/settings', key: 'settings', icon: Settings },
  ];
  return (
    <>
      <Head title={t('office.home.title')} />
      <section className="mb-8 rounded-xl border-t-4 border-brand-gold bg-brand-purple p-6 text-white sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
          Forever Life · {auth.user?.market}
        </p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-4xl">
          {t('office.home.welcome', { name: auth.user?.firstName })}
        </h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-white/70">
          {t('office.home.description')}
        </p>
        <div className="mt-8 inline-flex rounded-md border border-white/20 px-3 py-2 text-sm">
          ID {auth.user?.publicId}
        </div>
      </section>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {sections
          .filter(
            (section) =>
              auth.user?.role === 'partner' || section.key === 'settings',
          )
          .map(({ href, key, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="group flex items-center gap-4 rounded-xl border border-default-200 bg-white p-6 transition hover:border-brand-purple/40 hover:shadow-sm"
            >
              <span className="rounded-lg bg-brand-purple-soft p-3 text-brand-purple">
                <Icon size={22} />
              </span>
              <span className="flex-1 font-semibold">
                {t(`office.navigation.${key}`)}
              </span>
              <ArrowUpRight
                size={18}
                className="text-default-400 group-hover:text-brand-purple"
              />
            </Link>
          ))}
      </div>
    </>
  );
}
OfficePage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
