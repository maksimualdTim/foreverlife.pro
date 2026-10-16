import { Button, Modal } from '@heroui/react';
import { useForm } from '@inertiajs/react';
import { X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import i18n from '@/i18n';

import { formatMinorUnits, sanitizeTransferAmount } from '../money';

type TopUpQuote = {
  currency: 'UZS' | 'KZT';
  currency_code: string;
  exchange_rate: string;
  fee_percent: string;
  payment_amount_minor: number;
};

type TopUpFormData = {
  amount: string;
};

type QuoteResponse = TopUpQuote & {
  errors?: {
    amount?: string[];
  };
};

type Props = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export function PaymeTopUpModal({ isOpen, onOpenChange }: Props) {
  useTranslation();

  const [quote, setQuote] = useState<TopUpQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState('');

  const form = useForm<TopUpFormData>({ amount: '' });
  const amount = form.data.amount;

  const isAmountFormatValid = useMemo(
    () => /^\d+(?:\.\d{1,2})?$/.test(amount),
    [amount],
  );

  const isAmountPositive = useMemo(() => {
    if (!isAmountFormatValid) {
      return false;
    }

    const [whole, fraction = ''] = amount.split('.');

    try {
      return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0')) > 0n;
    } catch {
      return false;
    }
  }, [amount, isAmountFormatValid]);

  useEffect(() => {
    if (!isOpen || !isAmountFormatValid || !isAmountPositive) {
      setQuote(null);
      setQuoteLoading(false);
      setQuoteError('');

      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setQuoteLoading(true);
      setQuoteError('');

      try {
        const query = new URLSearchParams({ amount });
        const response = await fetch(
          `/office/balance/top-ups/quote?${query.toString()}`,
          {
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
            signal: controller.signal,
          },
        );
        const body = (await response
          .json()
          .catch(() => null)) as QuoteResponse | null;

        if (!response.ok || body === null) {
          setQuote(null);
          setQuoteError(
            body?.errors?.amount?.[0] ?? i18n.t('ui.connectionError'),
          );

          return;
        }

        setQuote(body);
      } catch {
        if (controller.signal.aborted) {
          return;
        }

        setQuote(null);
        setQuoteError(i18n.t('ui.connectionError'));
      } finally {
        if (!controller.signal.aborted) {
          setQuoteLoading(false);
        }
      }
    }, 250);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [amount, isAmountFormatValid, isAmountPositive, isOpen]);

  const reset = () => {
    form.reset();
    form.clearErrors();
    setQuote(null);
    setQuoteError('');
  };

  const handleOpenChange = (open: boolean) => {
    if (!open && form.processing) {
      return;
    }

    if (!open) {
      reset();
    }

    onOpenChange(open);
  };

  const amountError =
    form.errors.amount ||
    quoteError ||
    (amount !== '' && !isAmountFormatValid
      ? i18n.t('ui.amountInvalid')
      : amount !== '' && !isAmountPositive
        ? i18n.t('ui.amountPositive')
        : '');

  const canSubmit =
    isAmountFormatValid &&
    isAmountPositive &&
    quote !== null &&
    !quoteLoading &&
    !quoteError &&
    !form.processing;

  const submit = () => {
    if (!canSubmit) {
      return;
    }

    form.post('/office/balance/top-ups', {
      preserveScroll: true,
      onSuccess: () => {
        reset();
        onOpenChange(false);
      },
    });
  };

  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      variant="blur"
      isDismissable={!form.processing}
      isKeyboardDismissDisabled={form.processing}
    >
      <Modal.Container size="md" placement="center" scroll="inside">
        <Modal.Dialog className="overflow-hidden rounded-xl">
          <Modal.Header>
            <div className="flex w-full items-start justify-between gap-4">
              <div>
                <Modal.Heading>{i18n.t('ui.topUpTitle')}</Modal.Heading>
                <p className="mt-1 text-sm text-default-500">
                  {i18n.t('ui.topUpDescription')}
                </p>
              </div>

              <button
                type="button"
                aria-label={i18n.t('office.tree.close')}
                onClick={() => handleOpenChange(false)}
                disabled={form.processing}
                className="flex size-9 shrink-0 items-center justify-center rounded-full text-default-500 transition hover:bg-default-100 hover:text-foreground"
              >
                <X className="size-5" />
              </button>
            </div>
          </Modal.Header>

          <Modal.Body>
            <div className="space-y-5 pb-1">
              <div>
                <label
                  htmlFor="payme-top-up-amount"
                  className="text-sm font-medium text-foreground"
                >
                  {i18n.t('ui.topUpAmount')}
                </label>

                <div className="relative mt-2">
                  <input
                    id="payme-top-up-amount"
                    type="text"
                    inputMode="decimal"
                    autoComplete="off"
                    maxLength={16}
                    placeholder="0.00"
                    value={amount}
                    onChange={(event) => {
                      form.setData(
                        'amount',
                        sanitizeTopUpAmount(event.target.value),
                      );
                      form.clearErrors('amount');
                    }}
                    aria-invalid={amountError !== ''}
                    aria-describedby={
                      amountError ? 'payme-top-up-error' : undefined
                    }
                    className={`h-14 w-full rounded-2xl border bg-content1 px-4 pr-14 text-lg font-semibold tabular-nums text-foreground outline-none transition placeholder:text-default-400 focus:border-brand-action focus:ring-2 focus:ring-brand-action/10 ${amountError ? 'border-danger focus:border-danger focus:ring-danger/10' : 'border-default-200'}`}
                  />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-default-400">
                    {i18n.t('commerce.units')}
                  </span>
                </div>

                {amountError && (
                  <p
                    id="payme-top-up-error"
                    role="alert"
                    className="mt-2 text-sm text-danger"
                  >
                    {amountError}
                  </p>
                )}
              </div>

              <div
                aria-live="polite"
                className="rounded-2xl border border-default-200 bg-default-50 p-4"
              >
                <div className="text-sm text-default-500">
                  {i18n.t('ui.topUpPaymentAmount')}
                </div>

                {quoteLoading ? (
                  <div className="mt-2 h-7 animate-pulse rounded bg-default-200" />
                ) : quote ? (
                  <>
                    <div className="mt-1 text-2xl font-semibold tabular-nums text-foreground">
                      {formatMinorUnits(BigInt(quote.payment_amount_minor))}{' '}
                      <span className="text-base">{quote.currency}</span>
                    </div>
                    <p className="mt-2 text-xs text-default-500">
                      {i18n.t('ui.topUpFeeIncluded', {
                        fee: quote.fee_percent,
                      })}
                    </p>
                  </>
                ) : (
                  <div className="mt-2 text-sm text-default-400">
                    {isAmountFormatValid && isAmountPositive
                      ? i18n.t('ui.topUpLoadingQuote')
                      : i18n.t('ui.topUpEnterAmount')}
                  </div>
                )}
              </div>

              <Button
                variant="primary"
                className="w-full"
                isPending={form.processing}
                isDisabled={!canSubmit}
                onPress={submit}
              >
                {i18n.t('ui.topUpContinue')}
              </Button>
            </div>
          </Modal.Body>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}

function sanitizeTopUpAmount(raw: string): string {
  const sanitized = sanitizeTransferAmount(raw);

  if (!raw.includes('-')) {
    return sanitized;
  }

  return `-${sanitized.replace(/^-/, '')}`;
}
