import { type Key, useState } from 'react';

import { Link, router } from '@inertiajs/react';

import { Dropdown, Label, Separator } from '@heroui/react';

import {
  Check,
  ChevronDown,
  Copy,
  LogOut,
  Settings,
  WalletCards,
} from 'lucide-react';

import { useTranslation } from 'react-i18next';

import { NotificationBell } from '@/features/notifications/components/notification-bell';

import type { CurrentUser } from '../types';
import { LanguageSwitcher } from '@/components/language-switcher';

type OfficeTopbarProps = {
  user: CurrentUser;

  onLogout?: () => void | Promise<void>;

  isLoggingOut?: boolean;
};

export function OfficeTopbar({
  user,
  onLogout,
  isLoggingOut = false,
}: OfficeTopbarProps) {
  const { t } = useTranslation();

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  const [isIdCopied, setIsIdCopied] = useState(false);

  const fullName = `${user.firstName} ${user.lastName}`.trim();

  const handleAction = async (key: Key): Promise<void> => {
    switch (key) {
      case 'balance':
        router.visit('/office/balance');

        return;

      case 'settings':
        router.visit('/office/settings');

        return;

      case 'logout':
        if (isLoggingOut) {
          return;
        }

        await onLogout?.();

        return;
    }
  };

  const handleCopyPublicId = async () => {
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
    <header
      className="
        sticky
        top-0
        z-30

        h-[72px]

        border-b
        border-default-200
        bg-background

        lg:h-[88px]
      "
    >
      <div
        className="
          flex
          h-full
          items-center
          justify-between
          px-4

          sm:px-5

          lg:justify-end
          lg:px-8
        "
      >
        <Link href="/office" className="lg:hidden">
          <img
            src="/logo/logo.svg"
            alt="Forever Life"
            width={120}
            height={40}
            className="
              h-auto
              w-[118px]
            "
          />
        </Link>

        <div
          className="
            ml-auto
            flex
            items-center
            gap-1
          "
        >
          <div className="hidden lg:block">
            <LanguageSwitcher variant="topbar" />
          </div>

          <NotificationBell />

          <div className="hidden lg:block">
            <Dropdown isOpen={isUserMenuOpen} onOpenChange={setIsUserMenuOpen}>
              <Dropdown.Trigger
                className={[
                  'flex min-w-0 items-center gap-2',
                  'rounded-xl px-2 py-2',
                  'outline-none',
                  'transition-colors duration-200',

                  isUserMenuOpen
                    ? 'bg-brand-action-soft'
                    : 'hover:bg-brand-action-soft/70',
                ].join(' ')}
              >
                <OfficeUserAvatar />

                <span
                  className="
                    min-w-0
                    max-w-[220px]
                    text-left
                  "
                >
                  <span
                    className="
                      block
                      truncate
                      text-sm
                      font-semibold
                      text-default-800
                    "
                  >
                    {fullName}
                  </span>
                </span>

                <ChevronDown
                  size={17}
                  strokeWidth={1.8}
                  className={[
                    'shrink-0 text-default-500',
                    'transition-transform duration-200',

                    isUserMenuOpen ? 'rotate-180' : '',
                  ].join(' ')}
                />
              </Dropdown.Trigger>

              <Dropdown.Popover
                placement="bottom end"
                className="
                  min-w-[280px]
                  rounded-2xl
                  border
                  border-default-200
                  bg-background
                  p-2
                  shadow-lg
                "
              >
                <div className="px-2 py-2">
                  <div
                    className="
                      font-semibold
                      text-default-800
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
                        onClick={(event) => {
                          event.stopPropagation();

                          void handleCopyPublicId();
                        }}
                        className="
                          inline-flex
                          size-6
                          items-center
                          justify-center
                          rounded-md
                          text-default-400

                          hover:bg-brand-action-soft
                          hover:text-brand-action
                        "
                      >
                        {isIdCopied ? (
                          <Check
                            size={14}
                            className="
                              text-brand-teal
                            "
                          />
                        ) : (
                          <Copy size={14} />
                        )}
                      </button>
                    </div>
                  )}

                  {user.phone && (
                    <div
                      className="
                        mt-1
                        text-xs
                        text-default-500
                      "
                    >
                      {user.phone}
                    </div>
                  )}
                </div>

                <Separator />

                <Dropdown.Menu
                  aria-label="Меню пользователя"
                  onAction={(key) => {
                    void handleAction(key);
                  }}
                >
                  <Dropdown.Item
                    id="balance"
                    textValue={t('office.topbar.balance')}
                  >
                    <WalletCards size={19} strokeWidth={1.8} />

                    <Label>{t('office.topbar.balance')}</Label>
                  </Dropdown.Item>

                  <Dropdown.Item
                    id="settings"
                    textValue={t('office.topbar.settings')}
                  >
                    <Settings size={19} strokeWidth={1.8} />

                    <Label>{t('office.topbar.settings')}</Label>
                  </Dropdown.Item>
                </Dropdown.Menu>

                <Separator />

                <Dropdown.Menu
                  aria-label="Выход"
                  disabledKeys={isLoggingOut ? ['logout'] : []}
                  onAction={(key) => {
                    void handleAction(key);
                  }}
                >
                  <Dropdown.Item
                    id="logout"
                    textValue={t('office.topbar.exit')}
                    variant="danger"
                  >
                    <LogOut size={19} strokeWidth={1.8} />

                    <Label>
                      {isLoggingOut
                        ? t('office.mobileNavigation.loggingOut')
                        : t('office.topbar.exit')}
                    </Label>
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        </div>
      </div>
    </header>
  );
}

function OfficeUserAvatar() {
  return (
    <span
      className="
        flex
        size-11
        shrink-0
        items-center
        justify-center
        rounded-full
        bg-brand-action-soft
      "
    >
      <svg viewBox="0 0 56 56" width="36" height="36" aria-hidden="true">
        <circle
          cx="28"
          cy="19"
          r="9"
          fill="var(--color-brand-action)"
          opacity="0.6"
        />

        <path
          d="
            M 11 47
            C 12 35, 19 29, 28 29
            C 37 29, 44 35, 45 47
            Z
          "
          fill="var(--color-brand-action)"
          opacity="0.6"
        />
      </svg>
    </span>
  );
}
