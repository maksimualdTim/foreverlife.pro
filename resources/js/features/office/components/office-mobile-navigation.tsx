import { useState } from 'react';
import { NavLink } from '@/components/nav-link';
import { Modal, Button } from '@heroui/react';
import { MoreHorizontal, LogOut, Copy, Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { usePathname } from '@/hooks/use-pathname';
import { LanguageSwitcher } from '@/components/language-switcher';
import {
  officeNavigationByRole,
  isOfficeRouteAvailable,
} from './office-user-menu';
import { OfficeNavigationList } from './office-navigation-list';
import type { CurrentUser, OfficeRole } from '../types';

type Props = {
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
}: Props) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const navigation = officeNavigationByRole[role];
  return (
    <>
      <nav
        aria-label={t('office.mobileNavigation.navigation')}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-default-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="grid h-16 grid-cols-5">
          {navigation.mobilePrimary.map((item) => {
            const Icon = item.icon;
            const available = isOfficeRouteAvailable(item.href);
            const active =
              item.href === '/office'
                ? pathname === item.href
                : (item.activePaths ?? [item.href]).some((path) =>
                    pathname.startsWith(path),
                  );
            const content = (
              <>
                <Icon size={20} />
                <span className="text-[10px] font-medium">
                  {t(`office.mobileNavigation.${item.labelKey}`)}
                </span>
              </>
            );
            const className = `flex flex-col items-center justify-center gap-1 ${active ? 'text-brand-purple' : 'text-default-500'}`;
            return available ? (
              <NavLink
                key={item.id}
                href={item.href}
                navigation={item.navigation}
                className={className}
                aria-current={active ? 'page' : undefined}
              >
                {content}
              </NavLink>
            ) : (
              <button
                key={item.id}
                disabled
                title={t('office.navigation.unavailable')}
                className={`${className} opacity-40`}
              >
                {content}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-haspopup="dialog"
            aria-expanded={open}
            className="flex flex-col items-center justify-center gap-1 text-default-500"
          >
            <MoreHorizontal size={20} />
            <span className="text-[10px] font-medium">
              {t('office.mobileNavigation.more')}
            </span>
          </button>
        </div>
      </nav>
      <Modal.Backdrop isOpen={open} onOpenChange={setOpen}>
        <Modal.Container placement="bottom" size="md" scroll="inside">
          <Modal.Dialog className="bg-white">
            <Modal.CloseTrigger
              aria-label={t('office.mobileNavigation.close')}
            />
            <Modal.Header>
              <Modal.Heading>
                {t('office.mobileNavigation.sections')}
              </Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <div className="mb-5 border-b border-default-200 pb-5">
                <p className="font-semibold">
                  {user.firstName} {user.lastName}
                </p>
                <div className="mt-2 flex items-center gap-3 text-sm text-muted">
                  <span>
                    ID {user.publicId} · {user.market}
                  </span>
                  <button
                    type="button"
                    aria-label={t('ui.copyId')}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(
                          user.publicId ?? '',
                        );
                        setCopied(true);
                      } catch {
                        setCopied(false);
                      }
                    }}
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </div>
              </div>
              <OfficeNavigationList
                items={navigation.mobileMore}
                pathname={pathname}
                onNavigate={() => setOpen(false)}
              />
              <div className="mt-4 border-t border-default-200 pt-3">
                <LanguageSwitcher variant="menu" />
              </div>
              <Button
                variant="ghost"
                className="mt-3 w-full justify-start text-danger"
                isPending={isLoggingOut}
                isDisabled={isLoggingOut}
                onPress={() => {
                  void onLogout();
                }}
              >
                <LogOut size={18} />
                {t(
                  isLoggingOut
                    ? 'office.mobileNavigation.loggingOut'
                    : 'office.mobileNavigation.logout',
                )}
              </Button>
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </>
  );
}
