export type PartnerStatusCode =
  | 'none'
  | 'partner'
  | 'leader'
  | 'bronze'
  | 'silver'
  | 'gold'
  | 'platinum'
  | 'ruby'
  | 'emerald'
  | 'brilliant'
  | 'prime';

export type PartnerStatus = {
  code: PartnerStatusCode;
  name: string;
};
