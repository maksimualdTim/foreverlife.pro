import type { ImpersonationState } from '@/features/admin/users/types';

import { Button, Tooltip } from '@heroui/react';
import { router, usePage } from '@inertiajs/react';
import { LogOut, ScanFace } from 'lucide-react';

type SharedProps = {
  impersonation: ImpersonationState;
};

export default function ImpersonationBanner() {
  const { impersonation } = usePage<SharedProps>().props;

  if (!impersonation.active || !impersonation.user) {
    return null;
  }

  const user = impersonation.user;

  const leave = () => {
    router.post('/impersonation/leave');
  };

  return (
    <div
      className="
        sticky
        top-0
        z-50
        border-warning-300
        bg-warning-50
        px-3
        py-1.5
        lg:px-4
        lg:py-2
      "
    >
      <div
        className="
          mx-auto
          flex
          max-w-screen-2xl
          items-center
          justify-between
          gap-2
          lg:gap-4
        "
      >
        <div className="flex min-w-0 items-center gap-2">
          <ScanFace
            size={18}
            className="
              shrink-0
              text-warning-700
              lg:h-5
              lg:w-5
            "
          />

          {/* < 1024 */}
          <div
            className="
              flex
              min-w-0
              items-center
              gap-1
              text-xs
              text-warning-900
              lg:hidden
            "
          >
            <span className="truncate font-semibold">
              {user.firstName} {user.lastName}
            </span>

            <span className="shrink-0 text-warning-700">({user.publicId})</span>
          </div>

          {/* >= 1024 */}
          <div
            className="
              hidden
              truncate
              text-sm
              text-warning-900
              lg:block
            "
          >
            Вы вошли как{' '}
            <span className="font-semibold">
              {user.firstName} {user.lastName} ({user.publicId})
            </span>
          </div>
        </div>

        {/* < 1024 */}
        <div className="shrink-0 lg:hidden">
          <Tooltip>
            <Tooltip.Trigger>
              <Button
                isIconOnly
                size="sm"
                variant="outline"
                className="
                  h-8
                  w-8
                  min-w-8
                  border-warning-400
                  text-warning-900
                "
                aria-label="Вернуться в админку"
                onPress={leave}
              >
                <LogOut size={16} />
              </Button>
            </Tooltip.Trigger>

            <Tooltip.Content>Вернуться в админку</Tooltip.Content>
          </Tooltip>
        </div>

        {/* >= 1024 */}
        <Button
          size="sm"
          variant="outline"
          className="
            hidden
            shrink-0
            border-warning-400
            text-warning-900
            lg:flex
          "
          onPress={leave}
        >
          <LogOut size={16} />
          Вернуться в админку
        </Button>
      </div>
    </div>
  );
}
