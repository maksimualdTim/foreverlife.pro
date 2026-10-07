import { useEffect } from 'react';

import {
  Button,
  FieldError,
  Input,
  Label,
  Select,
  Modal,
  TextField,
  toast,
  ListBox,
} from '@heroui/react';

import { useForm } from '@inertiajs/react';

import type { AdminUser } from '../types';
import { UserRole } from '@/features/office/types';

type Props = {
  user: AdminUser | null;

  isOpen: boolean;

  onOpenChange: (open: boolean) => void;
};

type EditUserForm = {
  first_name: string;
  last_name: string;
  phone: string;
  role: UserRole;
};

export default function EditUserModal({ user, isOpen, onOpenChange }: Props) {
  const { data, setData, patch, processing, errors, clearErrors, reset } =
    useForm<EditUserForm>({
      first_name: '',
      last_name: '',
      phone: '',
      role: 'partner',
    });

  useEffect(() => {
    if (!user) {
      return;
    }

    clearErrors();

    setData({
      first_name: user.firstName,

      last_name: user.lastName,

      phone: user.phone,

      role: user.role,
    });
  }, [user]);

  if (!user) {
    return null;
  }

  const submit = () => {
    patch(`/office/admin/users/${user.id}`, {
      preserveScroll: true,

      onSuccess: () => {
        toast.success('Данные пользователя обновлены');

        onOpenChange(false);

        reset();
      },
    });
  };

  return (
    <Modal>
      <Modal.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
        <Modal.Container placement="top" size="md">
          <Modal.Dialog>
            <Modal.CloseTrigger />

            <Modal.Header>
              <Modal.Heading>Редактировать пользователя</Modal.Heading>
            </Modal.Header>

            <Modal.Body>
              <div className="mb-2 text-sm text-default-500">ID {user.id}</div>

              <div className="flex flex-col gap-4">
                <TextField
                  name="first_name"
                  isInvalid={Boolean(errors.first_name)}
                >
                  <Label>Имя</Label>

                  <Input
                    value={data.first_name}
                    onChange={(event) =>
                      setData('first_name', event.target.value)
                    }
                  />

                  <FieldError>{errors.first_name}</FieldError>
                </TextField>

                <TextField
                  name="last_name"
                  isInvalid={Boolean(errors.last_name)}
                >
                  <Label>Фамилия</Label>

                  <Input
                    value={data.last_name}
                    onChange={(event) =>
                      setData('last_name', event.target.value)
                    }
                  />

                  <FieldError>{errors.last_name}</FieldError>
                </TextField>

                <TextField name="phone" isInvalid={Boolean(errors.phone)}>
                  <Label>Телефон</Label>

                  <Input
                    placeholder="+998901234567"
                    value={data.phone}
                    onChange={(event) => setData('phone', event.target.value)}
                  />

                  <FieldError>{errors.phone}</FieldError>
                </TextField>
                <Select
                  value={data.role}
                  onChange={(value) => {
                    if (value === null) {
                      return;
                    }

                    setData('role', value as UserRole);
                  }}
                  className="w-full"
                >
                  <Label>Роль</Label>

                  <Select.Trigger>
                    <Select.Value />
                    <Select.Indicator />
                  </Select.Trigger>

                  <Select.Popover>
                    <ListBox>
                      <ListBox.Item id="partner" textValue="Партнёр">
                        Партнёр
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                      <ListBox.Item id="manager" textValue="Менеджер">
                        Менеджер
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                      <ListBox.Item id="accountant" textValue="Бухгалтер">
                        Бухгалтер
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                      <ListBox.Item id="storekeeper" textValue="Склад">
                        Склад
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                      <ListBox.Item id="admin" textValue="Администратор">
                        Администратор
                        <ListBox.ItemIndicator />
                      </ListBox.Item>
                    </ListBox>
                  </Select.Popover>
                </Select>
              </div>
            </Modal.Body>

            <Modal.Footer>
              <Button
                variant="tertiary"
                isDisabled={processing}
                onPress={() => onOpenChange(false)}
              >
                Отмена
              </Button>

              <Button variant="primary" isPending={processing} onPress={submit}>
                Сохранить
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
