import i18n from '@/i18n';
import { useEffect, useRef, useState } from 'react';

import {
  ListTree,
  Network,
  RotateCcw,
  Search,
  UserRound,
  X,
} from 'lucide-react';

import type { TreeSearchResult, TreeViewMode } from '../types';
import { useTranslation } from 'react-i18next';

type TreeToolbarProps = {
  searchResults: TreeSearchResult[];
  isSearching: boolean;
  isViewingOwnTree: boolean;
  viewMode: TreeViewMode;
  onViewModeChange: (mode: TreeViewMode) => void;

  onSearch: (query: string) => void | Promise<void>;

  onSelectPartner: (partner: TreeSearchResult) => void | Promise<void>;

  onReset: () => void | Promise<void>;
};

const SEARCH_DEBOUNCE_MS = 350;
const MIN_SEARCH_LENGTH = 2;

export function TreeToolbar({
  searchResults,
  isSearching,
  isViewingOwnTree,
  viewMode,
  onViewModeChange,
  onSearch,
  onSelectPartner,
  onReset,
}: TreeToolbarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation();

  const [query, setQuery] = useState('');
  const [isResultsOpen, setIsResultsOpen] = useState(false);

  const trimmedQuery = query.trim();

  const canSearch = trimmedQuery.length >= MIN_SEARCH_LENGTH;

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      if (!canSearch) {
        void onSearch('');

        return;
      }

      void onSearch(trimmedQuery);
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [canSearch, onSearch, trimmedQuery]);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const container = containerRef.current;

      if (!container) {
        return;
      }

      if (!container.contains(event.target as Node)) {
        setIsResultsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  const handleSelect = async (partner: TreeSearchResult) => {
    setQuery(`${partner.firstName} ${partner.lastName}`.trim());

    setIsResultsOpen(false);

    await onSelectPartner(partner);
  };

  const handleClear = () => {
    setQuery('');
    setIsResultsOpen(false);

    void onSearch('');
  };

  const handleReset = async () => {
    setQuery('');
    setIsResultsOpen(false);

    await onReset();
  };

  const shouldShowResults = isResultsOpen && canSearch;

  return (
    <div className="relative z-30 flex min-h-[76px] shrink-0 items-center gap-4 border-b border-default-200 bg-white px-5 py-3">
      <div
        ref={containerRef}
        className="relative min-w-0 flex-1 sm:max-w-[440px]"
      >
        <div
          className={[
            'flex h-11 items-center gap-2',
            'rounded-xl',
            'border bg-white',
            'px-3',
            'transition-colors duration-200',

            isResultsOpen
              ? 'border-brand-action ring-2 ring-brand-action/10'
              : 'border-default-200 hover:border-default-300',
          ].join(' ')}
        >
          <Search
            size={18}
            strokeWidth={1.8}
            className="shrink-0 text-default-400"
          />

          <input
            type="text"
            value={query}
            placeholder={t('office.tree.search')}
            autoComplete="off"
            aria-label={i18n.t('ui.partnerSearch')}
            onChange={(event) => {
              setQuery(event.target.value);
              setIsResultsOpen(true);
            }}
            onFocus={() => {
              setIsResultsOpen(true);
            }}
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-default-400"
          />

          {isSearching && (
            <span
              aria-label={i18n.t('ui.search')}
              className="size-4 shrink-0 animate-spin rounded-full border-2 border-default-200 border-t-brand-action"
            />
          )}

          {!isSearching && query && (
            <button
              type="button"
              aria-label={i18n.t('ui.clearSearch')}
              onClick={handleClear}
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg text-default-400 transition-colors duration-150 hover:bg-default-100 hover:text-default-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-action"
            >
              <X size={15} strokeWidth={1.8} />
            </button>
          )}
        </div>

        {shouldShowResults && (
          <SearchResults
            query={trimmedQuery}
            results={searchResults}
            isSearching={isSearching}
            onSelect={handleSelect}
          />
        )}
      </div>

      <button
        type="button"
        onClick={() => {
          void handleReset();
        }}
        disabled={isViewingOwnTree}
        aria-label={t('office.tree.myTree')}
        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-default-200 bg-white px-4 text-sm font-medium text-default-700 transition-colors duration-200 hover:border-brand-action/20 hover:bg-brand-action-soft hover:text-brand-action focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-action"
      >
        <RotateCcw size={17} strokeWidth={1.8} />

        <span className="hidden sm:inline">{t('office.tree.myTree')}</span>
      </button>
      <button
        type="button"
        onClick={() => onViewModeChange('tree')}
        aria-pressed={viewMode === 'tree'}
        className={[
          'inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors',
          viewMode === 'tree'
            ? 'border-brand-action bg-brand-action-soft text-brand-action'
            : 'border-default-200 bg-white text-default-700 hover:border-brand-action/20 hover:bg-brand-action-soft hover:text-brand-action',
        ].join(' ')}
      >
        <Network size={17} strokeWidth={1.8} />

        <span className="hidden sm:inline">Дерево</span>
      </button>
      <button
        type="button"
        onClick={() => onViewModeChange('list')}
        aria-pressed={viewMode === 'list'}
        className={[
          'inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition-colors',
          viewMode === 'list'
            ? 'border-brand-action bg-brand-action-soft text-brand-action'
            : 'border-default-200 bg-white text-default-700 hover:border-brand-action/20 hover:bg-brand-action-soft hover:text-brand-action',
        ].join(' ')}
      >
        <ListTree size={17} strokeWidth={1.8} />

        <span className="hidden sm:inline">Список</span>
      </button>
    </div>
  );
}

type SearchResultsProps = {
  query: string;
  results: TreeSearchResult[];
  isSearching: boolean;

  onSelect: (partner: TreeSearchResult) => void | Promise<void>;
};

function SearchResults({
  query,
  results,
  isSearching,
  onSelect,
}: SearchResultsProps) {
  useTranslation();
  return (
    <div className="absolute left-0 right-0 top-[calc(100%+8px)] overflow-hidden rounded-xl border border-default-200 bg-white shadow-lg">
      {isSearching ? (
        <div className="px-4 py-5 text-center text-sm text-default-400">
          {i18n.t('ui.searchingPartners')}
        </div>
      ) : results.length > 0 ? (
        <div className="max-h-[320px] overflow-y-auto p-1.5">
          {results.map((partner) => (
            <SearchResultItem
              key={partner.publicId}
              partner={partner}
              onSelect={onSelect}
            />
          ))}
        </div>
      ) : (
        <div className="px-4 py-5 text-center">
          <p className="text-sm font-medium text-default-600">
            {i18n.t('ui.noPartners')}
          </p>

          <p className="mt-1 text-xs text-default-400">
            {i18n.t('office.tree.searchEmpty', { query })}
          </p>
        </div>
      )}
    </div>
  );
}

type SearchResultItemProps = {
  partner: TreeSearchResult;

  onSelect: (partner: TreeSearchResult) => void | Promise<void>;
};

function SearchResultItem({ partner, onSelect }: SearchResultItemProps) {
  useTranslation();
  const fullName = `${partner.firstName} ${partner.lastName}`.trim();

  const initials =
    `${partner.firstName.charAt(0)}${partner.lastName.charAt(0)}`.toUpperCase();

  return (
    <button
      type="button"
      onClick={() => {
        void onSelect(partner);
      }}
      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-150 hover:bg-brand-action-soft focus-visible:bg-brand-action-soft focus-visible:outline-none"
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-action-soft text-xs font-semibold text-brand-action">
        {initials || <UserRound size={17} strokeWidth={1.8} />}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-default-800">
          {fullName}
        </span>

        <span className="mt-0.5 block text-xs text-default-400">
          ID: {partner.publicId}
        </span>
      </span>
    </button>
  );
}
