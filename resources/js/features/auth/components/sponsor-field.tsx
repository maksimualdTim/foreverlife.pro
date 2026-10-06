'use client';

import { useEffect, useState } from 'react';

import { Check, LoaderCircle, Search, X } from 'lucide-react';

import { FieldError, Input, Label, TextField } from '@heroui/react';

import useSWR from 'swr';

import { searchSponsors, type SponsorSearchItem } from '../api/sponsors';

import { useTranslation } from 'react-i18next';

type Props = {
  value?: number;

  onChange: (value: number | undefined) => void;

  onBlur?: () => void;

  error?: string;

  isRequired?: boolean;
};

const MIN_SEARCH_LENGTH = 2;

export default function SponsorField({
  value,
  onChange,
  onBlur,
  error,
  isRequired = false,
}: Props) {
  const { t } = useTranslation('translation', {
    keyPrefix: 'auth.signup',
  });

  const [query, setQuery] = useState('');

  const [isOpen, setIsOpen] = useState(false);

  /*
   * Keep the complete selected object locally.
   *
   * RHF only needs sponsor.id, but the UI
   * still needs the name/public_id after
   * the search result disappears.
   */
  const [selectedSponsor, setSelectedSponsor] =
    useState<SponsorSearchItem | null>(null);

  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [query]);

  const shouldSearch = debouncedQuery.length >= MIN_SEARCH_LENGTH;

  const {
    data: sponsors = [],
    error: searchError,
    isLoading,
  } = useSWR(
    shouldSearch ? ['sponsors', debouncedQuery] : null,

    ([, search]) => searchSponsors(search),

    {
      keepPreviousData: false,
      revalidateOnFocus: false,
    },
  );

  const handleSelect = (sponsor: SponsorSearchItem) => {
    setSelectedSponsor(sponsor);

    onChange(sponsor.id);

    setQuery('');
    setIsOpen(false);
  };

  const handleClear = () => {
    setSelectedSponsor(null);

    onChange(undefined);

    setQuery('');
    setIsOpen(false);
  };

  const handleQueryChange = (nextQuery: string) => {
    setQuery(nextQuery);

    setIsOpen(nextQuery.trim().length >= MIN_SEARCH_LENGTH);
  };

  /*
   * RHF may clear/reset sponsorId from
   * outside SponsorField.
   */
  const hasSelection =
    value !== undefined &&
    selectedSponsor !== null &&
    selectedSponsor.id === value;

  return (
    <TextField
      isRequired={isRequired}
      isInvalid={Boolean(error)}
      className="w-full"
    >
      <Label>{t('sponsor')}</Label>

      {hasSelection ? (
        <div
          className="
            flex
            min-h-10
            items-center
            justify-between
            gap-3
            rounded-xl
            border
            border-default-200
            bg-white
            px-3
          "
        >
          <div
            className="
    flex items-center
    gap-2
  "
          >
            <span
              className="
      truncate
      text-sm
      font-medium
    "
            >
              {selectedSponsor.firstName} {selectedSponsor.lastName}
            </span>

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
              {selectedSponsor.market}
            </span>
          </div>

          <p
            className="
    mt-1 text-xs
    text-muted
  "
          >
            ID: {selectedSponsor.publicId}
          </p>

          <button
            type="button"
            onClick={handleClear}
            aria-label={t('sponsorClear')}
            className="
              flex
              size-8
              shrink-0
              items-center
              justify-center
              rounded-lg
              text-muted
              transition-colors
              hover:bg-default-100
              hover:text-foreground
            "
          >
            <X size={17} />
          </button>
        </div>
      ) : (
        <div className="relative">
          <Search
            size={18}
            className="
              pointer-events-none
              absolute
              left-3
              top-1/2
              z-10
              -translate-y-1/2
              text-muted
            "
          />

          <Input
            value={query}
            onChange={(event) => {
              handleQueryChange(event.target.value);
            }}
            onFocus={() => {
              if (query.trim().length >= MIN_SEARCH_LENGTH) {
                setIsOpen(true);
              }
            }}
            onBlur={() => {
              setIsOpen(false);

              onBlur?.();
            }}
            autoComplete="off"
            placeholder={t('sponsorPlaceholder')}
            className="
              w-full
              border-default-200
              pl-10
              focus:border-brand-action
              focus:ring-brand-action
            "
          />

          {isLoading && (
            <LoaderCircle
              size={18}
              className="
                absolute
                right-3
                top-1/2
                -translate-y-1/2
                animate-spin
                text-muted
              "
            />
          )}

          {isOpen && (
            <div
              className="
                absolute
                left-0
                right-0
                top-[calc(100%+6px)]
                z-50
                overflow-hidden
                rounded-xl
                border
                border-default-200
                bg-white
                shadow-lg
              "
            >
              <SponsorResults
                sponsors={sponsors}
                isLoading={isLoading}
                hasError={Boolean(searchError)}
                onSelect={handleSelect}
              />
            </div>
          )}
        </div>
      )}

      {error && <FieldError>{error}</FieldError>}
    </TextField>
  );
}

type SponsorResultsProps = {
  sponsors: SponsorSearchItem[];
  isLoading: boolean;
  hasError: boolean;

  onSelect: (sponsor: SponsorSearchItem) => void;
};

function SponsorResults({
  sponsors,
  isLoading,
  hasError,
  onSelect,
}: SponsorResultsProps) {
  const { t } = useTranslation('translation', {
    keyPrefix: 'auth.signup',
  });

  if (isLoading) {
    return (
      <div
        className="
          px-4
          py-5
          text-center
          text-sm
          text-muted
        "
      >
        {t('sponsorSearching')}
      </div>
    );
  }

  if (hasError) {
    return (
      <div
        className="
          px-4
          py-5
          text-center
          text-sm
          text-danger
        "
      >
        {t('sponsorSearchError')}
      </div>
    );
  }

  if (sponsors.length === 0) {
    return (
      <div
        className="
          px-4
          py-5
          text-center
          text-sm
          text-muted
        "
      >
        {t('sponsorNotFound')}
      </div>
    );
  }

  return (
    <div className="max-h-64 overflow-y-auto p-1">
      {sponsors.map((sponsor) => (
        <button
          key={sponsor.id}
          type="button"
          onMouseDown={(event) => {
            /*
             * Prevent Input.onBlur
             * before the click selects
             * this sponsor.
             */
            event.preventDefault();
          }}
          onClick={() => onSelect(sponsor)}
          className="
            w-full
            items-center
            justify-between
            gap-4
            rounded-lg
            px-3
            py-2.5
            text-left
            transition-colors
            duration-150
            hover:bg-brand-action-soft
            focus-visible:bg-brand-action-soft
            focus-visible:outline-none
            "
        >
          <div
            className="
            flex items-center
            gap-2
          "
          >
            <span>
              {sponsor.firstName} {sponsor.lastName}
            </span>

            <span
              className="
              rounded-full
              bg-brand-action/10
              px-2
              text-xs
              text-brand-action
            "
            >
              {sponsor.market}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>{t("phone")}: {sponsor.phone}</span>
            <span>ID: {sponsor.publicId}</span>
          </div>
        </button>
      ))}
    </div>
  );
}
