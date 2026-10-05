import type { ReactNode } from 'react';

import { Head } from '@inertiajs/react';

import { OfficeShell } from '@/features/office/components/office-shell';

import { StatusDashboard } from '@/features/status/components/status-dashboard';

import type { StatusOverview } from '@/features/status/types';

type Props = {
  status: StatusOverview;
};

export default function StatusPage({ status }: Props) {
  return (
    <>
      <Head title="Статус" />

      <StatusDashboard status={status} />
    </>
  );
}

StatusPage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
