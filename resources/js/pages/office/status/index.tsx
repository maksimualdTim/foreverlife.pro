import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import type { ReactNode } from 'react';

import { Head } from '@inertiajs/react';

import { OfficeShell } from '@/features/office/components/office-shell';

import { StatusDashboard } from '@/features/status/components/status-dashboard';

import type { StatusOverview } from '@/features/status/types';

type Props = {
  status: StatusOverview;
};

export default function StatusPage({ status }: Props) {
  useTranslation();
  return (
    <>
      <Head title={i18n.t('ui.status')} />

      <StatusDashboard status={status} />
    </>
  );
}

StatusPage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
