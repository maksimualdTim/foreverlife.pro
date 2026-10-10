import { AuthLanguageSwitcher } from '@/features/auth/components/auth-language-switcher';
import { useServerLocale } from '@/i18n/sync-locale';
import { NavLink } from '@/components/nav-link';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  useServerLocale();
  const { t } = useTranslation();
  return (
    <main className="auth-shell min-h-screen bg-white">
      <section className="flex min-h-screen flex-col px-5 sm:px-10 lg:px-14">
        <header className="flex items-center justify-between gap-4 py-6">
          <NavLink href="/" navigation="document" aria-label="Forever Life">
            <img
              src="/logo/logo.svg"
              alt="Forever Life"
              className="h-11 w-36 object-contain object-left"
            />
          </NavLink>
          <AuthLanguageSwitcher />
        </header>
        <div className="mx-auto flex w-full max-w-[440px] flex-1 items-center py-8 lg:py-12">
          {children}
        </div>
        <footer className="py-6 text-xs text-muted">
          © {new Date().getFullYear()} Forever Life
        </footer>
      </section>
      <aside className="hidden flex-col justify-between bg-brand-purple p-14 text-white lg:flex xl:p-20">
        <img src="/logo/auth-logo.svg" alt="Forever Life" className="w-48" />
        <div className="max-w-lg py-20">
          <div className="mb-8 h-1 w-16 bg-brand-gold" />
          <p className="text-sm font-medium uppercase tracking-[.16em] text-brand-gold">
            {t('brand.community')}
          </p>
          <h2 className="mt-5 text-5xl font-medium leading-[1.12] tracking-tight xl:text-6xl">
            {t('brand.slogan')}
          </h2>
          <p className="mt-7 max-w-sm text-base leading-7 text-white/70">
            {t('brand.description')}
          </p>
        </div>
        <p className="text-xs tracking-widest text-white/50">
          FOREVER LIFE · UZ / KZ
        </p>
      </aside>
    </main>
  );
}
