import { type ReactNode, useCallback, useState } from 'react';

import { router, usePage } from '@inertiajs/react';

import { OfficeMobileNavigation } from './office-mobile-navigation';

import type { SharedPageProps } from '../types';
import { OfficeSidebar } from './office-sidebar';
import { OfficeTopbar } from './office-topbar';

type OfficeShellProps = {
  children: ReactNode;
};

export function OfficeShell({ children }: OfficeShellProps) {
  const { auth } = usePage<SharedPageProps>().props;

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = useCallback(() => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);

    router.delete('/logout', {
      preserveScroll: true,

      onError: () => {
        setIsLoggingOut(false);
      },

      onFinish: () => {
        setIsLoggingOut(false);
      },
    });
  }, [isLoggingOut]);

  /*
   * /office is protected by auth middleware,
   * therefore this should normally never happen.
   */
  if (!auth.user) {
    return null;
  }

  const role = auth.user.role;

  return (
    <div
      className="
        min-h-screen
        bg-default-50
      "
    >
      <OfficeSidebar role={role} />

      <div
        className="
          min-h-screen
          lg:pl-[296px]
        "
      >
        <OfficeTopbar
          user={auth.user}
          isLoggingOut={isLoggingOut}
          onLogout={handleLogout}
        />

        <main
          className="
            px-4
            py-6

            pb-[calc(96px+env(safe-area-inset-bottom))]

            sm:px-6

            lg:px-7
            lg:pb-7
          "
        >
          {children}
        </main>
      </div>

      <OfficeMobileNavigation
        role={role}
        user={auth.user}
        isLoggingOut={isLoggingOut}
        onLogout={handleLogout}
      />
    </div>
  );
}
