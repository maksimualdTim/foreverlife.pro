export type TreeActivity = {
  is_active: boolean;
  program: string;
  personal_pv: string;
  personal_pv_without_upgrade: string;
  left_pv: string;
  right_pv: string;
  left_pv_without_upgrade: string;
  right_pv_without_upgrade: string;
  expires_at: string | null;
  recalculated_at: string | null;
  matched_pv: string;
  period_start: string;
  period_end: string;
};
export type RankVolumes = Partial<
  Record<
    | 'left_volume_with_upgrade'
    | 'right_volume_with_upgrade'
    | 'left_volume_without_upgrade'
    | 'right_volume_without_upgrade',
    string
  >
>;
import { PartnerStatus } from '../partner-status/types';

export type TreeSide = 'left' | 'right';

export type EmptyTreeSlot = {
  type: 'empty';

  parentPublicId: string;

  side: TreeSide;
};

export type PartnerTreeSlot = {
  type: 'partner';

  side: TreeSide;

  node: PartnerTreeNode;
};

export type BinaryTreeSlot = EmptyTreeSlot | PartnerTreeSlot;

export type PartnerTreeNode = {
  publicId: string;

  firstName: string;
  lastName: string;

  sponsorPublicId: string | null;

  leftBranchPublicId: string | null;

  rightBranchPublicId: string | null;

  leftVolume: number;
  rightVolume: number;

  packageName: string | null;
  activity?: TreeActivity;
  rankVolumes?: RankVolumes;

  registeredAt: string | null;

  status: PartnerStatus;

  isExpanded: boolean;

  /**
   * Frontend-only.
   *
   * false means that null children from backend
   * must NOT yet be treated as empty binary slots.
   */
  childrenLoaded: boolean;

  children: BinaryTreeSlot[];
};

export type TreePlacementTarget = {
  parentPublicId: string;

  side: TreeSide;
};

export type TreeSearchResult = {
  publicId: string;

  firstName: string;
  lastName: string;
};

export type TreeViewMode = 'tree' | 'list';
