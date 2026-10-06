import { router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';

const languages = [
  {
    code: 'ru',
    label: 'RU',
  },
  {
    code: 'uz',
    label: 'UZ',
  },
  {
    code: 'kk',
    label: 'KZ',
  },
] as const;

export function AuthLanguageSwitcher() {
  const { i18n } = useTranslation();

  const current = i18n.resolvedLanguage ?? 'ru';

  const changeLanguage = (locale: string) => {
    if (current === locale) {
      return;
    }

    void i18n.changeLanguage(locale);

    router.post(
      '/locale',
      {
        locale,
      },
      {
        preserveScroll: true,

        preserveState: false,

        replace: true,
      },
    );
  };

  return (
    <div
      className="
        flex items-center
        rounded-xl
        border
        border-default-200
        bg-background/90
        p-1
        shadow-sm
        backdrop-blur
      "
    >
      {languages.map((language) => {
        const active = current.toLowerCase().startsWith(language.code);

        return (
          <button
            key={language.code}
            type="button"
            onClick={() => changeLanguage(language.code)}
            className={[
              `
                  rounded-lg
                  px-2.5 py-1.5
                  text-xs
                  font-semibold
                  transition
                `,

              active
                ? `
                      bg-brand-action
                      text-white
                    `
                : `
                      text-default-500
                      hover:bg-default-100
                      hover:text-foreground
                    `,
            ].join(' ')}
          >
            {language.label}
          </button>
        );
      })}
    </div>
  );
}
