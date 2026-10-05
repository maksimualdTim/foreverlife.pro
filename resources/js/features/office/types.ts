export type UserRole =
  | 'partner'
  //   | 'accountant'
  //   | 'manager'
  //   | 'storekeeper'
  | 'admin';

export type OfficeRole = 'partner' | 'admin';

export type CurrentUser = {
  id: number;

  publicId: string | null;

  firstName: string;
  lastName: string;

  phone: string | null;

  role: UserRole;
};

export type SharedPageProps = {
  auth: {
    user: CurrentUser | null;
  };
};
