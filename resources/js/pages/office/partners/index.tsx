import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import type { ReactNode } from 'react';

import { Head } from '@inertiajs/react';

import { PageHeader } from '@/features/office/components/page-header';
import { OfficeShell } from '@/features/office/components/office-shell';

import { PersonalPartnersTable } from '@/features/personal-partners/components/personal-partners-table';

export default function PartnersPage() {
  useTranslation();
  return (
    <>
      <Head title={i18n.t('ui.personalPartners')} />

      <section className="mx-auto w-full max-w-6xl">
        <PageHeader
          title={i18n.t('office.partners.title')}
          description={i18n.t('office.partners.description')}
        />
        <PersonalPartnersTable />
      </section>
    </>
  );
}

PartnersPage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
