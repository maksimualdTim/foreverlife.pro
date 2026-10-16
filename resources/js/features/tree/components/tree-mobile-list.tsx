import { ChevronDown, ChevronRight, Info, Plus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { PartnerTreeNode, TreePlacementTarget } from '../types';

type Props = {
  node: PartnerTreeNode;
  onToggle: (id: string) => void | Promise<void>;
  onDetails: (node: PartnerTreeNode) => void;
  onAdd: (target: TreePlacementTarget) => void;
};

export function TreeMobileList({ node, onToggle, onDetails, onAdd }: Props) {
  const { t } = useTranslation();
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 rounded-lg border border-default-200 bg-white p-3">
        <button
          type="button"
          onClick={() => void onToggle(node.publicId)}
          aria-expanded={node.isExpanded}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          {node.isExpanded ? (
            <ChevronDown size={16} className="shrink-0 text-brand-purple" />
          ) : (
            <ChevronRight size={16} className="shrink-0 text-brand-purple" />
          )}
          <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-action-soft text-xs font-semibold text-brand-action">
            {node.firstName.charAt(0)}
            {node.lastName.charAt(0)}
            <span
              role="img"
              aria-label={t(
                node.activity?.is_active
                  ? 'commerce.active'
                  : 'commerce.inactive',
              )}
              className={`absolute bottom-0 right-0 size-3 rounded-full border-2 border-white ${node.activity?.is_active ? 'bg-green-500' : 'bg-gray-400'}`}
            />
          </span>
          <span className="min-w-0">
            <span className="block break-words text-sm font-semibold">
              {node.firstName} {node.lastName}
            </span>
            <span className="mt-1 block text-xs text-muted">
              ID {node.publicId}
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => onDetails(node)}
          aria-label={t('office.tree.information', {
            name: `${node.firstName} ${node.lastName}`.trim(),
          })}
          className="flex size-9 shrink-0 items-center justify-center rounded-md text-brand-purple hover:bg-brand-action-soft"
        >
          <Info size={17} />
        </button>
      </div>
      {node.isExpanded &&
        node.children.map((slot) => (
          <div key={slot.side} className="ml-3 border-l border-brand-gold pl-3">
            <p className="mb-2 text-xs font-medium text-muted">
              {t(slot.side === 'left' ? 'ui.leftBranch' : 'ui.rightBranch')}
            </p>
            {slot.type === 'partner' ? (
              <TreeMobileList
                node={slot.node}
                onToggle={onToggle}
                onDetails={onDetails}
                onAdd={onAdd}
              />
            ) : (
              <button
                type="button"
                onClick={() =>
                  onAdd({
                    parentPublicId: slot.parentPublicId,
                    side: slot.side,
                  })
                }
                className="flex w-full items-center gap-2 rounded-lg border border-dashed border-default-300 bg-white p-3 text-left text-xs text-brand-purple"
              >
                <Plus size={16} />
                {t(slot.side === 'left' ? 'ui.addLeft' : 'ui.addRight')}
              </button>
            )}
          </div>
        ))}
    </div>
  );
}
