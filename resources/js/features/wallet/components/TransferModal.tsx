import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { Button, Modal } from '@heroui/react';
import { useForm } from '@inertiajs/react';
import { Send, X } from 'lucide-react';
import { useMemo, useState } from 'react';

import {
  formatMoney,
  sanitizeTransferAmount,
  transferAmountError,
} from '../money';

import { useRecipientSearch } from '../hooks/use-recipient-search';
import { RecipientSearch, SelectedRecipient } from './recipient-fields';
import { ConfirmationStep } from './transfer-confirmation';
import type { TransferRecipient } from '../types';

type Props = {
  isOpen: boolean;

  onOpenChange: (open: boolean) => void;

  balance: string;
};

type Step = 'form' | 'confirm';

type TransferFormData = {
  recipient_id: number | null;

  amount: string;

  request_id: string;
};

export function TransferModal({ isOpen, onOpenChange, balance }: Props) {
  useTranslation();
  const [step, setStep] = useState<Step>('form');

  const [query, setQuery] = useState('');

  const [selectedRecipient, setSelectedRecipient] =
    useState<TransferRecipient | null>(null);

  const { results, searching, failed } = useRecipientSearch(
    query,
    isOpen && selectedRecipient === null,
  );

  const form = useForm<TransferFormData>({
    recipient_id: null,
    amount: '',
    request_id: '',
  });

  const clientAmountError = useMemo(
    () => transferAmountError(form.data.amount, balance),
    [form.data.amount, balance],
  );

  const canContinue =
    selectedRecipient !== null &&
    form.data.amount !== '' &&
    clientAmountError === null;

  const selectRecipient = (recipient: TransferRecipient) => {
    setSelectedRecipient(recipient);

    form.setData('recipient_id', recipient.id);

    form.clearErrors('recipient_id');
  };

  const resetRecipient = () => {
    setSelectedRecipient(null);

    setQuery('');

    form.setData('recipient_id', null);

    form.setData('request_id', '');

    form.clearErrors('recipient_id');
  };

  const handleAmountChange = (raw: string) => {
    const value = sanitizeTransferAmount(raw);

    form.setData('amount', value);

    /*
     * При изменении суммы это уже
     * новая попытка операции.
     */
    form.setData('request_id', '');

    form.clearErrors('amount');
  };

  const openConfirmation = () => {
    if (!canContinue || !selectedRecipient) {
      return;
    }

    form.setData('request_id', form.data.request_id || crypto.randomUUID());

    setStep('confirm');
  };

  const submitTransfer = () => {
    if (form.processing || !form.data.request_id) {
      return;
    }

    form.post('/office/balance/transfers', {
      preserveScroll: true,

      onSuccess: () => {
        reset();

        onOpenChange(false);
      },

      onError: () => {
        /*
         * Если сервер сказал:
         * insufficient balance,
         * recipient unavailable,
         * etc.,
         * возвращаем пользователя
         * к форме.
         */
        setStep('form');
      },
    });
  };

  const reset = () => {
    setStep('form');

    setQuery('');

    setSelectedRecipient(null);

    form.reset();

    form.clearErrors();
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
          {step === 'form' ? (
            <>
              <Modal.Header>
                <div className="flex w-full items-start justify-between gap-4">
                  <div>
                    <Modal.Heading>{i18n.t('ui.sendFunds')}</Modal.Heading>

                    <p className="mt-1 text-sm text-default-500">
                      {i18n.t('ui.transferDescription')}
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
                  {!selectedRecipient ? (
                    <RecipientSearch
                      query={query}
                      setQuery={setQuery}
                      results={results}
                      searching={searching}
                      selectRecipient={selectRecipient}
                    />
                  ) : (
                    <SelectedRecipient
                      recipient={selectedRecipient}
                      onChange={resetRecipient}
                    />
                  )}

                  {failed && (
                    <p role="alert" className="text-sm text-danger">
                      {i18n.t('ui.connectionError')}
                    </p>
                  )}
                  {selectedRecipient && (
                    <div>
                      <label
                        htmlFor="transfer-amount"
                        className="text-sm font-medium text-foreground"
                      >
                        {i18n.t('ui.transferAmount')}
                      </label>

                      <div className="relative mt-2">
                        <input
                          id="transfer-amount"
                          type="text"
                          inputMode="decimal"
                          autoComplete="off"
                          placeholder="0.00"
                          value={form.data.amount}
                          onChange={(event) =>
                            handleAmountChange(event.target.value)
                          }
                          className={[
                            `
                                    h-14 w-full
                                    rounded-2xl
                                    border
                                    bg-content1
                                    px-4 pr-14
                                    text-lg
                                    font-semibold
                                    tabular-nums
                                    text-foreground
                                    outline-none
                                    transition
                                    placeholder:text-default-400
                                    focus:border-brand-action
                                    focus:ring-2
                                    focus:ring-brand-action/10
                                  `,

                            clientAmountError || form.errors.amount
                              ? `
                                        border-danger
                                        focus:border-danger
                                        focus:ring-danger/10
                                      `
                              : `
                                        border-default-200
                                      `,
                          ].join(' ')}
                        />

                        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-default-400">
                          {i18n.t('ui.units')}
                        </span>
                      </div>

                      {(form.errors.amount || clientAmountError) && (
                        <p className="mt-2 text-sm text-danger">
                          {form.errors.amount ?? clientAmountError}
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-default-50 px-3 py-2.5">
                        <span className="text-xs text-default-500">
                          {i18n.t('ui.available')}
                        </span>

                        <span className="text-sm font-semibold tabular-nums text-foreground">
                          {formatMoney(balance)} {i18n.t('ui.units')}
                        </span>
                      </div>
                    </div>
                  )}

                  {form.errors.recipient_id && (
                    <p className="text-sm text-danger">
                      {form.errors.recipient_id}
                    </p>
                  )}
                </div>
              </Modal.Body>

              <Modal.Footer>
                <Button
                  variant="secondary"
                  onPress={() => handleOpenChange(false)}
                  isDisabled={form.processing}
                  className="min-w-28 rounded-xl"
                >
                  {i18n.t('ui.cancel')}
                </Button>

                <Button
                  variant="primary"
                  onPress={openConfirmation}
                  isDisabled={!canContinue}
                  className="min-w-36 rounded-xl bg-brand-action text-white"
                >
                  <Send className="size-4" />
                  {i18n.t('ui.continue')}
                </Button>
              </Modal.Footer>
            </>
          ) : (
            <ConfirmationStep
              recipient={selectedRecipient!}
              amount={form.data.amount}
              processing={form.processing}
              onBack={() => setStep('form')}
              onConfirm={submitTransfer}
            />
          )}
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
