import { useEffect, useState } from 'react';

import useSWR from 'swr';

import { getPersonalPartners } from '../api/personal-partners';

const DEFAULT_PER_PAGE = 10;

const SEARCH_DELAY = 300;

export function usePersonalPartners(perPage = DEFAULT_PER_PAGE) {
  const [page, setPage] = useState(1);

  const [query, setQuery] = useState('');

  const [debouncedQuery, setDebouncedQuery] = useState('');

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedQuery(query.trim());

      setPage(1);
    }, SEARCH_DELAY);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [query]);

  const {
    data,
    error,

    isLoading,
    isValidating,

    mutate,
  } = useSWR(
    ['personal-partners', page, perPage, debouncedQuery] as const,

    ([, currentPage, currentPerPage, currentQuery]) =>
      getPersonalPartners({
        page: currentPage,

        perPage: currentPerPage,

        query: currentQuery || undefined,
      }),

    {
      keepPreviousData: true,

      revalidateOnFocus: false,

      shouldRetryOnError: false,
    },
  );

  const clearSearch = () => {
    setQuery('');

    setDebouncedQuery('');

    setPage(1);
  };

  return {
    partners: data?.items ?? [],

    total: data?.total ?? 0,

    totalPages: data?.totalPages ?? 0,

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
  };
}
