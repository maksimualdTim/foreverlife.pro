import { Head } from '@inertiajs/react';

import UsersTable from '@/features/admin/users/components/users-table';

import type {
  AdminUser,
  Pagination,
  UsersFilters,
} from '@/features/admin/users/types';
import { ReactNode } from 'react';
import { OfficeShell } from '@/features/office/components/office-shell';

type Props = {
  users: Pagination<AdminUser>;
  filters: UsersFilters;
};

export default function UsersIndex({ users, filters }: Props) {
  return (
    <>
      <Head title="Пользователи" />

      <UsersTable users={users} filters={filters} />
    </>
  );
}
UsersIndex.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
