import { Button, Modal } from '@heroui/react';
import { useForm } from '@inertiajs/react';
import {
  ArrowLeft,
  CheckCircle2,
  LoaderCircle,
  Search,
  Send,
  UserRound,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import {
  formatMoney,
  sanitizeTransferAmount,
  transferAmountError,
} from '../money';

import type { TransferRecipient, TransferRecipientResponse } from '../types';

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

const MARKET_LABELS: Record<string, string> = {
  UZ: 'Узбекистан',
  KZ: 'Казахстан',
};

export function TransferModal({ isOpen, onOpenChange, balance }: Props) {
  const [step, setStep] = useState<Step>('form');

  const [query, setQuery] = useState('');

  const [results, setResults] = useState<TransferRecipient[]>([]);

  const [selectedRecipient, setSelectedRecipient] =
    useState<TransferRecipient | null>(null);

  const [searching, setSearching] = useState(false);

  const form = useForm<TransferFormData>({
    recipient_id: null,
    amount: '',
    request_id: '',
  });

  /*
   * Debounced recipient search.
   */
  useEffect(() => {
    if (!isOpen || selectedRecipient) {
      return;
    }

    const search = query.trim();

    if (search.length < 2) {
      setResults([]);
      setSearching(false);

      return;
    }

    const controller = new AbortController();

    const timeout = window.setTimeout(async () => {
      setSearching(true);

      try {
        const params = new URLSearchParams({
          q: search,
        });

        const response = await fetch(
          `/office/balance/recipients?${params.toString()}`,
          {
            method: 'GET',

            credentials: 'same-origin',

            headers: {
              Accept: 'application/json',
            },

            signal: controller.signal,
          },
        );

        if (!response.ok) {
          throw new Error(`Recipient search failed: ${response.status}`);
        }

        const payload = (await response.json()) as TransferRecipientResponse;

        setResults(payload.data);
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }

        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);

    return () => {
      controller.abort();

      window.clearTimeout(timeout);
    };
  }, [isOpen, query, selectedRecipient]);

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

    setResults([]);
  };

  const resetRecipient = () => {
    setSelectedRecipient(null);

    setQuery('');

    setResults([]);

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

    form.setData('request_id', crypto.randomUUID());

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

    setResults([]);

    setSelectedRecipient(null);

    setSearching(false);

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
    <Modal>
      <Modal.Backdrop
        isOpen={isOpen}
        onOpenChange={handleOpenChange}
        variant="blur"
        isDismissable={!form.processing}
        isKeyboardDismissDisabled={form.processing}
      >
        <Modal.Container size="md" placement="center" scroll="inside">
          <Modal.Dialog
            className="
              overflow-hidden
              rounded-[28px]
            "
          >
            {step === 'form' ? (
              <>
                <Modal.Header>
                  <div
                    className="
                          flex w-full
                          items-start
                          justify-between
                          gap-4
                        "
                  >
                    <div>
                      <Modal.Heading>Отправить средства</Modal.Heading>

                      <p
                        className="
                              mt-1 text-sm
                              text-default-500
                            "
                      >
                        Выберите партнёра и укажите сумму перевода
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenChange(false)}
                      disabled={form.processing}
                      className="
                            flex size-9
                            shrink-0
                            items-center
                            justify-center
                            rounded-full
                            text-default-500
                            transition
                            hover:bg-default-100
                            hover:text-foreground
                          "
                    >
                      <X className="size-5" />
                    </button>
                  </div>
                </Modal.Header>

                <Modal.Body>
                  <div
                    className="
                          space-y-5
                          pb-1
                        "
                  >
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

                    {selectedRecipient && (
                      <div>
                        <label
                          htmlFor="transfer-amount"
                          className="
                                text-sm
                                font-medium
                                text-foreground
                              "
                        >
                          Сумма перевода
                        </label>

                        <div
                          className="
                                relative mt-2
                              "
                        >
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

                          <span
                            className="
                                  pointer-events-none
                                  absolute
                                  right-4 top-1/2
                                  -translate-y-1/2
                                  text-sm
                                  font-medium
                                  text-default-400
                                "
                          >
                            у.е.
                          </span>
                        </div>

                        {(form.errors.amount || clientAmountError) && (
                          <p
                            className="
                                  mt-2
                                  text-sm
                                  text-danger
                                "
                          >
                            {form.errors.amount ?? clientAmountError}
                          </p>
                        )}

                        <div
                          className="
                                mt-3 flex
                                items-center
                                justify-between
                                gap-3
                                rounded-xl
                                bg-default-50
                                px-3 py-2.5
                              "
                        >
                          <span
                            className="
                                  text-xs
                                  text-default-500
                                "
                          >
                            Доступно
                          </span>

                          <span
                            className="
                                  text-sm
                                  font-semibold
                                  tabular-nums
                                  text-foreground
                                "
                          >
                            {formatMoney(balance)} у.е.
                          </span>
                        </div>
                      </div>
                    )}

                    {form.errors.recipient_id && (
                      <p
                        className="
                              text-sm
                              text-danger
                            "
                      >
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
                    className="
                          min-w-28
                          rounded-xl
                        "
                  >
                    Отмена
                  </Button>

                  <Button
                    variant="primary"
                    onPress={openConfirmation}
                    isDisabled={!canContinue}
                    className="
                          min-w-36
                          rounded-xl
                          bg-brand-action
                          text-white
                        "
                  >
                    <Send className="size-4" />
                    Продолжить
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
    </Modal>
  );
}

type RecipientSearchProps = {
  query: string;

  setQuery: (value: string) => void;

  results: TransferRecipient[];

  searching: boolean;

  selectRecipient: (recipient: TransferRecipient) => void;
};

function RecipientSearch({
  query,
  setQuery,
  results,
  searching,
  selectRecipient,
}: RecipientSearchProps) {
  const hasQuery = query.trim().length >= 2;

  return (
    <div>
      <label
        htmlFor="recipient-search"
        className="
          text-sm font-medium
          text-foreground
        "
      >
        Получатель
      </label>

      <div
        className="
          relative mt-2
        "
      >
        <Search
          className="
            pointer-events-none
            absolute
            left-4 top-1/2
            size-5
            -translate-y-1/2
            text-default-400
          "
        />

        <input
          id="recipient-search"
          type="text"
          value={query}
          autoComplete="off"
          placeholder="Телефон, ID или ФИО"
          onChange={(event) => setQuery(event.target.value)}
          className="
            h-14 w-full
            rounded-2xl
            border
            border-default-200
            bg-content1
            pl-12 pr-12
            text-sm
            text-foreground
            outline-none
            transition
            placeholder:text-default-400
            focus:border-brand-action
            focus:ring-2
            focus:ring-brand-action/10
          "
        />

        {searching && (
          <LoaderCircle
            className="
              absolute
              right-4 top-1/2
              size-5
              -translate-y-1/2
              animate-spin
              text-brand-action
            "
          />
        )}
      </div>

      <p
        className="
          mt-2 text-xs
          leading-5
          text-default-500
        "
      >
        Поиск выполняется по номеру телефона, ID партнёра или ФИО.
      </p>

      {results.length > 0 && (
        <div
          className="
            mt-3 overflow-hidden
            rounded-2xl
            border
            border-default-200
            bg-content1
          "
        >
          {results.map((recipient, index) => (
            <button
              key={recipient.id}
              type="button"
              onClick={() => selectRecipient(recipient)}
              className={[
                `
                    flex w-full
                    items-center
                    gap-3
                    px-4 py-3.5
                    text-left
                    transition
                    hover:bg-default-50
                  `,

                index > 0
                  ? `
                        border-t
                        border-default-100
                      `
                  : '',
              ].join(' ')}
            >
              <RecipientAvatar />

              <div
                className="
                    min-w-0 flex-1
                  "
              >
                <div
                  className="
                      flex flex-wrap
                      items-center
                      gap-2
                    "
                >
                  <div
                    className="
                        truncate
                        font-semibold
                        text-foreground
                      "
                  >
                    {recipient.lastName} {recipient.firstName}
                  </div>

                  <MarketBadge market={recipient.market} />
                </div>

                <div
                  className="
                      mt-1 flex
                      flex-wrap
                      items-center
                      gap-x-3 gap-y-1
                      text-xs
                      text-default-500
                    "
                >
                  <span>ID {recipient.publicId}</span>

                  {recipient.phone && (
                    <span>{formatPhone(recipient.phone)}</span>
                  )}
                </div>

                {recipient.isOtherMarket && (
                  <div
                    className="
                        mt-1.5
                        text-xs
                        font-medium
                        text-amber-600
                        dark:text-amber-400
                      "
                  >
                    Партнёр из другой ветки
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {hasQuery && !searching && results.length === 0 && (
        <div
          className="
              mt-3
              rounded-2xl
              bg-default-50
              px-4 py-5
              text-center
              text-sm
              text-default-500
            "
        >
          Партнёры не найдены
        </div>
      )}
    </div>
  );
}

function SelectedRecipient({
  recipient,
  onChange,
}: {
  recipient: TransferRecipient;

  onChange: () => void;
}) {
  return (
    <div>
      <div
        className="
          mb-2 text-sm
          font-medium
          text-foreground
        "
      >
        Получатель
      </div>

      <div
        className="
          rounded-2xl
          border
          border-brand-action/20
          bg-brand-action/5
          p-4
        "
      >
        <div
          className="
            flex items-center
            gap-3
          "
        >
          <RecipientAvatar />

          <div
            className="
              min-w-0 flex-1
            "
          >
            <div
              className="
                flex flex-wrap
                items-center
                gap-2
              "
            >
              <div
                className="
                  truncate
                  font-semibold
                  text-foreground
                "
              >
                {recipient.lastName} {recipient.firstName}
              </div>

              <MarketBadge market={recipient.market} />
            </div>

            <div
              className="
                mt-1
                text-xs
                text-default-500
              "
            >
              ID {recipient.publicId}
              {recipient.phone ? (
                <>
                  {' · '}

                  {formatPhone(recipient.phone)}
                </>
              ) : null}
            </div>
          </div>

          <Button
            size="sm"
            variant="tertiary"
            onPress={onChange}
            className="
              shrink-0
              rounded-xl
            "
          >
            Изменить
          </Button>
        </div>

        {recipient.isOtherMarket && (
          <div
            className="
              mt-3
              rounded-xl
              bg-amber-500/10
              px-3 py-2
              text-xs
              leading-5
              text-amber-700
              dark:text-amber-300
            "
          >
            Этот партнёр находится в другой ветке. Перевод между UZ и KZ
            разрешён.
          </div>
        )}
      </div>
    </div>
  );
}

function ConfirmationStep({
  recipient,
  amount,
  processing,
  onBack,
  onConfirm,
}: {
  recipient: TransferRecipient;

  amount: string;

  processing: boolean;

  onBack: () => void;

  onConfirm: () => void;
}) {
  return (
    <>
      <Modal.Header>
        <div>
          <Modal.Heading>Подтвердите перевод</Modal.Heading>

          <p
            className="
              mt-1 text-sm
              text-default-500
            "
          >
            Проверьте получателя и сумму перед отправкой
          </p>
        </div>
      </Modal.Header>

      <Modal.Body>
        <div
          className="
            space-y-4
          "
        >
          <div
            className="
              rounded-2xl
              bg-default-50
              p-5
            "
          >
            <div
              className="
                flex items-center
                gap-3
              "
            >
              <RecipientAvatar />

              <div
                className="
                  min-w-0 flex-1
                "
              >
                <div
                  className="
                    flex flex-wrap
                    items-center
                    gap-2
                  "
                >
                  <div
                    className="
                      font-semibold
                      text-foreground
                    "
                  >
                    {recipient.lastName} {recipient.firstName}
                  </div>

                  <MarketBadge market={recipient.market} />
                </div>

                <div
                  className="
                    mt-1 text-xs
                    text-default-500
                  "
                >
                  ID {recipient.publicId}
                </div>
              </div>
            </div>

            <div
              className="
                my-5
                border-t
                border-default-200
              "
            />

            <div
              className="
                flex items-end
                justify-between
                gap-4
              "
            >
              <div
                className="
                  text-sm
                  text-default-500
                "
              >
                Сумма перевода
              </div>

              <div
                className="
                  text-right
                "
              >
                <div
                  className="
                    text-2xl
                    font-semibold
                    tabular-nums
                    text-foreground
                  "
                >
                  {formatMoney(amount)}
                </div>

                <div
                  className="
                    mt-0.5 text-xs
                    text-default-400
                  "
                >
                  у.е.
                </div>
              </div>
            </div>
          </div>

          {recipient.isOtherMarket && (
            <div
              className="
                rounded-2xl
                bg-amber-500/10
                p-4
                text-sm
                leading-6
                text-amber-700
                dark:text-amber-300
              "
            >
              Получатель находится в другой ветке:{' '}
              <strong>
                {MARKET_LABELS[recipient.market] ?? recipient.market}
              </strong>
              .
            </div>
          )}

          <div
            className="
              flex gap-3
              rounded-2xl
              bg-brand-action/5
              p-4
            "
          >
            <CheckCircle2
              className="
                mt-0.5
                size-5
                shrink-0
                text-brand-action
              "
            />

            <p
              className="
                text-sm
                leading-6
                text-default-600
              "
            >
              Вы уверены, что хотите отправить{' '}
              <strong>{formatMoney(amount)} у.е.</strong> этому партнёру?
            </p>
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button
          variant="secondary"
          onPress={onBack}
          isDisabled={processing}
          className="
            min-w-28
            rounded-xl
          "
        >
          <ArrowLeft className="size-4" />
          Назад
        </Button>

        <Button
          variant="primary"
          isPending={processing}
          onPress={onConfirm}
          className="
            min-w-52
            rounded-xl
            bg-brand-action
            text-white
          "
        >
          {({ isPending }) => (
            <>
              {isPending ? (
                <LoaderCircle
                  className="
                        size-4
                        animate-spin
                      "
                />
              ) : (
                <Send className="size-4" />
              )}

              {isPending ? 'Отправка...' : 'Подтвердить и отправить'}
            </>
          )}
        </Button>
      </Modal.Footer>
    </>
  );
}

function RecipientAvatar() {
  return (
    <div
      className="
        flex size-11
        shrink-0
        items-center
        justify-center
        rounded-full
        bg-brand-action/10
        text-brand-action
      "
    >
      <UserRound className="size-5" />
    </div>
  );
}

function MarketBadge({ market }: { market: string }) {
  return (
    <span
      className="
        rounded-full
        bg-brand-action/10
        px-2 py-0.5
        text-[11px]
        font-semibold
        text-brand-action
      "
    >
      {market}
    </span>
  );
}

function formatPhone(phone: string): string {
  return phone.startsWith('+') ? phone : `+${phone}`;
}
