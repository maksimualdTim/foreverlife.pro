import { useTransition } from 'react';

import { Check, ChevronDown, Languages } from 'lucide-react';

import { Dropdown, Label } from '@heroui/react';

import { router } from '@inertiajs/react';

import { useTranslation } from 'react-i18next';

import {
  defaultLocale,
  isLocale,
  localeCookieName,
  type Locale,
} from '@/i18n/config';

type LanguageSwitcherProps = {
  variant?: 'topbar' | 'menu';
};

const languages: Array<{
  code: Locale;
  shortLabel: string;
  label: string;
}> = [
  {
    code: 'ru',
    shortLabel: 'RU',
    label: 'Русский',
  },
  {
    code: 'uz',
    shortLabel: 'UZ',
    label: 'O‘zbekcha',
  },
  {
    code: 'kk',
    shortLabel: 'KK',
    label: 'Қазақша',
  },
];

export function LanguageSwitcher({
  variant = 'topbar',
}: LanguageSwitcherProps) {
  const { t, i18n } = useTranslation();

  const [isPending, startTransition] = useTransition();

  const currentLocale = i18n.resolvedLanguage ?? i18n.language;

  const locale = isLocale(currentLocale) ? currentLocale : defaultLocale;

  const currentLanguage =
    languages.find((language) => language.code === locale) ?? languages[0];

  const changeLocale = (nextLocale: Locale) => {
    if (nextLocale === locale || isPending) {
      return;
    }

    document.cookie = [
      `${localeCookieName}=${nextLocale}`,
      'Path=/',
      'Max-Age=31536000',
      'SameSite=Lax',
    ].join('; ');

    startTransition(() => {
      void i18n.changeLanguage(nextLocale).then(() => {
        router.reload();
      });
    });
  };

  return (
    <Dropdown>
      <Dropdown.Trigger
        isDisabled={isPending}
        className={
          variant === 'topbar'
            ? `
              flex h-10
              items-center gap-1.5
              rounded-xl
              px-3

              text-sm
              font-semibold
              text-default-700

              transition-colors

              hover:bg-brand-action-soft
              hover:text-brand-action

              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-brand-action
            `
            : `
              flex w-full
              items-center
              rounded-xl
              px-3 py-2.5

              text-default-700

              transition-colors

              hover:bg-brand-action-soft
              hover:text-brand-action

              focus-visible:outline-none
              focus-visible:ring-2
              focus-visible:ring-brand-action
            `
        }
      >
        {variant === 'topbar' ? (
          <>
            <Languages
              size={18}
              strokeWidth={1.8}
              className="text-default-500"
            />

            <span>{currentLanguage.shortLabel}</span>

            <ChevronDown
              size={15}
              strokeWidth={1.8}
              className="text-default-400"
            />
          </>
        ) : (
          <>
            <Languages
              size={19}
              strokeWidth={1.8}
              className="
                mr-3
                shrink-0
              "
            />

            <span
              className="
                flex-1
                text-left
                text-sm
              "
            >
              {t('common.language')}
            </span>

            <span
              className="
                mr-1
                text-sm
                text-default-500
              "
            >
              {currentLanguage.label}
            </span>

            <ChevronDown
              size={16}
              strokeWidth={1.8}
              className="
                shrink-0
                text-default-400
              "
            />
          </>
        )}
      </Dropdown.Trigger>

      <Dropdown.Popover
        placement="bottom end"
        className="
          min-w-[190px]
          rounded-xl
          border
          border-default-200
          bg-background
          p-1.5
          shadow-lg
        "
      >
        <Dropdown.Menu
          aria-label={t('common.selectLanguage')}
          selectionMode="single"
          selectedKeys={new Set([locale])}
          onAction={(key) => {
            const nextLocale = String(key);

            if (!isLocale(nextLocale)) {
              return;
            }

            changeLocale(nextLocale);
          }}
        >
          {languages.map((language) => (
            <Dropdown.Item
              key={language.code}
              id={language.code}
              textValue={language.label}
              className="
                  rounded-lg
                  transition-colors
                  hover:bg-brand-action-soft
                "
            >
              <Label
                className="
                    flex
                    w-full
                    items-center
                    justify-between
                    gap-4
                  "
              >
                <span>{language.label}</span>

                {locale === language.code && (
                  <Check
                    size={17}
                    strokeWidth={2}
                    className="
                        text-brand-action
                      "
                  />
                )}
              </Label>
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
