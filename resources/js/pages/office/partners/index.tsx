import type { ReactNode } from 'react';

import { Head } from '@inertiajs/react';

import { OfficeShell } from '@/features/office/components/office-shell';

import { PersonalPartnersTable } from '@/features/personal-partners/components/personal-partners-table';

export default function PartnersPage() {
  return (
    <>
      <Head title="Личные партнёры" />

      <section
        className="
          mx-auto
          w-full
          max-w-6xl
        "
      >
        <PersonalPartnersTable />
      </section>
    </>
  );
}

PartnersPage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
