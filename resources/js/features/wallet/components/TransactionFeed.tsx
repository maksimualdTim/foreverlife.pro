import {
    Building2,
    Gift,
    LoaderCircle,
    UserRound,
} from 'lucide-react';
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

import {
    formatMinorUnits,
    signedTransactionAmount,
} from '../money';
import type {
    LedgerTransaction,
    TransactionCursorPage,
} from '../types';

type Props = {
    initialPage: TransactionCursorPage;
};

type TransactionGroup = {
    key: string;
    label: string;
    total: bigint;
    items: LedgerTransaction[];
};

export function TransactionFeed({
    initialPage,
}: Props) {
    const [items, setItems] =
        useState<LedgerTransaction[]>(
            initialPage.data,
        );

    const [nextCursor, setNextCursor] =
        useState<string | null>(
            initialPage.meta.next_cursor,
        );

    const [hasMore, setHasMore] =
        useState(
            initialPage.meta.has_more,
        );

    const [loading, setLoading] =
        useState(false);

    const [loadError, setLoadError] =
        useState(false);

    const sentinelRef =
        useRef<HTMLDivElement | null>(
            null,
        );

    const loadMore = useCallback(
        async () => {
            if (
                loading
                || !hasMore
                || !nextCursor
            ) {
                return;
            }

            setLoading(true);
            setLoadError(false);

            try {
                const params =
                    new URLSearchParams({
                        limit: '30',
                        cursor: nextCursor,
                    });

                const response =
                    await fetch(
                        `/api/v1/ledger/transactions?${params.toString()}`,
                        {
                            credentials:
                                'same-origin',

                            headers: {
                                Accept:
                                    'application/json',
                            },
                        },
                    );

                if (!response.ok) {
                    throw new Error(
                        `HTTP ${response.status}`,
                    );
                }

                const page = (await response.json()) as TransactionCursorPage;

                setItems((current) => {
                    /*
                     * На всякий случай защищаем UI
                     * от повторяющихся элементов.
                     */
                    const known =
                        new Set(
                            current.map(
                                (item) =>
                                    item.id,
                            ),
                        );

                    const fresh =
                        page.data.filter(
                            (item) =>
                                !known.has(
                                    item.id,
                                ),
                        );

                    return [
                        ...current,
                        ...fresh,
                    ];
                });

                setNextCursor(
                    page.meta.next_cursor,
                );

                setHasMore(
                    page.meta.has_more,
                );
            } catch {
                setLoadError(true);
            } finally {
                setLoading(false);
            }
        },
        [
            hasMore,
            loading,
            nextCursor,
        ],
    );

    useEffect(() => {
        const node =
            sentinelRef.current;

        if (
            !node
            || !hasMore
        ) {
            return;
        }

        const observer =
            new IntersectionObserver(
                (entries) => {
                    if (
                        entries[0]
                            ?.isIntersecting
                    ) {
                        void loadMore();
                    }
                },
                {
                    rootMargin:
                        '300px 0px',
                },
            );

        observer.observe(node);

        return () => {
            observer.disconnect();
        };
    }, [
        hasMore,
        loadMore,
    ]);

    const groups =
        useMemo(
            () =>
                groupTransactions(
                    items,
                ),
            [items],
        );

    return (
        <section>
            <div
                className="
                    mb-4 flex
                    items-end
                    justify-between gap-4
                    px-1
                "
            >
                <div>
                    <div
                        className="
                            text-sm
                            text-default-500
                        "
                    >
                        История
                    </div>

                    <h2
                        className="
                            mt-1 text-xl
                            font-semibold
                            tracking-tight
                            text-foreground
                        "
                    >
                        Операции
                    </h2>
                </div>
            </div>

            {groups.length === 0 ? (
                <EmptyTransactions />
            ) : (
                <div
                    className="
                        overflow-hidden
                        rounded-[28px]
                        border
                        border-default-200
                        bg-content1
                    "
                >
                    {groups.map(
                        (
                            group,
                            groupIndex,
                        ) => (
                            <div
                                key={
                                    group.key
                                }
                                className={
                                    groupIndex
                                    > 0
                                        ? 'border-t border-default-200'
                                        : ''
                                }
                            >
                                <DayHeader
                                    group={
                                        group
                                    }
                                />

                                <div>
                                    {group.items.map(
                                        (
                                            transaction,
                                            index,
                                        ) => (
                                            <TransactionRow
                                                key={
                                                    transaction.id
                                                }
                                                transaction={
                                                    transaction
                                                }
                                                bordered={
                                                    index
                                                    > 0
                                                }
                                            />
                                        ),
                                    )}
                                </div>
                            </div>
                        ),
                    )}
                </div>
            )}

            <div
                ref={sentinelRef}
                className="
                    flex min-h-20
                    items-center
                    justify-center
                "
            >
                {loading && (
                    <LoaderCircle
                        className="
                            size-5
                            animate-spin
                            text-brand-action
                        "
                    />
                )}

                {loadError && (
                    <button
                        type="button"
                        onClick={() =>
                            void loadMore()
                        }
                        className="
                            rounded-xl
                            bg-default-100
                            px-4 py-2
                            text-sm font-medium
                            text-foreground
                        "
                    >
                        Повторить загрузку
                    </button>
                )}

                {!hasMore
                    && items.length > 0
                    && (
                        <span
                            className="
                                text-xs
                                text-default-400
                            "
                        >
                            Больше операций нет
                        </span>
                    )}
            </div>
        </section>
    );
}

function DayHeader({
    group,
}: {
    group: TransactionGroup;
}) {
    const positive =
        group.total > 0n;

    const negative =
        group.total < 0n;

    return (
        <div
            className="
                flex items-center
                justify-between gap-4
                bg-default-50/80
                px-4 py-3.5
                sm:px-5
            "
        >
            <div
                className="
                    text-sm font-semibold
                    text-foreground
                    sm:text-base
                "
            >
                {group.label}
            </div>

            <div
                className={[
                    'text-sm font-semibold tabular-nums',

                    positive
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : '',

                    negative
                        ? 'text-rose-600 dark:text-rose-400'
                        : '',

                    !positive
                    && !negative
                        ? 'text-default-500'
                        : '',
                ].join(' ')}
            >
                {formatMinorUnits(
                    group.total,
                    {
                        sign: true,
                    },
                )}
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
    const isCredit =
        transaction.direction
        === 'credit';

    const title =
        transactionTitle(
            transaction,
        );

    const subtitle =
        transactionSubtitle(
            transaction,
        );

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
            <TransactionIcon
                transaction={
                    transaction
                }
            />

            <div
                className="
                    min-w-0
                    self-center
                "
            >
                <div
                    className="
                        truncate
                        text-sm
                        font-semibold
                        text-foreground
                        sm:text-[15px]
                    "
                >
                    {title}
                </div>

                {subtitle && (
                    <div
                        className="
                            mt-1 line-clamp-2
                            text-xs
                            leading-5
                            text-default-500
                            sm:text-sm
                        "
                    >
                        {subtitle}
                    </div>
                )}
            </div>

            <div
                className="
                    self-center
                    text-right
                "
            >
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
                    {isCredit
                        ? '+'
                        : '−'}

                    {formatMinorUnits(
                        signedTransactionAmount(
                            transaction.amount,
                            'credit',
                        ),
                    )}
                </div>

                <div
                    className="
                        mt-1 text-[11px]
                        text-default-400
                        sm:text-xs
                    "
                >
                    {formatTime(
                        transaction.occurred_at,
                    )}
                </div>
            </div>
        </article>
    );
}

function TransactionIcon({
    transaction,
}: {
    transaction: LedgerTransaction;
}) {
    if (
        transaction.counterparty.type
        === 'user'
    ) {
        return (
            <div
                className="
                    flex size-11
                    items-center
                    justify-center
                    rounded-full
                    bg-brand-action/10
                    text-brand-action
                    sm:size-12
                "
            >
                <UserRound
                    className="size-5"
                />
            </div>
        );
    }

    if (
        transaction.type === 'bonus'
        || transaction.type
        === 'cashback'
    ) {
        return (
            <div
                className="
                    flex size-11
                    items-center
                    justify-center
                    rounded-full
                    bg-brand-gold/20
                    text-brand-purple
                    sm:size-12
                "
            >
                <Gift
                    className="size-5"
                />
            </div>
        );
    }

    return (
        <div
            className="
                flex size-11
                items-center
                justify-center
                rounded-full
                bg-brand-purple/10
                text-brand-purple
                sm:size-12
            "
        >
            <Building2
                className="size-5"
            />
        </div>
    );
}

function transactionTitle(
    transaction: LedgerTransaction,
): string {
    if (
        transaction.type === 'bonus'
    ) {
        return 'Бонус';
    }

    if (
        transaction.type === 'cashback'
    ) {
        return 'Cashback';
    }

    if (
        transaction.counterparty.type
        === 'system'
    ) {
        return 'Система';
    }

    if (
        transaction.counterparty.name
    ) {
        return transaction
            .counterparty
            .name;
    }

    return transaction.direction
        === 'credit'
        ? 'Поступление'
        : 'Перевод';
}

function transactionSubtitle(
    transaction: LedgerTransaction,
): string | null {
    /*
     * Description имеет приоритет.
     */
    if (
        transaction.description
        ?.trim()
    ) {
        return transaction
            .description
            .trim();
    }

    if (
        transaction.counterparty.type
        === 'user'
    ) {
        return transaction.direction
            === 'credit'
            ? 'Перевод от партнёра'
            : 'Перевод партнёру';
    }

    if (
        transaction.type === 'bonus'
    ) {
        return 'Бонусное начисление';
    }

    if (
        transaction.type
        === 'cashback'
    ) {
        return 'Начисление Cashback';
    }

    if (
        transaction.counterparty.type
        === 'system'
    ) {
        return transaction.direction
            === 'credit'
            ? 'Системное начисление'
            : 'Системное списание';
    }

    return null;
}

function groupTransactions(
    transactions: LedgerTransaction[],
): TransactionGroup[] {
    const groups =
        new Map<
            string,
            TransactionGroup
        >();

    for (
        const transaction
        of transactions
    ) {
        const date =
            new Date(
                transaction.occurred_at,
            );

        const key =
            localDateKey(date);

        let group =
            groups.get(key);

        if (!group) {
            group = {
                key,
                label:
                    formatGroupDate(
                        date,
                    ),
                total: 0n,
                items: [],
            };

            groups.set(
                key,
                group,
            );
        }

        group.items.push(
            transaction,
        );

        group.total +=
            signedTransactionAmount(
                transaction.amount,
                transaction.direction,
            );
    }

    return Array.from(
        groups.values(),
    );
}

function localDateKey(
    date: Date,
): string {
    const year =
        date.getFullYear();

    const month =
        String(
            date.getMonth() + 1,
        ).padStart(2, '0');

    const day =
        String(
            date.getDate(),
        ).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

function formatGroupDate(
    date: Date,
): string {
    const now =
        new Date();

    const includeYear =
        date.getFullYear()
        !== now.getFullYear();

    const result =
        new Intl.DateTimeFormat(
            'ru-RU',
            {
                day: 'numeric',
                month: 'long',

                ...(includeYear
                    ? {
                        year: 'numeric',
                    }
                    : {}),
            },
        ).format(date);

    return (
        result.charAt(0).toUpperCase()
        + result.slice(1)
    );
}

function formatTime(
    iso: string,
): string {
    return new Intl.DateTimeFormat(
        'ru-RU',
        {
            hour: '2-digit',
            minute: '2-digit',
        },
    ).format(
        new Date(iso),
    );
}

function EmptyTransactions() {
    return (
        <div
            className="
                flex min-h-52
                flex-col items-center
                justify-center
                rounded-[28px]
                border border-default-200
                bg-content1
                px-6 text-center
            "
        >
            <div
                className="
                    flex size-12
                    items-center
                    justify-center
                    rounded-full
                    bg-default-100
                    text-default-500
                "
            >
                <Building2
                    className="size-5"
                />
            </div>

            <div
                className="
                    mt-4 font-semibold
                    text-foreground
                "
            >
                Операций пока нет
            </div>

            <div
                className="
                    mt-1 max-w-sm
                    text-sm
                    text-default-500
                "
            >
                Здесь появятся переводы,
                бонусы и другие движения
                по балансу.
            </div>
        </div>
    );
}