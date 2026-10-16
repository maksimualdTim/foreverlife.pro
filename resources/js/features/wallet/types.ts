export type TransactionDirection = 'credit' | 'debit';

export type TransactionCounterpartyType = 'user' | 'system' | 'external';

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
    | 'adjustment'
    | 'balance_top_up'
    | 'order_payment'
    | 'cashback_bonus'
    | 'invite_bonus'
    | 'binary_bonus'
    | 'legacy_import';

  subtype: string | null;

  direction: TransactionDirection;

  amount: string;

  asset: string;
  wallet?: 'regular_balance' | 'gift_balance';
  balance_before?: string | null;
  balance_after?: string | null;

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

  from: string;
  to: string;
};

export type BalancePageProps = {
  wallet: {
    balance: string;
    gift_balance: string;
    asset: string;
  };

  summary: WalletSummary;

  transactions: TransactionCursorPage;
};

/**
 * Результат поиска получателя.
 *
 * id используется для фактического перевода.
 *
 * publicId не подходит как идентификатор операции,
 * потому что одинаковый KEY может существовать
 * одновременно в UZ и KZ.
 */
export type TransferRecipient = {
  id: number;

  publicId: string;

  firstName: string;
  lastName: string;

  phone: string | null;

  market: 'UZ' | 'KZ';

  isOtherMarket: boolean;
};

export type TransferRecipientResponse = {
  data: TransferRecipient[];
};
