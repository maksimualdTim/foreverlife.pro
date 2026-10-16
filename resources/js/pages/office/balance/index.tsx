import { PageHeader } from '@/features/office/components/page-header';
import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { Head } from '@inertiajs/react';
import { ReactNode, useState } from 'react';

import { BalanceCard } from '@/features/wallet/components/BalanceCard';
import { MonthlySummary } from '@/features/wallet/components/MonthlySummary';
import { TransactionFeed } from '@/features/wallet/components/TransactionFeed';
import { PaymeTopUpModal } from '@/features/wallet/components/PaymeTopUpModal';
import { TransferModal } from '@/features/wallet/components/TransferModal';

import type { BalancePageProps } from '@/features/wallet/types';
import { OfficeShell } from '@/features/office/components/office-shell';

export default function BalancePage({
  wallet,
  summary,
  transactions,
}: BalancePageProps) {
  useTranslation();
  const [transferOpen, setTransferOpen] = useState(false);
  const [topUpOpen, setTopUpOpen] = useState(false);

  return (
    <>
      <Head title={i18n.t('ui.balance')} />

      <section className="w-full">
        <PageHeader
          title={i18n.t('ui.balance')}
          description={i18n.t('ui.balanceDescription')}
        />

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.75fr)] lg:gap-5">
          <BalanceCard
            balance={wallet.balance}
            giftBalance={wallet.gift_balance}
            onTopUp={() => setTopUpOpen(true)}
            onSend={() => setTransferOpen(true)}
          />

          <MonthlySummary income={summary.income} expense={summary.expense} />
        </div>

        <div className="mt-8 lg:mt-10">
          <TransactionFeed initialPage={transactions} />
        </div>
      </section>

      <TransferModal
        isOpen={transferOpen}
        onOpenChange={setTransferOpen}
        balance={wallet.balance}
      />

      <PaymeTopUpModal isOpen={topUpOpen} onOpenChange={setTopUpOpen} />
    </>
  );
}
BalancePage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
