import i18n from '@/i18n';
import type {
  BinaryTreeSlot,
  EmptyTreeSlot,
  PartnerTreeNode,
  TreeSearchResult,
  TreeSide,
} from '../types';

import type { TreeApiNode } from '../api/types';

const SIDES = ['left', 'right'] as const;

export function createEmptySlot(
  parentPublicId: string,
  side: TreeSide,
): EmptyTreeSlot {
  return {
    type: 'empty',

    parentPublicId,

    side,
  };
}

export function createEmptySlots(parentPublicId: string): BinaryTreeSlot[] {
  return [
    createEmptySlot(parentPublicId, 'left'),

    createEmptySlot(parentPublicId, 'right'),
  ];
}

export function normalizeTreeNode(node: TreeApiNode): PartnerTreeNode {
  /*
   * Go/Laravel contract:
   *
   * isExpanded=true means that children for this
   * node were actually resolved by backend.
   *
   * isExpanded=false at the requested depth boundary
   * means we do NOT know yet whether slots are empty.
   */
  const childrenLoaded = node.isExpanded;

  let children: BinaryTreeSlot[] = [];

  if (childrenLoaded) {
    children = SIDES.map((side): BinaryTreeSlot => {
      const child = node.children.find((item) => item.position === side);

      if (!child?.node) {
        return createEmptySlot(node.publicId, side);
      }

      return {
        type: 'partner',

        side,

        node: normalizeTreeNode(child.node),
      };
    });
  }

  return {
    publicId: node.publicId,

    firstName: node.firstName,

    lastName: node.lastName,

    sponsorPublicId: node.sponsorPublicId,

    leftBranchPublicId: node.leftBranchPublicId,

    rightBranchPublicId: node.rightBranchPublicId,

    leftVolume: Number(node.leftVolume),

    rightVolume: Number(node.rightVolume),

    packageName: node.packageName,

    registeredAt: node.registeredAt,

    status: node.status,

    isExpanded: node.isExpanded,

    childrenLoaded,

    children,
  };
}

export function findNode(
  root: PartnerTreeNode,
  publicId: string,
): PartnerTreeNode | null {
  if (root.publicId === publicId) {
    return root;
  }

  for (const slot of root.children) {
    if (slot.type === 'empty') {
      continue;
    }

    const found = findNode(slot.node, publicId);

    if (found) {
      return found;
    }
  }

  return null;
}

export function createPlacedPartnerNode(
  partner: TreeSearchResult,
): PartnerTreeNode {
  return {
    publicId: partner.publicId,

    firstName: partner.firstName,

    lastName: partner.lastName,

    sponsorPublicId: null,

    leftBranchPublicId: null,

    rightBranchPublicId: null,

    leftVolume: 0,
    rightVolume: 0,

    packageName: null,

    registeredAt: new Date().toISOString(),

    status: {
      code: 'none',
      name: i18n.t('office.status.ranks.none'),
    },

    isExpanded: true,

    childrenLoaded: true,

    children: createEmptySlots(partner.publicId),
  };
}
