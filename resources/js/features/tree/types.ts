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
