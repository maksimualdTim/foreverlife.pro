import type { ReactNode } from 'react';

import { Head } from '@inertiajs/react';

import { OfficeShell } from '@/features/office/components/office-shell';

export default function OfficePage() {
  return (
    <>
      <Head title="Кабинет" />

      <div>
        <h1 className="text-2xl font-semibold">ForeverLife</h1>

        <p className="mt-2 text-default-500">Авторизация работает.</p>
      </div>
    </>
  );
}

OfficePage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
