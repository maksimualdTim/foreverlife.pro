import i18n from '@/i18n';
import { useTranslation } from 'react-i18next';
import { Button, Modal } from '@heroui/react';
import { ArrowLeft, CheckCircle2, LoaderCircle, Send } from 'lucide-react';
import type { TransferRecipient } from '../types';
import { formatMoney } from '../money';
import { RecipientAvatar, MarketBadge, formatPhone } from './recipient-display';
const MARKET_LABELS: Record<string, string> = {
  UZ: 'ui.uzbekistan',
  KZ: 'ui.kazakhstan',
};

export function ConfirmationStep({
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
  useTranslation();
  return (
    <>
      <Modal.Header>
        <div>
          <Modal.Heading>{i18n.t('ui.confirmTransfer')}</Modal.Heading>

          <p className="mt-1 text-sm text-default-500">
            {i18n.t('ui.confirmDescription')}
          </p>
        </div>
      </Modal.Header>

      <Modal.Body>
        <div className="space-y-4">
          <div className="rounded-2xl bg-default-50 p-5">
            <div className="flex items-center gap-3">
              <RecipientAvatar />

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="font-semibold text-foreground">
                    {recipient.lastName} {recipient.firstName}
                  </div>

                  <MarketBadge market={recipient.market} />
                </div>

                <div className="mt-1 text-xs text-default-500">
                  ID {recipient.publicId}
                </div>
              </div>
            </div>

            <div className="my-5 border-t border-default-200" />

            <div className="flex items-end justify-between gap-4">
              <div className="text-sm text-default-500">
                {i18n.t('ui.transferAmount')}
              </div>

              <div className="text-right">
                <div className="text-2xl font-semibold tabular-nums text-foreground">
                  {formatMoney(amount)}
                </div>

                <div className="mt-0.5 text-xs text-default-400">
                  {i18n.t('ui.units')}
                </div>
              </div>
            </div>
          </div>

          {recipient.isOtherMarket && (
            <div className="rounded-2xl bg-amber-500/10 p-4 text-sm leading-6 text-amber-700 dark:text-amber-300">
              {i18n.t('ui.otherBranchRecipient')}{' '}
              <strong>
                {i18n.t(MARKET_LABELS[recipient.market] ?? recipient.market)}
              </strong>
              .
            </div>
          )}

          <div className="flex gap-3 rounded-2xl bg-brand-action/5 p-4">
            <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-action" />

            <p className="text-sm leading-6 text-default-600">
              {i18n.t('office.wallet.confirm', {
                amount: `${formatMoney(amount)} ${i18n.t('ui.units')}`,
              })}
            </p>
          </div>
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button
          variant="secondary"
          onPress={onBack}
          isDisabled={processing}
          className="min-w-28 rounded-xl"
        >
          <ArrowLeft className="size-4" />
          {i18n.t('ui.back')}
        </Button>

        <Button
          variant="primary"
          isPending={processing}
          onPress={onConfirm}
          className="min-w-52 rounded-xl bg-brand-action text-white"
        >
          {({ isPending }) => (
            <>
              {isPending ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}

              {isPending ? i18n.t('ui.sending') : i18n.t('ui.confirmAndSend')}
            </>
          )}
        </Button>
      </Modal.Footer>
    </>
  );
}
