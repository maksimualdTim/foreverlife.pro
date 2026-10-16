import { normalizeTreeNode } from '../lib/normalize-tree';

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

export async function getAvailableTreePartners(
  query = '',
  page = 1,
): Promise<
  TreeSearchResponse & { meta: { current_page: number; last_page: number } }
> {
  const params = new URLSearchParams({
    q: query,
    page: String(page),
    per_page: '30',
  });
  return getJson(`/office/tree/available?${params.toString()}`);
}

export async function placeTreePartner(
  target: TreePlacementTarget,
  partnerPublicId: string,
): Promise<PartnerTreeNode> {
  const csrf =
    document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
      ?.content ?? '';
  const response = await fetch('/office/tree/placements', {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-CSRF-TOKEN': csrf,
    },
    body: JSON.stringify({
      partner_public_id: partnerPublicId,
      parent_public_id: target.parentPublicId,
      side: target.side,
    }),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message ?? 'Placement failed');
  return normalizeTreeNode(payload.tree);
}
