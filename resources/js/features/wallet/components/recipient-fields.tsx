import i18n from '@/i18n';
import { Button } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import { Search, LoaderCircle, X } from 'lucide-react';
import type { TransferRecipient } from '../types';
import { RecipientAvatar, MarketBadge, formatPhone } from './recipient-display';
type RecipientSearchProps = {
  query: string;

  setQuery: (value: string) => void;

  results: TransferRecipient[];

  searching: boolean;

  selectRecipient: (recipient: TransferRecipient) => void;
};

export function RecipientSearch({
  query,
  setQuery,
  results,
  searching,
  selectRecipient,
}: RecipientSearchProps) {
  useTranslation();
  const hasQuery = query.trim().length >= 2;

  return (
    <div>
      <label
        htmlFor="recipient-search"
        className="text-sm font-medium text-foreground"
      >
        {i18n.t('ui.recipient')}
      </label>

      <div className="relative mt-2">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-default-400" />

        <input
          id="recipient-search"
          type="text"
          value={query}
          autoComplete="off"
          placeholder={i18n.t('ui.recipientPlaceholder')}
          onChange={(event) => setQuery(event.target.value)}
          className="h-14 w-full rounded-2xl border border-default-200 bg-content1 pl-12 pr-12 text-sm text-foreground outline-none transition placeholder:text-default-400 focus:border-brand-action focus:ring-2 focus:ring-brand-action/10"
        />

        {searching && (
          <LoaderCircle className="absolute right-4 top-1/2 size-5 -translate-y-1/2 animate-spin text-brand-action" />
        )}
      </div>

      <p className="mt-2 text-xs leading-5 text-default-500">
        {i18n.t('ui.recipientSearchDescription')}
      </p>

      {results.length > 0 && (
        <div className="mt-3 overflow-hidden rounded-2xl border border-default-200 bg-content1">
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

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="truncate font-semibold text-foreground">
                    {recipient.lastName} {recipient.firstName}
                  </div>

                  <MarketBadge market={recipient.market} />
                </div>

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-default-500">
                  <span>ID {recipient.publicId}</span>

                  {recipient.phone && (
                    <span>{formatPhone(recipient.phone)}</span>
                  )}
                </div>

                {recipient.isOtherMarket && (
                  <div className="mt-1.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                    {i18n.t('ui.otherBranch')}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {hasQuery && !searching && results.length === 0 && (
        <div className="mt-3 rounded-2xl bg-default-50 px-4 py-5 text-center text-sm text-default-500">
          {i18n.t('ui.noPartners')}
        </div>
      )}
    </div>
  );
}

export function SelectedRecipient({
  recipient,
  onChange,
}: {
  recipient: TransferRecipient;

  onChange: () => void;
}) {
  useTranslation();
  return (
    <div>
      <div className="mb-2 text-sm font-medium text-foreground">
        {i18n.t('ui.recipient')}
      </div>

      <div className="rounded-2xl border border-brand-action/20 bg-brand-action/5 p-4">
        <div className="flex items-center gap-3">
          <RecipientAvatar />

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <div className="truncate font-semibold text-foreground">
                {recipient.lastName} {recipient.firstName}
              </div>

              <MarketBadge market={recipient.market} />
            </div>

            <div className="mt-1 text-xs text-default-500">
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
            className="shrink-0 rounded-xl"
          >
            {i18n.t('ui.change')}
          </Button>
        </div>

        {recipient.isOtherMarket && (
          <div className="mt-3 rounded-xl bg-amber-500/10 px-3 py-2 text-xs leading-5 text-amber-700 dark:text-amber-300">
            {i18n.t('ui.crossMarketAllowed')}
          </div>
        )}
      </div>
    </div>
  );
}
