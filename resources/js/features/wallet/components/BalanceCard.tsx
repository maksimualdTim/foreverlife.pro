import { useTranslation } from 'react-i18next';
import { Plus, Send, WalletCards } from 'lucide-react';
import { formatMoney, moneyToMinorUnits } from '../money';

type Props = {
  balance: string;
  giftBalance: string;
  onTopUp: () => void;
  onSend: () => void;
};

export function BalanceCard({ balance, giftBalance, onTopUp, onSend }: Props) {
  const { t } = useTranslation();
  const canSend = moneyToMinorUnits(balance) > 0n;
  return (
    <section className="relative overflow-hidden rounded-xl border-t-4 border-brand-gold bg-brand-purple p-6 text-white shadow-sm sm:p-7 lg:min-h-[260px] lg:p-8">
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 text-sm font-medium text-white/70">
          <WalletCards className="size-4" />
          <span>{t('ui.yourBalance')}</span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:gap-5">
          {(
            [
              ['regular_balance', balance],
              ['gift_balance', giftBalance],
            ] as const
          ).map(([wallet, value], index) => (
            <div
              key={wallet}
              className={index ? 'border-l border-white/15 pl-4 sm:pl-6' : ''}
            >
              <h2 className="min-h-10 text-[13px] leading-5 text-white/70 sm:text-sm">
                {t(`commerce.${wallet}`)}
              </h2>
              <p className="mt-2 break-words text-2xl font-semibold tracking-tight sm:text-4xl">
                {formatMoney(value)}{' '}
                <span className="mt-1 text-xs font-normal text-white/60 sm:text-sm">
                  {t('commerce.units')}
                </span>
              </p>
            </div>
          ))}
        </div>
        <p className="mb-6 mt-4 max-w-lg text-xs leading-5 text-white/60">
          {t('commerce.giftRule')}
        </p>
        <div className="mt-auto grid grid-cols-2 gap-3 lg:max-w-md">
          <button
            type="button"
            onClick={onTopUp}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-white px-4 text-sm font-semibold text-brand-action shadow-sm transition hover:bg-white/90"
          >
            <Plus className="size-4" />
            {t('ui.topUp')}
          </button>
          <button
            type="button"
            onClick={onSend}
            disabled={!canSend}
            className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 text-sm font-semibold text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="size-4" />
            {t('ui.send')}
          </button>
        </div>
      </div>
    </section>
  );
}
