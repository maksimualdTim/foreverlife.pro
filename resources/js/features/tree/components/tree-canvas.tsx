import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { Minus, Plus, LocateFixed } from 'lucide-react';
import Tree, {
  type RawNodeDatum,
  type RenderCustomNodeElementFn,
} from 'react-d3-tree';

import type {
  BinaryTreeSlot,
  EmptyTreeSlot as EmptyTreeSlotType,
  PartnerTreeNode,
  TreePlacementTarget,
} from '../types';
import { TreeNodeView } from './tree-node-view';
import { EmptyTreeSlot } from './empty-tree-slot';
import { TreeMobileList } from './tree-mobile-list';

const NODE_SIZE = {
  x: 380,
  y: 250,
};

const SEPARATION = {
  siblings: 1,
  nonSiblings: 1.15,
};

const SCALE_EXTENT = {
  min: 0.35,
  max: 2,
};

const INITIAL_ROOT_Y = 140;

type TreeCanvasProps = {
  rootNode: PartnerTreeNode;

  onToggleNode: (nodeId: string) => void | Promise<void>;

  onPartnerDetails: (node: PartnerTreeNode) => void;

  onAddPartner: (target: TreePlacementTarget) => void;
};

type PartnerCanvasDatum = RawNodeDatum & {
  meta: {
    type: 'partner';
    node: PartnerTreeNode;
  };

  children?: CanvasDatum[];
};

type EmptyCanvasDatum = RawNodeDatum & {
  meta: {
    type: 'empty';
    slot: EmptyTreeSlotType;
  };
};

type CanvasDatum = PartnerCanvasDatum | EmptyCanvasDatum;

function getSideOrder(slot: BinaryTreeSlot): number {
  return slot.side === 'left' ? 0 : 1;
}

function createEmptyDatum(slot: EmptyTreeSlotType): EmptyCanvasDatum {
  return {
    name: slot.side === 'left' ? i18n.t('ui.addLeft') : i18n.t('ui.addRight'),

    meta: {
      type: 'empty',
      slot,
    },
  };
}

function createPartnerDatum(node: PartnerTreeNode): PartnerCanvasDatum {
  const slots = [...node.children].sort(
    (a, b) => getSideOrder(a) - getSideOrder(b),
  );

  const children = node.isExpanded
    ? slots.map((slot): CanvasDatum => {
        if (slot.type === 'empty') {
          return createEmptyDatum(slot);
        }

        return createPartnerDatum(slot.node);
      })
    : [];

  return {
    name: `${node.firstName} ${node.lastName}`.trim(),

    meta: {
      type: 'partner',
      node,
    },

    children,
  };
}

export function TreeCanvas({
  rootNode,
  onToggleNode,
  onPartnerDetails,
  onAddPartner,
}: TreeCanvasProps) {
  const { t } = useTranslation();
  const [zoom, setZoom] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  const [translate, setTranslate] = useState({
    x: 0,
    y: INITIAL_ROOT_Y,
  });

  const treeData = useMemo<PartnerCanvasDatum>(
    () => createPartnerDatum(rootNode),
    [rootNode, i18n.language],
  );

  const centerTree = useCallback(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const { width } = container.getBoundingClientRect();

    const fittedZoom = Math.max(
      SCALE_EXTENT.min,
      Math.min(1, (width - 32) / 650),
    );
    setZoom(fittedZoom);
    setTranslate({
      x: width / 2 - 80 * fittedZoom,
      y: width < 640 ? 100 : INITIAL_ROOT_Y,
    });
  }, []);

  useLayoutEffect(() => {
    centerTree();
  }, [centerTree, rootNode.publicId]);

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const observer = new ResizeObserver(() => {
      centerTree();
    });

    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [centerTree]);

  const renderCustomNode = useCallback<RenderCustomNodeElementFn>(
    ({ nodeDatum }) => {
      const datum = nodeDatum as unknown as CanvasDatum;

      if (datum.meta.type === 'empty') {
        const slot = datum.meta.slot;

        return (
          <EmptyTreeSlot
            slot={slot}
            onAdd={() => {
              onAddPartner({
                parentPublicId: slot.parentPublicId,
                side: slot.side,
              });
            }}
          />
        );
      }

      const node = datum.meta.node;

      return (
        <TreeNodeView
          node={node}
          onToggle={() => {
            void onToggleNode(node.publicId);
          }}
          onDetails={() => {
            onPartnerDetails(node);
          }}
        />
      );
    },
    [onAddPartner, onPartnerDetails, onToggleNode],
  );

  return (
    <>
      <div className="p-4 lg:hidden">
        <TreeMobileList
          node={rootNode}
          onToggle={onToggleNode}
          onDetails={onPartnerDetails}
          onAdd={onAddPartner}
        />
      </div>
      <div
        ref={containerRef}
        className="relative hidden h-[calc(100vh-260px)] min-h-[620px] w-full overflow-hidden bg-default-50/20 lg:block"
      >
        <div className="absolute right-3 top-3 z-10 flex gap-1 rounded-lg border border-default-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            aria-label={t('office.tree.zoomOut')}
            onClick={() =>
              setZoom((value) => Math.max(SCALE_EXTENT.min, value - 0.15))
            }
            className="flex size-9 items-center justify-center rounded-md hover:bg-default-100"
          >
            <Minus size={17} />
          </button>
          <button
            type="button"
            aria-label={t('office.tree.zoomIn')}
            onClick={() =>
              setZoom((value) => Math.min(SCALE_EXTENT.max, value + 0.15))
            }
            className="flex size-9 items-center justify-center rounded-md hover:bg-default-100"
          >
            <Plus size={17} />
          </button>
          <button
            type="button"
            aria-label={t('office.tree.resetView')}
            onClick={centerTree}
            className="flex size-9 items-center justify-center rounded-md hover:bg-default-100"
          >
            <LocateFixed size={17} />
          </button>
        </div>
        <p className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-md bg-white/90 px-2 py-1 text-xs text-muted">
          {t('office.tree.gesture')}
        </p>
        <Tree
          data={treeData}
          translate={translate}
          orientation="vertical"
          pathFunc="straight"
          nodeSize={NODE_SIZE}
          separation={SEPARATION}
          scaleExtent={SCALE_EXTENT}
          zoom={zoom}
          onUpdate={({ zoom: currentZoom }) => setZoom(currentZoom)}
          collapsible={false}
          zoomable
          draggable
          renderCustomNodeElement={renderCustomNode}
          pathClassFunc={() => 'tree-connection'}
        />
      </div>
    </>
  );
}
