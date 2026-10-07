import type { LucideIcon } from 'lucide-react';

import {
  BadgeDollarSign,
  BarChart3,
  CircleUserRound,
  ClipboardCheck,
  FileClock,
  History,
  Home,
  MoreHorizontal,
  Network,
  Settings,
  ShoppingBasket,
  Store,
  Users,
  WalletCards,
} from 'lucide-react';

import type { OfficeRole } from '../types';

export type OfficeNavigationItem = {
  id: string;

  labelKey: string;

  href?: string;

  icon: LucideIcon;

  badgeKey?: string;

  children?: OfficeNavigationItem[];
};

export type OfficeMobileNavigationItem = {
  id: string;

  labelKey: string;

  href: string;

  icon: LucideIcon;

  activePaths?: string[];
};

export type OfficeNavigationConfig = {
  sidebar: OfficeNavigationItem[];

  mobilePrimary: OfficeMobileNavigationItem[];

  mobileMore: OfficeNavigationItem[];
};

const partnerSidebar: OfficeNavigationItem[] = [
  {
    id: 'home',
    labelKey: 'home',
    href: '/office',
    icon: Home,
  },
  {
    id: 'balance',
    labelKey: 'balance',
    href: '/office/balance',
    icon: WalletCards,
  },
  {
    id: 'tree',
    labelKey: 'tree',
    icon: Network,

    children: [
      {
        id: 'structure',
        labelKey: 'structure',
        href: '/office/tree',
        icon: Network,
      },
      {
        id: 'partners',
        labelKey: 'partners',
        href: '/office/partners',
        icon: CircleUserRound,
      },
    ],
  },
  {
    id: 'store',
    labelKey: 'store',
    href: '/office/store',
    icon: Store,
  },
  {
    id: 'status',
    labelKey: 'status',
    href: '/office/status',
    icon: ClipboardCheck,
  },
  {
    id: 'verification',
    labelKey: 'verification',
    href: '/office/verification',
    icon: FileClock,
  },
  {
    id: 'withdrawals',
    labelKey: 'withdrawals',
    href: '/office/withdrawals',
    icon: WalletCards,
  },
  {
    id: 'foreverPlus',
    labelKey: 'foreverPlus',
    icon: ShoppingBasket,
    badgeKey: 'new',

    children: [
      {
        id: 'foreverPlusHome',
        labelKey: 'foreverPlus',
        href: '/office/forever-plus',
        icon: ShoppingBasket,
      },
      {
        id: 'myBonuses',
        labelKey: 'myBonuses',
        href: '/office/forever-plus/bonuses',
        icon: BadgeDollarSign,
      },
    ],
  },
  {
    id: 'orderHistory',
    labelKey: 'orderHistory',
    href: '/office/orders',
    icon: History,
  },
  {
    id: 'settings',
    labelKey: 'settings',
    href: '/office/settings',
    icon: Settings,
  },
];

const partnerMobilePrimary: OfficeMobileNavigationItem[] = [
  {
    id: 'home',
    labelKey: 'home',
    href: '/office',
    icon: Home,
  },
  {
    id: 'store',
    labelKey: 'store',
    href: '/office/store',
    icon: Store,
  },
  {
    id: 'team',
    labelKey: 'team',
    href: '/office/tree',
    icon: Network,

    activePaths: ['/office/tree', '/office/partners'],
  },
  {
    id: 'finance',
    labelKey: 'finance',
    href: '/office/balance',
    icon: WalletCards,

    activePaths: ['/office/balance', '/office/withdrawals'],
  },
];

const partnerMobileMore: OfficeNavigationItem[] = [
  {
    id: 'partners',
    labelKey: 'partners',
    href: '/office/partners',
    icon: CircleUserRound,
  },
  {
    id: 'status',
    labelKey: 'status',
    href: '/office/status',
    icon: ClipboardCheck,
  },
  {
    id: 'verification',
    labelKey: 'verification',
    href: '/office/verification',
    icon: FileClock,
  },
  {
    id: 'withdrawals',
    labelKey: 'withdrawals',
    href: '/office/withdrawals',
    icon: WalletCards,
  },
  {
    id: 'foreverPlus',
    labelKey: 'foreverPlus',
    icon: ShoppingBasket,
    badgeKey: 'new',

    children: [
      {
        id: 'foreverPlusHome',
        labelKey: 'foreverPlus',
        href: '/office/forever-plus',
        icon: ShoppingBasket,
      },
      {
        id: 'myBonuses',
        labelKey: 'myBonuses',
        href: '/office/forever-plus/bonuses',
        icon: BadgeDollarSign,
      },
    ],
  },
  {
    id: 'orderHistory',
    labelKey: 'orderHistory',
    href: '/office/orders',
    icon: History,
  },
  {
    id: 'settings',
    labelKey: 'settings',
    href: '/office/settings',
    icon: Settings,
  },
];

const adminSidebar: OfficeNavigationItem[] = [
  {
    id: 'home',
    labelKey: 'home',
    href: '/office',
    icon: Home,
  },
  {
    id: 'users',
    labelKey: 'users',
    href: '/office/admin/users',
    icon: Users,
  },
  {
    id: 'statistics',
    labelKey: 'statistics',
    href: '/office/admin/statistics',
    icon: BarChart3,
  },
  {
    id: 'finance',
    labelKey: 'finance',
    href: '/office/admin/finance',
    icon: WalletCards,
  },
  {
    id: 'settings',
    labelKey: 'settings',
    href: '/office/settings',
    icon: Settings,
  },
];

const adminMobilePrimary: OfficeMobileNavigationItem[] = [
  {
    id: 'home',
    labelKey: 'home',
    href: '/office',
    icon: Home,
  },
  {
    id: 'users',
    labelKey: 'users',
    href: '/office/admin/users',
    icon: Users,
  },
  {
    id: 'statistics',
    labelKey: 'statistics',
    href: '/office/admin/statistics',
    icon: BarChart3,
  },
  {
    id: 'finance',
    labelKey: 'finance',
    href: '/office/admin/finance',
    icon: WalletCards,
  },
];

const adminMobileMore: OfficeNavigationItem[] = [
  {
    id: 'settings',
    labelKey: 'settings',
    href: '/office/settings',
    icon: Settings,
  },
];

export const officeNavigationByRole: Record<
  OfficeRole,
  OfficeNavigationConfig
> = {
  partner: {
    sidebar: partnerSidebar,

    mobilePrimary: partnerMobilePrimary,

    mobileMore: partnerMobileMore,
  },

  accountant: {
    sidebar: adminSidebar,
    mobilePrimary: adminMobilePrimary,
    mobileMore: adminMobileMore,
  },
  manager: {
    sidebar: adminSidebar,
    mobilePrimary: adminMobilePrimary,
    mobileMore: adminMobileMore,
  },
  storekeeper: {
    sidebar: adminSidebar,
    mobilePrimary: adminMobilePrimary,
    mobileMore: adminMobileMore,
  },
  admin: {
    sidebar: adminSidebar,

    mobilePrimary: adminMobilePrimary,

    mobileMore: adminMobileMore,
  },
};

export { MoreHorizontal };

// Keep future sections visible while preventing navigation to unimplemented routes.
export function isOfficeRouteAvailable(href: string): boolean {
  return [
    '/office',
    '/office/balance',
    '/office/tree',
    '/office/partners',
    '/office/status',
    '/office/settings',

    '/office/admin/users',
  ].includes(href);
}
