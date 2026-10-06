import { useEffect, useState } from 'react';
import { searchRecipients } from '../api/recipients';
import type { TransferRecipient } from '../types';

export function useRecipientSearch(query: string, enabled: boolean) {
  const [results, setResults] = useState<TransferRecipient[]>([]);
  const [searching, setSearching] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setResults([]);
    setFailed(false);
    setSearching(false);
    const search = query.trim();
    if (!enabled || search.length < 2) return;
    const controller = new AbortController();
    setSearching(true);
    const timeout = window.setTimeout(async () => {
      try {
        const payload = await searchRecipients(search, controller.signal);
        if (!controller.signal.aborted) setResults(payload.data);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 300);
    return () => {
      controller.abort();
      window.clearTimeout(timeout);
    };
  }, [query, enabled]);
  return { results, searching, failed };
}
