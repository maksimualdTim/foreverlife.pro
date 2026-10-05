import {
  createPlacedPartnerNode,
  normalizeTreeNode,
} from '../lib/normalize-tree';

import type {
  PartnerTreeNode,
  TreePlacementTarget,
  TreeSearchResult,
} from '../types';

import type { TreeApiNode } from './types';

type TreeResponse = {
  tree: TreeApiNode;
};

type TreeSearchResponse = {
  items: TreeSearchResult[];
};

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Accept: 'application/json',
    },

    credentials: 'same-origin',
  });

  if (!response.ok) {
    throw new Error(`Tree request failed: ${response.status}`);
  }

  return response.json();
}

export async function getTree(
  publicId: string,
  depth = 3,
): Promise<PartnerTreeNode> {
  const query = new URLSearchParams({
    public_id: publicId,

    depth: String(depth),
  });

  const response = await getJson<TreeResponse>(
    `/office/tree/subtree?${query.toString()}`,
  );

  return normalizeTreeNode(response.tree);
}

export async function searchTreePartners(
  query: string,
): Promise<TreeSearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    limit: '20',
  });

  const response = await getJson<TreeSearchResponse>(
    `/office/tree/search?${params.toString()}`,
  );

  return response.items;
}

/*
 * Placement remains temporary mock.
 *
 * The supplied Go tree service contains no
 * placement command yet.
 */
let mockAvailablePartners: TreeSearchResult[] = [
  {
    publicId: 'DL70PQ01',

    firstName: 'Дилшод',

    lastName: 'Рахимов',
  },
  {
    publicId: 'MD80RS02',

    firstName: 'Мадина',

    lastName: 'Хасанова',
  },
  {
    publicId: 'TM90TU03',

    firstName: 'Темур',

    lastName: 'Назаров',
  },
];

export async function getAvailableTreePartners(): Promise<TreeSearchResult[]> {
  return mockAvailablePartners.map((partner) => ({
    ...partner,
  }));
}

export async function placeTreePartner(
  target: TreePlacementTarget,
  partnerPublicId: string,
): Promise<PartnerTreeNode> {
  const partner = mockAvailablePartners.find(
    (item) => item.publicId === partnerPublicId,
  );

  if (!partner) {
    throw new Error('Partner is not available for placement');
  }

  await new Promise<void>((resolve) => {
    window.setTimeout(resolve, 500);
  });

  mockAvailablePartners = mockAvailablePartners.filter(
    (item) => item.publicId !== partnerPublicId,
  );

  return createPlacedPartnerNode(partner);
}
