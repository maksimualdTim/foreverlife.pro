import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { officeMonthLabel } from '@/i18n/date';
import { ArrowDownLeft, ArrowUpRight } from 'lucide-react';

import { formatMoney } from '../money';

type Props = {
  income: string;
  expense: string;
};

export function MonthlySummary({ income, expense }: Props) {
  useTranslation();
  return (
    <section className="rounded-xl border border-default-200 bg-content1 p-5 sm:p-6 lg:p-7">
      <div className="flex items-center justify-between gap-4">
        <div>
          <div className="text-sm text-default-500">
            {i18n.t('ui.operations')}
          </div>

          <h2 className="mt-1 text-lg font-semibold text-foreground">
            {i18n.t('ui.thisMonth')}
          </h2>
        </div>

        <div className="rounded-full bg-default-100 px-3 py-1.5 text-xs font-medium text-default-600">
          {officeMonthLabel(new Date())}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-1 xl:grid-cols-2">
        <div className="rounded-2xl bg-rose-50 p-4 dark:bg-rose-500/10">
          <div className="flex size-9 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
            <ArrowUpRight className="size-4" />
          </div>

          <div className="mt-4 text-xs text-default-500">
            {i18n.t('ui.expense')}
          </div>

          <div className="mt-1 text-lg font-semibold text-rose-600 dark:text-rose-400">
            −{formatMoney(expense)}
          </div>
        </div>

        <div className="rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
          <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
            <ArrowDownLeft className="size-4" />
          </div>

          <div className="mt-4 text-xs text-default-500">
            {i18n.t('ui.income')}
          </div>

          <div className="mt-1 text-lg font-semibold text-emerald-700 dark:text-emerald-400">
            +{formatMoney(income)}
          </div>
        </div>
      </div>
    </section>
  );
}
