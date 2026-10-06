import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { Head } from '@inertiajs/react';

import AuthLayout from '@/layouts/auth-layout';
import SelectBranch, { Props } from '@/features/auth/components/select-branch';

export default function SelectBranchPage({ accounts }: Props) {
  useTranslation();
  return (
    <>
      <Head title={i18n.t('ui.branchTitle')} />

      <AuthLayout>
        <SelectBranch accounts={accounts} />
      </AuthLayout>
    </>
  );
}
