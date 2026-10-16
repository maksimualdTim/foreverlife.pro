import type { LucideIcon } from 'lucide-react';
import type { NavLinkNavigation } from '@/components/nav-link';

import {
  Award,
  Banknote,
  BarChart3,
  CircleUserRound,
  FileClock,
  History,
  Home,
  MoreHorizontal,
  Network,
  Settings,
  ShoppingBasket,
  Store,
  Users,
  Wallet,
  WalletCards,
  Wrench,
} from 'lucide-react';

import type { OfficeRole } from '../types';

export type OfficeNavigationItem = {
  id: string;

  labelKey: string;

  href?: string;

  navigation?: NavLinkNavigation;

  icon: LucideIcon;

  badgeKey?: string;

  children?: OfficeNavigationItem[];
};

export type OfficeMobileNavigationItem = {
  id: string;

  labelKey: string;

  href: string;

  navigation?: NavLinkNavigation;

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
    icon: Wallet,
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
    href: '/catalog',
    navigation: 'document',
    icon: Store,
  },
  {
    id: 'status',
    labelKey: 'status',
    href: '/office/status',
    icon: Award,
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
    href: '/catalog',
    navigation: 'document',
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
    icon: Wallet,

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
    icon: Award,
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
    icon: Wallet,
  },
  {
    id: 'settings',
    labelKey: 'settings',
    href: '/office/settings',
    icon: Settings,
  },
];

const adminPaymentRatesItem: OfficeNavigationItem = {
  id: 'paymentRates',
  labelKey: 'paymentRates',
  href: '/office/admin/settings/payments',
  icon: Banknote,
};

const adminMaintenanceItem: OfficeNavigationItem = {
  id: 'officeMaintenance',
  labelKey: 'maintenance',
  href: '/office/admin/settings/maintenance',
  icon: Wrench,
};

const adminCommerceItems: OfficeNavigationItem[] = [
  {
    id: 'packages',
    labelKey: 'packages',
    href: '/office/admin/packages',
    icon: ShoppingBasket,
  },
  {
    id: 'geography',
    labelKey: 'geography',
    href: '/office/admin/geography',
    icon: Store,
  },
  {
    id: 'bonuses',
    labelKey: 'bonusReports',
    href: '/office/admin/bonuses',
    icon: BarChart3,
  },
];

const adminShopItem: OfficeNavigationItem = {
  id: 'shop',
  labelKey: 'shop',
  icon: Store,
  children: [
    {
      id: 'products',
      labelKey: 'products',
      href: '/office/admin/products',
      icon: ShoppingBasket,
    },
    {
      id: 'shopOrders',
      labelKey: 'shopOrders',
      href: '/office/admin/orders',
      icon: History,
    },
  ],
};

const administratorSidebar = [
  ...adminSidebar,
  adminShopItem,
  ...adminCommerceItems,
  adminPaymentRatesItem,
  adminMaintenanceItem,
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
    icon: Wallet,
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

const administratorMobileMore = [
  ...adminMobileMore,
  adminShopItem,
  ...adminCommerceItems,
  adminPaymentRatesItem,
  adminMaintenanceItem,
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
    sidebar: administratorSidebar,

    mobilePrimary: adminMobilePrimary,

    mobileMore: administratorMobileMore,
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
    '/catalog',

    '/office/orders',
    '/office/admin/orders',
    '/office/admin/packages',
    '/office/admin/geography',
    '/office/admin/bonuses',
    '/office/admin/users',
    '/office/admin/products',
    '/office/admin/settings/payments',
    '/office/admin/settings/maintenance',
  ].includes(href);
}
