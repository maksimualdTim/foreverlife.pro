import { useState } from 'react';

import { NavLink } from '@/components/nav-link';

import { ChevronDown } from 'lucide-react';

import { isOfficeRouteAvailable } from './office-user-menu';
import type { OfficeNavigationItem } from './office-user-menu';
import { useTranslation } from 'react-i18next';

type OfficeNavigationListProps = {
  items: OfficeNavigationItem[];

  pathname: string;

  onNavigate?: () => void;
};

export function isNavigationItemActive(
  item: OfficeNavigationItem,
  pathname: string,
): boolean {
  if (item.href) {
    if (item.href === '/office') {
      return pathname === '/office';
    }

    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  }

  return (
    item.children?.some((child) => isNavigationItemActive(child, pathname)) ??
    false
  );
}

export function OfficeNavigationList({
  items,
  pathname,
  onNavigate,
}: OfficeNavigationListProps) {
  return (
    <div className="space-y-1">
      {items.map((item) => (
        <NavigationItem
          key={item.id}
          item={item}
          pathname={pathname}
          onNavigate={onNavigate}
        />
      ))}
    </div>
  );
}

function NavigationItem({
  item,
  pathname,
  onNavigate,
}: {
  item: OfficeNavigationItem;

  pathname: string;

  onNavigate?: () => void;
}) {
  const active = isNavigationItemActive(item, pathname);

  const hasChildren = Boolean(item.children?.length);

  const [open, setOpen] = useState(active);

  const { t } = useTranslation();

  const Icon = item.icon;

  if (hasChildren) {
    return (
      <div>
        <button
          type="button"
          onClick={() => {
            setOpen((value) => !value);
          }}
          className={[
            'flex w-full items-center gap-3',
            'rounded-xl px-4 py-3',
            'text-left text-sm font-medium',
            'transition-colors duration-200',

            open || active
              ? 'bg-brand-action-soft text-brand-action'
              : [
                  'text-default-700',
                  'hover:bg-brand-action-soft/70',
                  'hover:text-brand-action',
                ].join(' '),
          ].join(' ')}
        >
          <Icon size={20} strokeWidth={1.8} className="shrink-0" />

          <span className="min-w-0 flex-1 truncate">
            {t(`office.navigation.${item.labelKey}`)}
          </span>

          {item.badgeKey && (
            <span className="rounded-full bg-brand-gold-soft px-2 py-0.5 text-[10px] font-semibold text-brand-purple">
              {t(`office.navigation.${item.badgeKey}`)}
            </span>
          )}

          <ChevronDown
            size={17}
            strokeWidth={1.8}
            className={[
              'shrink-0',
              'transition-transform duration-200',

              open ? 'rotate-180' : '',
            ].join(' ')}
          />
        </button>

        <div
          className={[
            'grid',
            'transition-[grid-template-rows]',
            'duration-200',

            open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
          ].join(' ')}
        >
          <div className="overflow-hidden">
            <div className="space-y-1 pl-8 pt-1">
              {item.children?.map((child) => (
                <NavigationChildItem
                  key={child.id}
                  item={child}
                  pathname={pathname}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!item.href) {
    return null;
  }

  if (!isOfficeRouteAvailable(item.href)) {
    return (
      <div
        aria-disabled="true"
        className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-default-400"
      >
        <span className="flex-1">
          {t(`office.navigation.${item.labelKey}`)}
        </span>
        <span className="text-[10px]">
          {t('office.navigation.unavailable')}
        </span>
      </div>
    );
  }

  return (
    <NavLink
      href={item.href}
      navigation={item.navigation}
      onClick={onNavigate}
      className={[
        'flex items-center gap-3',
        'rounded-xl px-4 py-3',
        'text-sm font-medium',
        'transition-colors duration-200',

        active
          ? 'bg-brand-action-soft text-brand-action'
          : [
              'text-default-700',
              'hover:bg-brand-action-soft/70',
              'hover:text-brand-action',
            ].join(' '),
      ].join(' ')}
    >
      <Icon size={20} strokeWidth={1.8} className="shrink-0" />

      <span className="min-w-0 flex-1 truncate">
        {t(`office.navigation.${item.labelKey}`)}
      </span>

      {item.badgeKey && (
        <span className="rounded-full bg-brand-gold-soft px-2 py-0.5 text-[10px] font-semibold text-brand-purple">
          {t(`office.navigation.${item.badgeKey}`)}
        </span>
      )}
    </NavLink>
  );
}

function NavigationChildItem({
  item,
  pathname,
  onNavigate,
}: {
  item: OfficeNavigationItem;

  pathname: string;

  onNavigate?: () => void;
}) {
  const { t } = useTranslation();

  if (!item.href) {
    return null;
  }

  const active = isNavigationItemActive(item, pathname);

  if (!isOfficeRouteAvailable(item.href)) {
    return (
      <div
        aria-disabled="true"
        className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-default-400"
      >
        <span className="flex-1">
          {t(`office.navigation.${item.labelKey}`)}
        </span>
        <span className="text-[10px]">
          {t('office.navigation.unavailable')}
        </span>
      </div>
    );
  }

  return (
    <NavLink
      href={item.href}
      navigation={item.navigation}
      onClick={onNavigate}
      className={[
        'block rounded-lg',
        'px-4 py-2.5',
        'text-sm',
        'transition-colors duration-200',

        active
          ? 'bg-brand-action-soft font-semibold text-brand-action'
          : [
              'text-submenu-item/80',
              'hover:bg-brand-action-soft/70',
              'hover:text-brand-action',
            ].join(' '),
      ].join(' ')}
    >
      {t(`office.navigation.${item.labelKey}`)}
    </NavLink>
  );
}
