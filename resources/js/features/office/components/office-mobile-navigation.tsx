import { useEffect, useState } from 'react';

import { Link } from '@inertiajs/react';

import {
  Check,
  CircleUserRound,
  Copy,
  LogOut,
  MoreHorizontal,
  X,
} from 'lucide-react';

import { useTranslation } from 'react-i18next';

import { usePathname } from '@/hooks/use-pathname';

import { officeNavigationByRole } from './office-user-menu';

import type { OfficeMobileNavigationItem } from './office-user-menu';

import {
  OfficeNavigationList,
  isNavigationItemActive,
} from './office-navigation-list';

import type { CurrentUser, OfficeRole } from '../types';
import { LanguageSwitcher } from '@/components/language-switcher';

type OfficeMobileNavigationProps = {
  role: OfficeRole;

  user: CurrentUser;

  isLoggingOut: boolean;

  onLogout: () => void | Promise<void>;
};

export function OfficeMobileNavigation({
  role,
  user,
  isLoggingOut,
  onLogout,
}: OfficeMobileNavigationProps) {
  const pathname = usePathname();

  const { t } = useTranslation();

  const [isMoreOpen, setIsMoreOpen] = useState(false);

  const config = officeNavigationByRole[role];

  const hasPrimaryActive = config.mobilePrimary.some((item) =>
    isMobileItemActive(item, pathname),
  );

  const isMoreActive =
    !hasPrimaryActive &&
    config.mobileMore.some((item) => isNavigationItemActive(item, pathname));

  useEffect(() => {
    setIsMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMoreOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMoreOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMoreOpen]);

  return (
    <>
      <nav
        className="
          fixed
          inset-x-0
          bottom-0
          z-40

          border-t
          border-default-200
          bg-background/95
          backdrop-blur

          lg:hidden
        "
        aria-label={t('office.mobileNavigation.navigation')}
      >
        <div
          className="
            grid
            grid-cols-5

            px-1
            pt-1.5

            pb-[max(6px,env(safe-area-inset-bottom))]
          "
        >
          {config.mobilePrimary.map((item) => (
            <MobileTab key={item.id} item={item} pathname={pathname} />
          ))}

          <button
            type="button"
            onClick={() => {
              setIsMoreOpen(true);
            }}
            className={[
              'flex min-w-0',
              'flex-col',
              'items-center',
              'justify-center',
              'gap-1',
              'rounded-xl',
              'px-1 py-2',
              'text-[10px]',
              'font-medium',
              'transition-colors',

              isMoreActive || isMoreOpen
                ? 'text-brand-action'
                : 'text-default-500',
            ].join(' ')}
          >
            <span
              className={[
                'flex size-8',
                'items-center',
                'justify-center',
                'rounded-xl',

                isMoreActive || isMoreOpen ? 'bg-brand-action-soft' : '',
              ].join(' ')}
            >
              <MoreHorizontal size={21} strokeWidth={1.8} />
            </span>

            <span
              className="
                max-w-full
                truncate
              "
            >
              {t('office.mobileNavigation.more')}
            </span>
          </button>
        </div>
      </nav>

      <div
        className={[
          'fixed inset-0 z-50',
          'lg:hidden',
          'transition-[visibility]',

          isMoreOpen ? 'visible' : 'invisible',
        ].join(' ')}
      >
        <button
          type="button"
          aria-label={t('office.mobileNavigation.close')}
          onClick={() => {
            setIsMoreOpen(false);
          }}
          className={[
            'absolute inset-0',
            'bg-black/35',
            'transition-opacity duration-200',

            isMoreOpen ? 'opacity-100' : 'opacity-0',
          ].join(' ')}
        />

        <section
          className={[
            'absolute',
            'inset-x-0',
            'bottom-0',

            'flex',
            'max-h-[85dvh]',
            'flex-col',

            'rounded-t-[28px]',
            'bg-background',

            'shadow-2xl',

            'transition-transform',
            'duration-250',
            'ease-out',

            isMoreOpen ? 'translate-y-0' : 'translate-y-full',
          ].join(' ')}
        >
          <div
            className="
              flex
              justify-center
              pb-1
              pt-2.5
            "
          >
            <div
              className="
                h-1
                w-10
                rounded-full
                bg-default-300
              "
            />
          </div>

          <div
            className="
              flex
              items-center
              justify-between
              px-5
              pb-3
              pt-2
            "
          >
            <h2
              className="
                text-lg
                font-semibold
                text-foreground
              "
            >
              {t('office.mobileNavigation.more')}
            </h2>

            <button
              type="button"
              aria-label={t('office.mobileNavigation.close')}
              onClick={() => {
                setIsMoreOpen(false);
              }}
              className="
                inline-flex
                size-10
                items-center
                justify-center
                rounded-xl
                text-default-500

                hover:bg-default-100
              "
            >
              <X size={20} strokeWidth={1.8} />
            </button>
          </div>

          <div
            className="
              flex-1
              overflow-y-auto
              overscroll-contain
              px-4
            "
          >
            <MobileUserCard user={user} />

            <div
              className="
                mt-3
                rounded-2xl
                border
                border-default-200
                bg-background
                p-2
              "
            >
              <LanguageSwitcher variant="menu" />
            </div>

            {config.mobileMore.length > 0 && (
              <div className="mt-4">
                <div
                  className="
                    mb-2
                    px-3
                    text-[11px]
                    font-medium
                    uppercase
                    tracking-wide
                    text-default-400
                  "
                >
                  {t('office.mobileNavigation.sections')}
                </div>

                <OfficeNavigationList
                  items={config.mobileMore}
                  pathname={pathname}
                  onNavigate={() => {
                    setIsMoreOpen(false);
                  }}
                />
              </div>
            )}

            <div
              className="
                mt-4
                border-t
                border-default-200

                pb-[max(20px,env(safe-area-inset-bottom))]
                pt-4
              "
            >
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => {
                  void onLogout();
                }}
                className="
                  flex
                  w-full
                  items-center
                  gap-3
                  rounded-xl
                  px-4
                  py-3

                  text-sm
                  font-medium
                  text-danger

                  transition-colors

                  hover:bg-danger/10

                  disabled:pointer-events-none
                  disabled:opacity-50
                "
              >
                <LogOut size={20} strokeWidth={1.8} />

                {isLoggingOut ? t('loggingOut') : t('logout')}
              </button>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function MobileTab({
  item,
  pathname,
}: {
  item: OfficeMobileNavigationItem;

  pathname: string;
}) {
  const { t } = useTranslation();

  const active = isMobileItemActive(item, pathname);

  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={[
        'flex min-w-0',
        'flex-col',
        'items-center',
        'justify-center',
        'gap-1',
        'rounded-xl',
        'px-1 py-2',
        'text-[10px]',
        'font-medium',
        'transition-colors',

        active ? 'text-brand-action' : 'text-default-500',
      ].join(' ')}
    >
      <span
        className={[
          'flex size-8',
          'items-center',
          'justify-center',
          'rounded-xl',
          'transition-colors',

          active ? 'bg-brand-action-soft' : '',
        ].join(' ')}
      >
        <Icon size={21} strokeWidth={1.8} />
      </span>

      <span
        className="
          max-w-full
          truncate
        "
      >
        {t(`office.mobileNavigation.${item.labelKey}`)}
      </span>
    </Link>
  );
}

function isMobileItemActive(
  item: OfficeMobileNavigationItem,
  pathname: string,
): boolean {
  const paths = item.activePaths ?? [item.href];

  return paths.some((path) => {
    if (path === '/office') {
      return pathname === '/office';
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  });
}

function MobileUserCard({ user }: { user: CurrentUser }) {
  const [isIdCopied, setIsIdCopied] = useState(false);

  const fullName = `${user.firstName} ${user.lastName}`.trim();

  const handleCopyPublicId = async (): Promise<void> => {
    if (!user.publicId) {
      return;
    }

    await navigator.clipboard.writeText(user.publicId);

    setIsIdCopied(true);

    window.setTimeout(() => {
      setIsIdCopied(false);
    }, 1500);
  };

  return (
    <div
      className="
        flex
        items-center
        gap-3
        rounded-2xl
        bg-brand-action-soft/60
        p-4
      "
    >
      <div
        className="
          flex
          size-11
          shrink-0
          items-center
          justify-center
          rounded-full
          bg-background
          text-brand-action
        "
      >
        <CircleUserRound size={24} strokeWidth={1.7} />
      </div>

      <div className="min-w-0 flex-1">
        <div
          className="
            truncate
            text-sm
            font-semibold
            text-foreground
          "
        >
          {fullName}
        </div>

        {user.publicId && (
          <div
            className="
              mt-1
              flex
              items-center
              gap-1.5
              text-xs
              text-default-500
            "
          >
            <span>ID: {user.publicId}</span>

            <button
              type="button"
              aria-label="Скопировать ID"
              title={isIdCopied ? 'Скопировано' : 'Скопировать ID'}
              onClick={() => {
                void handleCopyPublicId();
              }}
              className="
                inline-flex
                size-6
                shrink-0
                items-center
                justify-center
                rounded-md
                text-default-400
                transition-colors

                hover:bg-background
                hover:text-brand-action

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-brand-action
              "
            >
              {isIdCopied ? (
                <Check
                  size={14}
                  strokeWidth={2}
                  className="
                    text-brand-teal
                  "
                />
              ) : (
                <Copy size={14} strokeWidth={1.8} />
              )}
            </button>
          </div>
        )}

        {user.phone && (
          <div
            className="
              mt-0.5
              text-xs
              text-default-500
            "
          >
            {user.phone}
          </div>
        )}
      </div>
    </div>
  );
}
