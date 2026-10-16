import type { TreeActivity, RankVolumes } from '../types';
import type { PartnerStatus } from '@/features/partner-status/types';

export type TreeApiPosition = 'left' | 'right';

export type TreeApiChild = {
  position: TreeApiPosition;

  node: TreeApiNode | null;
};

export type TreeApiNode = {
  publicId: string;

  firstName: string;
  lastName: string;

  sponsorPublicId: string | null;

  leftBranchPublicId: string | null;

  rightBranchPublicId: string | null;

  /*
   * Laravel/PostgreSQL NUMERIC may arrive
   * as either number or string.
   *
   * normalizeTreeNode always converts these
   * to number for the UI.
   */
  leftVolume: number | string;

  rightVolume: number | string;

  packageName: string | null;
  activity?: TreeActivity;
  rankVolumes?: RankVolumes;

  registeredAt: string | null;

  status: PartnerStatus;

  isExpanded: boolean;

  children: TreeApiChild[];
};
