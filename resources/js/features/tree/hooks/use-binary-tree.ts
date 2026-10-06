import i18n from '@/i18n';
import { useCallback, useEffect, useRef, useState } from 'react';

import type {
  BinaryTreeSlot,
  PartnerTreeNode,
  TreePlacementTarget,
  TreeSearchResult,
} from '../types';

import {
  getAvailableTreePartners,
  getTree,
  placeTreePartner,
  searchTreePartners,
} from '../api/tree';

import { createEmptySlots, findNode } from '../lib/normalize-tree';

function updateNode(
  node: PartnerTreeNode,
  nodeId: string,
  updater: (node: PartnerTreeNode) => PartnerTreeNode,
): PartnerTreeNode {
  if (node.publicId === nodeId) {
    return updater(node);
  }

  return {
    ...node,

    children: node.children.map((slot): BinaryTreeSlot => {
      if (slot.type === 'empty') {
        return slot;
      }

      return {
        ...slot,

        node: updateNode(slot.node, nodeId, updater),
      };
    }),
  };
}

function replaceEmptySlot(
  node: PartnerTreeNode,

  target: TreePlacementTarget,

  partner: PartnerTreeNode,
): PartnerTreeNode {
  if (node.publicId === target.parentPublicId) {
    const children = node.children.map((slot): BinaryTreeSlot => {
      if (slot.side !== target.side || slot.type !== 'empty') {
        return slot;
      }

      return {
        type: 'partner',

        side: target.side,

        node: partner,
      };
    });

    return {
      ...node,

      leftBranchPublicId:
        target.side === 'left' ? partner.publicId : node.leftBranchPublicId,

      rightBranchPublicId:
        target.side === 'right' ? partner.publicId : node.rightBranchPublicId,

      children,
    };
  }

  return {
    ...node,

    children: node.children.map((slot): BinaryTreeSlot => {
      if (slot.type === 'empty') {
        return slot;
      }

      return {
        ...slot,

        node: replaceEmptySlot(slot.node, target, partner),
      };
    }),
  };
}

export function useBinaryTree(currentUserPublicId: string) {
  const [rootNode, setRootNode] = useState<PartnerTreeNode | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [selectedPartner, setSelectedPartner] =
    useState<PartnerTreeNode | null>(null);

  const [placementTarget, setPlacementTarget] =
    useState<TreePlacementTarget | null>(null);

  const [availablePartners, setAvailablePartners] = useState<
    TreeSearchResult[]
  >([]);

  const [isPlacingPartner, setIsPlacingPartner] = useState(false);

  const [searchResults, setSearchResults] = useState<TreeSearchResult[]>([]);

  const [isSearching, setIsSearching] = useState(false);

  const [currentRootId, setCurrentRootId] = useState(currentUserPublicId);

  const treeRequestId = useRef(0);

  const searchRequestId = useRef(0);

  const loadingNodeIdsRef = useRef<Set<string>>(new Set());

  const loadTree = useCallback(async (rootId: string) => {
    const requestId = ++treeRequestId.current;

    setIsLoading(true);
    setError(null);

    try {
      const tree = await getTree(rootId);

      if (requestId !== treeRequestId.current) {
        return;
      }

      setRootNode(tree);

      setCurrentRootId(rootId);
    } catch {
      if (requestId !== treeRequestId.current) {
        return;
      }

      setError(i18n.t('ui.treeLoadError'));
    } finally {
      if (requestId === treeRequestId.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!currentUserPublicId) {
      return;
    }

    void loadTree(currentUserPublicId);
  }, [currentUserPublicId, loadTree]);

  const searchPartners = useCallback(async (query: string) => {
    const normalized = query.trim();

    if (!normalized) {
      searchRequestId.current += 1;

      setSearchResults([]);

      setIsSearching(false);

      return;
    }

    const requestId = ++searchRequestId.current;

    setIsSearching(true);

    try {
      const results = await searchTreePartners(normalized);

      if (requestId !== searchRequestId.current) {
        return;
      }

      setSearchResults(results);
    } finally {
      if (requestId === searchRequestId.current) {
        setIsSearching(false);
      }
    }
  }, []);

  const selectRoot = useCallback(
    async (partner: TreeSearchResult) => {
      setSearchResults([]);

      await loadTree(partner.publicId);
    },
    [loadTree],
  );

  const resetToMyTree = useCallback(async () => {
    setSearchResults([]);

    await loadTree(currentUserPublicId);
  }, [currentUserPublicId, loadTree]);

  const toggleNode = useCallback(
    async (nodeId: string) => {
      const currentRoot = rootNode;

      if (!currentRoot) {
        return;
      }

      const node = findNode(currentRoot, nodeId);

      if (!node) {
        return;
      }

      /*
       * Already expanded:
       * collapse is local only.
       */
      if (node.isExpanded) {
        setRootNode((current) => {
          if (!current) {
            return current;
          }

          return updateNode(current, nodeId, (currentNode) => ({
            ...currentNode,

            isExpanded: false,
          }));
        });

        return;
      }

      /*
       * Already loaded:
       * reopen without request.
       */
      if (node.childrenLoaded) {
        setRootNode((current) => {
          if (!current) {
            return current;
          }

          return updateNode(current, nodeId, (currentNode) => ({
            ...currentNode,

            isExpanded: true,
          }));
        });

        return;
      }

      /*
       * Backend metadata already proves
       * that this is a leaf.
       */
      if (!node.leftBranchPublicId && !node.rightBranchPublicId) {
        setRootNode((current) => {
          if (!current) {
            return current;
          }

          return updateNode(current, nodeId, (currentNode) => ({
            ...currentNode,

            isExpanded: true,

            childrenLoaded: true,

            children: createEmptySlots(currentNode.publicId),
          }));
        });

        return;
      }

      if (loadingNodeIdsRef.current.has(nodeId)) {
        return;
      }

      loadingNodeIdsRef.current.add(nodeId);

      try {
        const loadedNode = await getTree(nodeId, 1);

        setRootNode((current) => {
          if (!current) {
            return current;
          }

          return updateNode(current, nodeId, (currentNode) => ({
            ...currentNode,
            ...loadedNode,

            isExpanded: true,

            childrenLoaded: true,

            children: loadedNode.children,
          }));
        });
      } catch (error) {
        console.error('Failed to load tree node', error);
      } finally {
        loadingNodeIdsRef.current.delete(nodeId);
      }
    },
    [rootNode],
  );

  const openPartnerDetails = useCallback((partner: PartnerTreeNode) => {
    setSelectedPartner(partner);
  }, []);

  const closePartnerDetails = useCallback(() => {
    setSelectedPartner(null);
  }, []);

  const openPlacement = useCallback(async (target: TreePlacementTarget) => {
    setPlacementTarget(target);

    try {
      const partners = await getAvailableTreePartners();

      setAvailablePartners(partners);
    } catch {
      setAvailablePartners([]);
    }
  }, []);

  const closePlacement = useCallback(() => {
    if (isPlacingPartner) {
      return;
    }

    setPlacementTarget(null);
  }, [isPlacingPartner]);

  const placePartner = useCallback(
    async (
      target: TreePlacementTarget,

      partnerPublicId: string,
    ) => {
      setIsPlacingPartner(true);

      try {
        const placed = await placeTreePartner(target, partnerPublicId);

        setRootNode((current) => {
          if (!current) {
            return current;
          }

          return replaceEmptySlot(current, target, placed);
        });

        setAvailablePartners((current) =>
          current.filter((item) => item.publicId !== partnerPublicId),
        );

        setPlacementTarget(null);
      } finally {
        setIsPlacingPartner(false);
      }
    },
    [],
  );

  const isViewingOwnTree = currentRootId === currentUserPublicId;

  return {
    rootNode,

    currentRootId,

    isViewingOwnTree,

    isLoading,

    error,

    selectedPartner,

    placementTarget,

    availablePartners,

    isPlacingPartner,

    searchResults,

    isSearching,

    searchPartners,

    selectRoot,

    resetToMyTree,

    toggleNode,

    openPartnerDetails,

    closePartnerDetails,

    openPlacement,

    closePlacement,

    placePartner,
  };
}
