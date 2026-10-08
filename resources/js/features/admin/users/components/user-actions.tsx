import { Button, toast, Tooltip } from '@heroui/react';

import { router } from '@inertiajs/react';

import { LogIn, Lock, LockOpen, Pencil } from 'lucide-react';

import type { AdminUser } from '../types';

type Props = {
  user: AdminUser;

  onEdit: (user: AdminUser) => void;

  onBan: (user: AdminUser) => void;
};

export default function UserActions({ user, onEdit, onBan }: Props) {
  const impersonate = () => {
    router.post(
      `/office/admin/users/${user.id}/impersonate`,
      {},
      {
        onError: () => {
          toast.danger('Не удалось войти в аккаунт пользователя');
        },
      },
    );
  };

  return (
    <div className="flex items-center gap-1">
      <Tooltip delay={300}>
        <Tooltip.Trigger>
          <Button
            isIconOnly
            size="sm"
            variant="tertiary"
            aria-label="Редактировать"
            onPress={() => onEdit(user)}
          >
            <Pencil size={18} />
          </Button>
        </Tooltip.Trigger>

        <Tooltip.Content>Редактировать</Tooltip.Content>
      </Tooltip>

      <Tooltip delay={300}>
        <Tooltip.Trigger>
          <Button
            isIconOnly
            size="sm"
            variant={user.isBanned ? 'secondary' : 'danger-soft'}
            aria-label={user.isBanned ? 'Разблокировать' : 'Заблокировать'}
            onPress={() => onBan(user)}
          >
            {user.isBanned ? <LockOpen size={18} /> : <Lock size={18} />}
          </Button>
        </Tooltip.Trigger>

        <Tooltip.Content>
          {user.isBanned ? 'Разблокировать' : 'Заблокировать'}
        </Tooltip.Content>
      </Tooltip>

      <Tooltip delay={300}>
        <Tooltip.Trigger>
          <Button
            isIconOnly
            size="sm"
            variant="secondary"
            aria-label={
              user.isBanned
                ? 'Проверить заблокированный аккаунт'
                : 'Войти как пользователь'
            }
            onPress={impersonate}
          >
            <LogIn size={18} />
          </Button>
        </Tooltip.Trigger>

        <Tooltip.Content>
          {user.isBanned
            ? 'Проверить заблокированный аккаунт'
            : 'Войти как пользователь'}
        </Tooltip.Content>
      </Tooltip>
    </div>
  );
}
