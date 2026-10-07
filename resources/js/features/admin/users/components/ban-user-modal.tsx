import { useState } from 'react';

import { Button, Modal, toast } from '@heroui/react';

import { router } from '@inertiajs/react';

import type { AdminUser } from '../types';

type Props = {
  user: AdminUser | null;

  isOpen: boolean;

  onOpenChange: (open: boolean) => void;
};

export default function BanUserModal({ user, isOpen, onOpenChange }: Props) {
  const [processing, setProcessing] = useState(false);

  if (!user) {
    return null;
  }

  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');

  const submit = () => {
    setProcessing(true);

    const options = {
      preserveScroll: true,

      onSuccess: () => {
        if (user.isBanned) {
          toast.success('Пользователь разблокирован');
        } else {
          toast.warning('Пользователь заблокирован');
        }

        onOpenChange(false);
      },

      onError: () => {
        toast.danger('Не удалось выполнить действие');
      },

      onFinish: () => {
        setProcessing(false);
      },
    };

    if (user.isBanned) {
      router.delete(`/office/admin/users/${user.id}/ban`, options);

      return;
    }

    router.post(`/office/admin/users/${user.id}/ban`, {}, options);
  };

  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Container placement="top" size="md">
          <Modal.Dialog>
            <Modal.CloseTrigger />

            <Modal.Header>
              <Modal.Heading>
                {user.isBanned
                  ? 'Разблокировать пользователя?'
                  : 'Заблокировать пользователя?'}
              </Modal.Heading>
            </Modal.Header>

            <Modal.Body>
              <div className="space-y-1">
                <div className="font-medium">{fullName}</div>

                <div className="text-sm text-default-500">ID {user.id}</div>
              </div>

              <p className="text-sm text-default-600">
                {user.isBanned
                  ? 'После разблокировки пользователь снова сможет войти в личный кабинет.'
                  : 'После блокировки пользователь потеряет доступ к личному кабинету.'}
              </p>
            </Modal.Body>

            <Modal.Footer>
              <Button
                variant="tertiary"
                isDisabled={processing}
                onPress={() => onOpenChange(false)}
              >
                Отмена
              </Button>

              <Button
                variant={user.isBanned ? 'primary' : 'danger'}
                isPending={processing}
                onPress={submit}
              >
                {user.isBanned ? 'Разблокировать' : 'Заблокировать'}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
