import type {
  PersonalPartnersParams,
  PersonalPartnersResponse,
} from '../types';

export async function getPersonalPartners({
  page,
  perPage,
  query = '',
}: PersonalPartnersParams): Promise<PersonalPartnersResponse> {
  const params = new URLSearchParams({
    page: String(page),

    per_page: String(perPage),
  });

  const normalizedQuery = query.trim();

  if (normalizedQuery) {
    params.set('q', normalizedQuery);
  }

  const response = await fetch(`/office/partners/data?${params.toString()}`, {
    headers: {
      Accept: 'application/json',
    },

    credentials: 'same-origin',
  });

  if (!response.ok) {
    throw new Error(`Failed to load personal partners: ${response.status}`);
  }

  return response.json();
}
