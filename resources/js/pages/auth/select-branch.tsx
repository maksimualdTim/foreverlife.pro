import { Head } from '@inertiajs/react';

import AuthLayout from '@/layouts/auth-layout';
import SelectBranch, { Props } from '@/features/auth/components/select-branch';

export default function SelectBranchPage({ accounts }: Props) {
  return (
    <>
      <Head title="Forever Life - счастье превыше всего!" />

      <AuthLayout>
        <SelectBranch accounts={accounts} />
      </AuthLayout>
    </>
  );
}
