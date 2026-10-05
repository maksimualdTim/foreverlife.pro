import { Search, UsersRound, X } from 'lucide-react';

import { Pagination, Spinner } from '@heroui/react';

import { useTranslation } from 'react-i18next';

import { usePersonalPartners } from '../hooks/use-personal-partners';

const PER_PAGE = 10;

export function PersonalPartnersTable() {
  const { t } = useTranslation('translation', {
    keyPrefix: 'office.partners',
  });

  const {
    partners,

    total,
    totalPages,

    page,
    setPage,

    query,
    setQuery,

    debouncedQuery,

    clearSearch,

    isLoading,
    isValidating,

    error,

    mutate,
  } = usePersonalPartners(PER_PAGE);

  return (
    <div
      className="
        overflow-hidden
        rounded-2xl
        border
        border-default-200
        bg-background
      "
    >
      {/* Header */}
      <div
        className="
          border-b
          border-default-200
          px-5 py-5
          sm:px-6
        "
      >
        <div
          className="
            flex
            flex-col
            gap-4
            lg:flex-row
            lg:items-center
            lg:justify-between
          "
        >
          <div>
            <h2
              className="
                text-lg
                font-semibold
                text-foreground
              "
            >
              {t('title')}
            </h2>

            <p
              className="
                mt-1
                text-sm
                text-default-500
              "
            >
              {t('description')}
            </p>
          </div>

          {!isLoading && (
            <div
              className="
                shrink-0
                text-sm
                text-default-500
              "
            >
              {t('total', {
                count: total,
              })}
            </div>
          )}
        </div>

        {/* Search */}
        <div
          className="
            relative
            mt-5
            max-w-md
          "
        >
          <Search
            size={18}
            strokeWidth={1.8}
            className="
              pointer-events-none
              absolute
              left-3.5
              top-1/2
              -translate-y-1/2
              text-default-400
            "
          />

          <input
            type="text"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder={t('searchPlaceholder')}
            className="
              h-11
              w-full
              rounded-xl
              border
              border-default-300
              bg-background
              pl-10
              pr-20
              text-sm
              text-foreground
              outline-none
              transition-colors

              placeholder:text-default-400

              hover:border-default-400

              focus:border-brand-action
              focus:ring-2
              focus:ring-brand-action/10
            "
          />

          <div
            className="
              absolute
              right-2
              top-1/2
              flex
              -translate-y-1/2
              items-center
              gap-1
            "
          >
            {isValidating && <Spinner size="sm" />}

            {query && (
              <button
                type="button"
                aria-label={t('clearSearch')}
                onClick={clearSearch}
                className="
                  inline-flex
                  size-8
                  items-center
                  justify-center
                  rounded-lg
                  text-default-400
                  transition-colors

                  hover:bg-default-100
                  hover:text-foreground

                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-brand-action
                "
              >
                <X size={17} strokeWidth={1.8} />
              </button>
            )}
          </div>
        </div>

        {debouncedQuery && (
          <div
            className="
              mt-2
              text-xs
              text-default-500
            "
          >
            {t('searchResult', {
              query: debouncedQuery,

              count: total,
            })}
          </div>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <PartnersTableLoading />
      ) : error ? (
        <PartnersTableError
          onRetry={() => {
            void mutate();
          }}
        />
      ) : partners.length === 0 ? (
        <PartnersTableEmpty search={Boolean(debouncedQuery)} />
      ) : (
        <>
          <div
            className="
              w-full
              overflow-x-auto
            "
          >
            <table
              className="
                w-full
                min-w-[680px]
                border-collapse
              "
            >
              <thead>
                <tr
                  className="
                    border-b
                    border-default-200
                    bg-default-50/60
                  "
                >
                  <TableHeading>{t('columns.id')}</TableHeading>

                  <TableHeading>{t('columns.partner')}</TableHeading>

                  <TableHeading>{t('columns.registeredAt')}</TableHeading>
                </tr>
              </thead>

              <tbody>
                {partners.map((partner) => (
                  <tr
                    key={partner.publicId}
                    className="
                        border-b
                        border-default-100
                        transition-colors

                        last:border-b-0

                        hover:bg-default-50/50
                      "
                  >
                    <td
                      className="
                          whitespace-nowrap
                          px-5 py-4
                          text-sm
                          font-medium
                          text-default-600
                          sm:px-6
                        "
                    >
                      {partner.publicId}
                    </td>

                    <td
                      className="
                          px-5 py-4
                          sm:px-6
                        "
                    >
                      <div
                        className="
                            flex
                            items-center
                            gap-3
                          "
                      >
                        <PartnerAvatar />

                        <div
                          className="
                              min-w-0
                            "
                        >
                          <div
                            className="
                                truncate
                                text-sm
                                font-medium
                                text-foreground
                              "
                          >
                            {partner.firstName} {partner.lastName}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td
                      className="
                          whitespace-nowrap
                          px-5 py-4
                          text-sm
                          text-default-600
                          sm:px-6
                        "
                    >
                      {formatDate(partner.registeredAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div
              className="
                flex
                items-center
                justify-center
                border-t
                border-default-200
                px-4 py-4
              "
            >
              <Pagination size="sm">
                <Pagination.Content>
                  <Pagination.Item>
                    <Pagination.Previous
                      isDisabled={page === 1}
                      onPress={() => {
                        setPage((current) => Math.max(1, current - 1));
                      }}
                    >
                      <Pagination.PreviousIcon />
                    </Pagination.Previous>
                  </Pagination.Item>

                  {Array.from(
                    { length: totalPages },
                    (_, index) => index + 1,
                  ).map((pageNumber) => (
                    <Pagination.Item key={pageNumber}>
                      <Pagination.Link
                        isActive={page === pageNumber}
                        onPress={() => {
                          setPage(pageNumber);
                        }}
                      >
                        {pageNumber}
                      </Pagination.Link>
                    </Pagination.Item>
                  ))}

                  <Pagination.Item>
                    <Pagination.Next
                      isDisabled={page === totalPages}
                      onPress={() => {
                        setPage((current) => Math.min(totalPages, current + 1));
                      }}
                    >
                      <Pagination.NextIcon />
                    </Pagination.Next>
                  </Pagination.Item>
                </Pagination.Content>
              </Pagination>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function TableHeading({ children }: { children: React.ReactNode }) {
  return (
    <th
      className="
        px-5 py-3
        text-left
        text-xs
        font-medium
        text-default-500
        sm:px-6
      "
    >
      {children}
    </th>
  );
}

function PartnerAvatar() {
  return (
    <div
      className="
        flex size-9
        shrink-0
        items-center
        justify-center
        rounded-full
        bg-brand-action-soft
        text-brand-action
      "
    >
      <UsersRound size={17} strokeWidth={1.8} />
    </div>
  );
}

function PartnersTableLoading() {
  return (
    <div>
      {Array.from({
        length: 7,
      }).map((_, index) => (
        <div
          key={index}
          className="
              grid
              animate-pulse
              grid-cols-[100px_1fr_180px]
              gap-5
              border-b
              border-default-100
              px-5 py-4
              last:border-b-0
              sm:px-6
            "
        >
          <div
            className="
                h-4
                w-16
                rounded
                bg-default-100
              "
          />

          <div
            className="
                h-4
                w-40
                rounded
                bg-default-100
              "
          />

          <div
            className="
                h-4
                w-32
                rounded
                bg-default-100
              "
          />
        </div>
      ))}
    </div>
  );
}

function PartnersTableEmpty({ search }: { search: boolean }) {
  const { t } = useTranslation('translation', {
    keyPrefix: 'office.partners',
  });

  return (
    <div
      className="
        flex
        min-h-[300px]
        flex-col
        items-center
        justify-center
        px-6
        text-center
      "
    >
      <div
        className="
          flex size-12
          items-center
          justify-center
          rounded-full
          bg-default-100
          text-default-400
        "
      >
        <UsersRound size={22} strokeWidth={1.7} />
      </div>

      <div
        className="
          mt-4
          text-sm
          font-semibold
          text-foreground
        "
      >
        {search ? t('searchEmptyTitle') : t('emptyTitle')}
      </div>

      <p
        className="
          mt-1
          max-w-sm
          text-sm
          text-default-500
        "
      >
        {search ? t('searchEmptyDescription') : t('emptyDescription')}
      </p>
    </div>
  );
}

function PartnersTableError({ onRetry }: { onRetry: () => void }) {
  const { t } = useTranslation('translation', {
    keyPrefix: 'office.partners',
  });

  return (
    <div
      className="
        flex
        min-h-[260px]
        flex-col
        items-center
        justify-center
        px-6
        text-center
      "
    >
      <p
        className="
          text-sm
          text-danger
        "
      >
        {t('loadError')}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="
          mt-3
          rounded-lg
          px-3 py-2
          text-sm
          font-medium
          text-brand-action

          hover:bg-brand-action-soft
        "
      >
        {t('retry')}
      </button>
    </div>
  );
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '—';
  }

  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',

    hour: '2-digit',
    minute: '2-digit',
  });
}
