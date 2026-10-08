import { Button } from '@heroui/react';
import { Head } from '@inertiajs/react';
import { ArrowRight, Check, ShieldCheck, Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import i18n from '@/i18n';
import { useServerLocale } from '@/i18n/sync-locale';

type Props = {
  message: string;
};

export default function MaintenancePage({ message }: Props) {
  useServerLocale();
  const { t } = useTranslation();

  return (
    <>
      <Head title={i18n.t('maintenance.title')} />

      <main className="relative min-h-screen overflow-hidden bg-default-50">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 right-[-7rem] h-96 w-96 rounded-full bg-brand-gold-soft opacity-80 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-48 left-[-9rem] h-[32rem] w-[32rem] rounded-full bg-brand-purple-soft opacity-90 blur-3xl"
        />

        <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 py-6 sm:px-8 sm:py-8 lg:px-12">
          <header className="flex items-center justify-between gap-4">
            <img
              src="/logo/logo.svg"
              alt="Forever Life"
              className="h-10 w-36 object-contain object-left sm:h-12 sm:w-44"
            />
            <span className="hidden rounded-full border border-default-200 bg-white/80 px-4 py-2 text-xs font-medium tracking-wide text-default-600 sm:inline-flex">
              FOREVER LIFE · UZ / KZ
            </span>
          </header>

          <div className="my-auto grid items-center gap-10 py-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)] lg:gap-14 lg:py-16">
            <section className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-gold-soft px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.13em] text-brand-purple">
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-brand-gold opacity-60" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-brand-gold" />
                </span>
                {t('maintenance.eyebrow')}
              </div>

              <h1 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-tight text-brand-purple sm:text-5xl lg:text-6xl">
                {t('maintenance.heading')}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-default-600 sm:text-lg sm:leading-8">
                {t('maintenance.description')}
              </p>

              <section
                aria-labelledby="maintenance-message-title"
                className="mt-8 rounded-2xl border border-brand-purple/10 bg-white p-5 shadow-[0_20px_60px_-36px_rgba(67,24,95,0.35)] sm:p-7"
              >
                <div className="flex items-center gap-2 text-sm font-semibold text-brand-purple">
                  <Wrench aria-hidden="true" size={17} />
                  <h2 id="maintenance-message-title">
                    {t('maintenance.messageTitle')}
                  </h2>
                </div>
                <p className="mt-4 whitespace-pre-line break-words text-base leading-7 text-foreground sm:text-lg sm:leading-8">
                  {message}
                </p>
              </section>

              <div className="mt-5 flex items-start gap-3 rounded-xl border border-success-200 bg-success-50/80 p-4">
                <ShieldCheck
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-success"
                  size={20}
                />
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {t('maintenance.safeTitle')}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-default-600">
                    {t('maintenance.safeDescription')}
                  </p>
                </div>
              </div>

              <Button
                variant="primary"
                className="mt-7 w-full sm:w-auto"
                onPress={() => window.location.assign('/office')}
              >
                {t('maintenance.retry')}
                <ArrowRight aria-hidden="true" size={17} />
              </Button>
            </section>

            <aside
              aria-label={t('maintenance.illustrationLabel')}
              className="relative mx-auto w-full max-w-md"
            >
              <div className="absolute -inset-5 rounded-[2.5rem] border border-brand-gold/30" />
              <div className="relative overflow-hidden rounded-[2rem] bg-brand-purple px-6 py-8 text-white shadow-[0_32px_90px_-45px_rgba(67,24,95,0.75)] sm:px-9 sm:py-10">
                <div
                  aria-hidden="true"
                  className="absolute -right-20 -top-24 h-64 w-64 rounded-full border border-white/10"
                />
                <div
                  aria-hidden="true"
                  className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full border border-brand-gold/20"
                />

                <div className="relative">
                  <img
                    src="/logo/auth-logo.svg"
                    alt=""
                    className="h-9 w-36 object-contain object-left"
                  />

                  <div className="mx-auto mt-10 flex h-48 w-48 items-center justify-center rounded-full border border-brand-gold/30 bg-white/[0.04] sm:h-56 sm:w-56">
                    <div className="flex h-36 w-36 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] sm:h-44 sm:w-44">
                      <div className="flex h-24 w-24 items-center justify-center rounded-[2rem] bg-brand-gold text-brand-purple shadow-lg shadow-black/20 sm:h-28 sm:w-28">
                        <Wrench
                          aria-hidden="true"
                          size={46}
                          strokeWidth={1.6}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-9 flex items-center justify-center gap-2 text-sm font-medium text-white/90">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-brand-gold">
                      <Check aria-hidden="true" size={14} strokeWidth={2.5} />
                    </span>
                    {t('maintenance.systemCare')}
                  </div>
                </div>
              </div>
            </aside>
          </div>

          <footer className="flex flex-col gap-1 border-t border-default-200/80 pt-5 text-xs text-default-500 sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} Forever Life</span>
            <span>{t('maintenance.footer')}</span>
          </footer>
        </div>
      </main>
    </>
  );
}
