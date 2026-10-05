import { Link } from '@inertiajs/react';

import { usePathname } from '@/hooks/use-pathname';

import { officeNavigationByRole } from './office-user-menu';

import { OfficeNavigationList } from './office-navigation-list';

import type { OfficeRole } from '../types';
import { useTranslation } from 'react-i18next';

type OfficeSidebarProps = {
  role: OfficeRole;
};

export function OfficeSidebar({ role }: OfficeSidebarProps) {
  const pathname = usePathname();

  const navigation = officeNavigationByRole[role];

  const { t } = useTranslation();

  return (
    <aside
      className="
        fixed
        inset-y-0
        left-0
        z-40

        hidden
        w-[296px]
        flex-col

        border-r
        border-default-200
        bg-background

        lg:flex
      "
    >
      <div
        className="
          flex
          h-[88px]
          shrink-0
          items-center
          px-5
        "
      >
        <Link href="/office">
          <img
            src="/logo/logo.svg"
            alt="Forever Life"
            width={156}
            height={56}
            className="
              h-auto
              w-[156px]
            "
          />
        </Link>
      </div>

      <nav
        className="
          flex-1
          overflow-y-auto
          px-3
          pb-6
        "
      >
        <div
          className="
            mb-4
            px-3
            text-[11px]
            font-medium
            uppercase
            tracking-wide
            text-default-400
          "
        >
          {t('office.navigation.menu')}
        </div>

        <OfficeNavigationList items={navigation.sidebar} pathname={pathname} />
      </nav>
    </aside>
  );
}
