import type { TransferRecipientResponse } from '../types';
export async function searchRecipients(
  query: string,
  signal: AbortSignal,
): Promise<TransferRecipientResponse> {
  const params = new URLSearchParams({ q: query });
  const response = await fetch(`/office/balance/recipients?${params}`, {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!response.ok)
    throw new Error(`Recipient search failed: ${response.status}`);
  return response.json();
}
