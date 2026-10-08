import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { Plus, Send, WalletCards } from 'lucide-react';

import { formatMoney, moneyToMinorUnits } from '../money';

type Props = {
  balance: string;

  onTopUp: () => void;

  onSend: () => void;
};

export function BalanceCard({ balance, onTopUp, onSend }: Props) {
  useTranslation();
  const canSend = moneyToMinorUnits(balance) > 0n;

  return (
    <section className="relative overflow-hidden rounded-xl bg-brand-purple border-t-4 border-brand-gold p-6 text-white shadow-sm sm:p-7 lg:min-h-[260px] lg:p-8">
      <div className="relative flex h-full flex-col">
        <div className="flex items-center gap-2 text-sm font-medium text-white/70">
          <WalletCards className="size-4" />

          <span>{i18n.t('ui.yourBalance')}</span>
        </div>

        <div className="mt-4">
          <div className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            {formatMoney(balance)}
          </div>

          <div className="mt-1 text-sm text-white/55">{i18n.t('ui.units')}</div>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 lg:mt-auto lg:max-w-md">
          <button
            type="button"
            onClick={onTopUp}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-brand-action shadow-sm transition hover:bg-white/90"
          >
            <Plus className="size-4" />
            {i18n.t('ui.topUp')}
          </button>

          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="size-4" />
            {i18n.t('ui.send')}
          </button>
        </div>
      </div>
    </section>
  );
}
