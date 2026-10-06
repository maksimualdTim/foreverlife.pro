import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import type { ReactNode } from 'react';

import { Head, usePage } from '@inertiajs/react';

import { OfficeShell } from '@/features/office/components/office-shell';

import { BinaryTree } from '@/features/tree/components/binary-tree';

import { TreeNotPlaced } from '@/features/tree/components/tree-not-placed';

import type { SharedPageProps } from '@/features/office/types';

type Props = {
  placed: boolean;
};

export default function TreePage({ placed }: Props) {
  useTranslation();
  const { auth } = usePage<SharedPageProps>().props;

  const publicId = auth.user?.publicId;

  return (
    <>
      <Head title={i18n.t('ui.structure')} />

      {!placed ? (
        <TreeNotPlaced />
      ) : publicId ? (
        <BinaryTree currentUserPublicId={publicId} />
      ) : null}
    </>
  );
}

TreePage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
