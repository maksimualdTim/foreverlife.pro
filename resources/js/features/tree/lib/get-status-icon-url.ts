import { PARTNER_STATUS_ICONS } from '@/features/partner-status/constants';

import type { PartnerStatusCode } from '@/features/partner-status/types';

export default function getStatusIconUrl(
  code: PartnerStatusCode,
): string | null {
  return code === 'none' ? null : PARTNER_STATUS_ICONS[code];
}
