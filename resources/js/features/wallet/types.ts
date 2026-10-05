export type TransactionDirection = 'credit' | 'debit';

export type TransactionCounterpartyType =
    | 'user'
    | 'system'
    | 'external';

export type TransactionCounterparty = {
    type: TransactionCounterpartyType;
    public_id: string | null;
    name: string | null;
};

export type LedgerTransaction = {
    id: string;

    type:
        | 'transfer'
        | 'system_transfer'
        | 'bonus'
        | 'cashback'
        | 'withdrawal'
        | 'purchase'
        | 'adjustment';

    subtype: string | null;

    direction: TransactionDirection;

    /**
     * Всегда абсолютное значение.
     *
     * Например:
     * 300.00
     *
     * Направление задаётся direction.
     */
    amount: string;

    asset: string;

    counterparty: TransactionCounterparty;

    description: string | null;

    occurred_at: string;
};

export type TransactionCursorPage = {
    data: LedgerTransaction[];

    meta: {
        next_cursor: string | null;
        has_more: boolean;
    };
};

export type WalletSummary = {
    income: string;
    expense: string;

    /**
     * ISO dates.
     */
    from: string;
    to: string;
};

export type BalancePageProps = {
    wallet: {
        balance: string;
        asset: string;
    };

    summary: WalletSummary;

    transactions: TransactionCursorPage;
};