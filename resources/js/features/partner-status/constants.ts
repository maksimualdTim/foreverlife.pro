import { PartnerStatusCode } from './types';

export const PARTNER_STATUS_ICONS: Record<
  Exclude<PartnerStatusCode, 'none'>,
  string
> = {
  partner: '/statuses/partner.png',

  leader: '/statuses/leader.png',

  bronze: '/statuses/bronze.png',

  silver: '/statuses/silver.png',

  gold: '/statuses/gold.png',

  platinum: '/statuses/platinum.png',

  ruby: '/statuses/ruby.png',

  emerald: '/statuses/emerald.png',

  brilliant: '/statuses/brilliant.png',

  prime: '/statuses/prime.png',
};
