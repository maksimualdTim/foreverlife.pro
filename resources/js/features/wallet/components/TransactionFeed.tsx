import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { formatOfficeDate, formatOfficeTime, officeDateKey } from '@/i18n/date';
import {
  BadgeDollarSign,
  Building2,
  Gift,
  LoaderCircle,
  UserRound,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { formatMinorUnits, signedTransactionAmount } from '../money';
import type { LedgerTransaction, TransactionCursorPage } from '../types';

type Props = {
  initialPage: TransactionCursorPage;
};

type TransactionGroup = {
  key: string;
  label: string;
  total: bigint;
  items: LedgerTransaction[];
};

export function TransactionFeed({ initialPage }: Props) {
  useTranslation();
  const [items, setItems] = useState<LedgerTransaction[]>(initialPage.data);

  const [nextCursor, setNextCursor] = useState<string | null>(
    initialPage.meta.next_cursor,
  );

  const [hasMore, setHasMore] = useState(initialPage.meta.has_more);

  const [loading, setLoading] = useState(false);

  const [loadError, setLoadError] = useState(false);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setItems(initialPage.data);

    setNextCursor(initialPage.meta.next_cursor);

    setHasMore(initialPage.meta.has_more);
  }, [initialPage]);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore || !nextCursor) {
      return;
    }

    setLoading(true);
    setLoadError(false);

    try {
      const params = new URLSearchParams({
        limit: '30',
        cursor: nextCursor,
      });

      const response = await fetch(
        `/api/v1/ledger/transactions?${params.toString()}`,
        {
          credentials: 'same-origin',

          headers: {
            Accept: 'application/json',
          },
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const page = (await response.json()) as TransactionCursorPage;

      setItems((current) => {
        /*
         * На всякий случай защищаем UI
         * от повторяющихся элементов.
         */
        const known = new Set(current.map((item) => item.id));

        const fresh = page.data.filter((item) => !known.has(item.id));

        return [...current, ...fresh];
      });

      setNextCursor(page.meta.next_cursor);

      setHasMore(page.meta.has_more);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [hasMore, loading, nextCursor]);

  useEffect(() => {
    const node = sentinelRef.current;

    if (!node || !hasMore) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void loadMore();
        }
      },
      {
        rootMargin: '300px 0px',
      },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [hasMore, loadMore]);

  const groups = useMemo(
    () => groupTransactions(items),
    [items, i18n.language],
  );

  return (
    <section>
      <div className="mb-4 flex items-end justify-between gap-4 px-1">
        <div>
          <div className="text-sm text-default-500">{i18n.t('ui.history')}</div>

          <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
            {i18n.t('ui.operations')}
          </h2>
        </div>
      </div>

      {groups.length === 0 ? (
        <EmptyTransactions />
      ) : (
        <div className="overflow-hidden rounded-xl border border-default-200 bg-content1">
          {groups.map((group, groupIndex) => (
            <div
              key={group.key}
              className={groupIndex > 0 ? 'border-t border-default-200' : ''}
            >
              <DayHeader group={group} />

              <div>
                {group.items.map((transaction, index) => (
                  <TransactionRow
                    key={transaction.id}
                    transaction={transaction}
                    bordered={index > 0}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <div
        ref={sentinelRef}
        className="flex min-h-20 items-center justify-center"
      >
        {loading && (
          <LoaderCircle className="size-5 animate-spin text-brand-action" />
        )}

        {loadError && (
          <button
            type="button"
            onClick={() => void loadMore()}
            className="rounded-xl bg-default-100 px-4 py-2 text-sm font-medium text-foreground"
          >
            {i18n.t('ui.retryLoading')}
          </button>
        )}

        {!hasMore && items.length > 0 && (
          <span className="text-xs text-default-400">
            {i18n.t('ui.endOfHistory')}
          </span>
        )}
      </div>
    </section>
  );
}

function DayHeader({ group }: { group: TransactionGroup }) {
  useTranslation();
  const positive = group.total > 0n;

  const negative = group.total < 0n;

  return (
    <div className="flex items-center justify-between gap-4 bg-default-50/80 px-4 py-3.5 sm:px-5">
      <div className="text-sm font-semibold text-foreground sm:text-base">
        {group.label}
      </div>

      <div
        className={[
          'text-sm font-semibold tabular-nums',

          positive ? 'text-emerald-600 dark:text-emerald-400' : '',

          negative ? 'text-rose-600 dark:text-rose-400' : '',

          !positive && !negative ? 'text-default-500' : '',
        ].join(' ')}
      >
        {formatMinorUnits(group.total, {
          sign: true,
        })}
      </div>
    </div>
  );
}

function TransactionRow({
  transaction,
  bordered,
}: {
  transaction: LedgerTransaction;
  bordered: boolean;
}) {
  useTranslation();
  const isCredit = transaction.direction === 'credit';

  const title = transactionTitle(transaction);

  const subtitle = transactionSubtitle(transaction);

  return (
    <article
      className={[
        `
                    relative
                    grid grid-cols-[44px_1fr_auto]
                    gap-3
                    px-4 py-4
                    sm:grid-cols-[48px_1fr_auto]
                    sm:gap-4
                    sm:px-5
                    lg:py-5
                `,

        bordered
          ? `
                        before:absolute
                        before:left-[71px]
                        before:right-0
                        before:top-0
                        before:border-t
                        before:border-default-100
                        sm:before:left-[84px]
                    `
          : '',
      ].join(' ')}
    >
      <TransactionIcon transaction={transaction} />

      <div className="min-w-0 self-center">
        <div className="truncate text-sm font-semibold text-foreground sm:text-[15px]">
          {title}
        </div>

        {subtitle && (
          <div className="mt-1 line-clamp-2 text-xs leading-5 text-default-500 sm:text-sm">
            {subtitle}
          </div>
        )}
      </div>

      <div className="self-center text-right">
        <div
          className={[
            `
                            whitespace-nowrap
                            text-sm
                            font-semibold
                            tabular-nums
                            sm:text-[15px]
                        `,

            isCredit
              ? `
                                text-emerald-600
                                dark:text-emerald-400
                            `
              : `
                                text-rose-600
                                dark:text-rose-400
                            `,
          ].join(' ')}
        >
          {isCredit ? '+' : '−'}
          {formatMinorUnits(
            signedTransactionAmount(transaction.amount, 'credit'),
          )}{' '}
          {i18n.t('commerce.units')}
        </div>

        <div className="mt-1 text-[11px] text-default-400 sm:text-xs">
          {formatTime(transaction.occurred_at)}
        </div>
      </div>
    </article>
  );
}

function TransactionIcon({ transaction }: { transaction: LedgerTransaction }) {
  useTranslation();

  if (transaction.type === 'balance_top_up') {
    return (
      <div className="flex size-11 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 sm:size-12">
        <BadgeDollarSign className="size-5" />
      </div>
    );
  }

  if (transaction.counterparty.type === 'user') {
    return (
      <div className="flex size-11 items-center justify-center rounded-full bg-brand-action/10 text-brand-action sm:size-12">
        <UserRound className="size-5" />
      </div>
    );
  }

  if (
    transaction.type === 'bonus' ||
    transaction.type === 'cashback' ||
    transaction.type.endsWith('_bonus')
  ) {
    return (
      <div className="flex size-11 items-center justify-center rounded-full bg-brand-gold/20 text-brand-purple sm:size-12">
        <Gift className="size-5" />
      </div>
    );
  }

  return (
    <div className="flex size-11 items-center justify-center rounded-full bg-brand-purple/10 text-brand-purple sm:size-12">
      <Building2 className="size-5" />
    </div>
  );
}

function transactionTitle(transaction: LedgerTransaction): string {
  if (transaction.type === 'order_payment') return i18n.t('commerce.order');
  if (transaction.type === 'cashback_bonus') return i18n.t('commerce.cashback');
  if (transaction.type === 'invite_bonus') return i18n.t('commerce.invite');
  if (transaction.type === 'binary_bonus') return i18n.t('commerce.binary');
  if (transaction.type === 'legacy_import')
    return i18n.t('commerce.legacyImport');
  if (transaction.type === 'balance_top_up') {
    return i18n.t('ui.topUpHistory');
  }

  if (
    transaction.type === 'adjustment' &&
    transaction.subtype === 'payme_refund'
  ) {
    return i18n.t('ui.topUpReversed');
  }

  if (transaction.type === 'bonus') {
    return i18n.t('ui.bonus');
  }

  if (transaction.type === 'cashback') {
    return 'Cashback';
  }

  if (transaction.counterparty.type === 'system') {
    return i18n.t('ui.system');
  }

  if (transaction.counterparty.name) {
    return transaction.counterparty.name;
  }

  return transaction.direction === 'credit'
    ? i18n.t('ui.credit')
    : i18n.t('ui.transfer');
}

function transactionSubtitle(transaction: LedgerTransaction): string | null {
  if (transaction.wallet) return i18n.t(`commerce.${transaction.wallet}`);
  /*
   * Description имеет приоритет.
   */
  if (transaction.description?.trim()) {
    return transaction.description.trim();
  }

  if (transaction.counterparty.type === 'user') {
    return transaction.direction === 'credit'
      ? i18n.t('ui.transferFromPartner')
      : i18n.t('ui.transferToPartner');
  }

  if (transaction.type === 'bonus') {
    return i18n.t('ui.bonusCredit');
  }

  if (transaction.type === 'cashback') {
    return i18n.t('ui.cashbackCredit');
  }

  if (transaction.counterparty.type === 'system') {
    return transaction.direction === 'credit'
      ? i18n.t('ui.systemCredit')
      : i18n.t('ui.systemDebit');
  }

  return null;
}

function groupTransactions(
  transactions: LedgerTransaction[],
): TransactionGroup[] {
  const groups = new Map<string, TransactionGroup>();

  for (const transaction of transactions) {
    const date = new Date(transaction.occurred_at);

    const key =
      localDateKey(date) + ':' + (transaction.wallet ?? 'regular_balance');

    let group = groups.get(key);

    if (!group) {
      group = {
        key,
        label:
          formatGroupDate(date) +
          ' · ' +
          i18n.t(`commerce.${transaction.wallet ?? 'regular_balance'}`),
        total: 0n,
        items: [],
      };

      groups.set(key, group);
    }

    group.items.push(transaction);

    group.total += signedTransactionAmount(
      transaction.amount,
      transaction.direction,
    );
  }

  return Array.from(groups.values());
}

function localDateKey(date: Date): string {
  return officeDateKey(date);
}

function formatGroupDate(date: Date): string {
  const includeYear =
    localDateKey(date).slice(0, 4) !== localDateKey(new Date()).slice(0, 4);
  return formatOfficeDate(date, includeYear);
}

function formatTime(iso: string): string {
  return formatOfficeTime(new Date(iso));
}

function EmptyTransactions() {
  useTranslation();
  return (
    <div className="flex min-h-52 flex-col items-center justify-center rounded-xl border border-default-200 bg-content1 px-6 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-default-100 text-default-500">
        <Building2 className="size-5" />
      </div>

      <div className="mt-4 font-semibold text-foreground">
        {i18n.t('ui.noOperations')}
      </div>

      <div className="mt-1 max-w-sm text-sm text-default-500">
        {i18n.t('ui.noOperationsDescription')}
      </div>
    </div>
  );
}
