export type SponsorSearchItem = {
  id: number;

  publicId: string;

  firstName: string;
  lastName: string;

  phone: string;

  market:
    | 'UZ'
    | 'KZ';
};

type SponsorResponse = {
  data: SponsorSearchItem[];
};

export async function searchSponsors(
  search: string,
  signal?: AbortSignal,
): Promise<SponsorSearchItem[]> {
  const params =
    new URLSearchParams({
      search,
    });

  const response =
    await fetch(
      `/register/sponsors?${params.toString()}`,
      {
        credentials:
          'same-origin',

        headers: {
          Accept:
            'application/json',
        },

        signal,
      },
    );

  if (!response.ok) {
    throw new Error(
      `Sponsor search failed: ${response.status}`,
    );
  }

  const payload =
    await response.json() as SponsorResponse;

  return payload.data;
}