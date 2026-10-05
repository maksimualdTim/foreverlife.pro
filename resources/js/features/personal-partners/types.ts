export type PersonalPartner = {
  publicId: string;

  firstName: string;
  lastName: string;

  registeredAt: string;
};

export type PersonalPartnersParams = {
  page: number;

  perPage: number;

  query?: string;
};

export type PersonalPartnersResponse = {
  items: PersonalPartner[];

  total: number;

  page: number;

  perPage: number;

  totalPages: number;
};
