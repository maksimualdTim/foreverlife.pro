import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';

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
    name: slot.side === 'left' ? 'Добавить слева' : 'Добавить справа',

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
  const containerRef = useRef<HTMLDivElement>(null);

  const [translate, setTranslate] = useState({
    x: 0,
    y: INITIAL_ROOT_Y,
  });

  const treeData = useMemo<PartnerCanvasDatum>(
    () => createPartnerDatum(rootNode),
    [rootNode],
  );

  const centerTree = useCallback(() => {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const { width } = container.getBoundingClientRect();

    setTranslate({
      x: width / 2,
      y: INITIAL_ROOT_Y,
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
    <div
      ref={containerRef}
      className="
        relative
        h-[calc(100vh-260px)]
        min-h-[720px]
        w-full
        overflow-hidden
        bg-default-50/20

        [&_.tree-connection]:fill-none
        [&_.tree-connection]:stroke-brand-action/20
        [&_.tree-connection]:stroke-[1.5px]
      "
    >
      <Tree
        data={treeData}
        translate={translate}
        orientation="vertical"
        pathFunc="straight"
        nodeSize={NODE_SIZE}
        separation={SEPARATION}
        scaleExtent={SCALE_EXTENT}
        zoom={1}
        collapsible={false}
        zoomable
        draggable
        renderCustomNodeElement={renderCustomNode}
        pathClassFunc={() => 'tree-connection'}
      />
    </div>
  );
}
