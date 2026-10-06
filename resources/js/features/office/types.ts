export type UserRole =
  'partner' | 'accountant' | 'manager' | 'storekeeper' | 'admin';
export type OfficeRole = UserRole;

export type CurrentUser = {
  id: number;

  publicId: string | null;

  firstName: string;
  lastName: string;

  phone: string | null;

  role: UserRole;
  market: string;
};

export type SharedPageProps = {
  locale: string;
  auth: {
    user: CurrentUser | null;
  };
};
