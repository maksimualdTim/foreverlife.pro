import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import type { KeyboardEvent, MouseEvent } from 'react';
import type { PartnerTreeNode } from '../types';
import getStatusIconUrl from '../lib/get-status-icon-url';

type TreeNodeViewProps = {
  node: PartnerTreeNode;
  onToggle: () => void;
  onDetails: () => void;
};

const AVATAR_RADIUS = 28;

const LABEL_X = 44;
const LABEL_WIDTH = 150;

const NODE_WIDTH = 270;
const NODE_HEIGHT = 94;

const TOGGLE_Y = 61;

function getFullName(node: PartnerTreeNode): string {
  return `${node.firstName} ${node.lastName}`.trim();
}

export function TreeNodeView({ node, onToggle, onDetails }: TreeNodeViewProps) {
  useTranslation();
  const fullName = getFullName(node);
  const statusIconUrl = getStatusIconUrl(node.status.code);

  const handleNodeClick = (event: MouseEvent<SVGGElement>) => {
    event.stopPropagation();

    onToggle();
  };

  const handleNodeKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    onToggle();
  };

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${fullName}, ID ${node.publicId}`}
      onClick={handleNodeClick}
      onKeyDown={handleNodeKeyDown}
      stroke="none"
      className="group cursor-pointer outline-none"
    >
      <title>
        {fullName} — ID: {node.publicId} ·{' '}
        {i18n.t(
          node.activity?.is_active ? 'commerce.active' : 'commerce.inactive',
        )}
      </title>

      {/* Click / hover area */}
      <rect
        x={-40}
        y={-47}
        width={NODE_WIDTH}
        height={NODE_HEIGHT}
        rx={16}
        fill="transparent"
        stroke="none"
        className="transition-colors duration-200 group-hover:fill-brand-action-soft/70"
      />

      {/* Avatar background */}
      <circle
        cx={0}
        cy={0}
        r={AVATAR_RADIUS}
        stroke="none"
        className="fill-brand-action-soft transition-colors duration-200 group-hover:fill-brand-action-soft"
      />

      {/* Avatar head */}
      <circle
        cx={0}
        cy={-7}
        r={8}
        stroke="none"
        className="fill-brand-action/60"
      />

      {/* Avatar body */}
      <path
        d="
          M -16 17
          C -15 7, -8 2, 0 2
          C 8 2, 15 7, 16 17
          Z
        "
        stroke="none"
        className="fill-brand-action/60"
      />

      <circle
        cx={20}
        cy={20}
        r={7}
        stroke="white"
        strokeWidth={2}
        className={
          node.activity?.is_active ? 'fill-green-500' : 'fill-gray-400'
        }
      >
        <title>
          {i18n.t(
            node.activity?.is_active ? 'commerce.active' : 'commerce.inactive',
          )}
        </title>
      </circle>
      {/* Status */}
      {statusIconUrl ? (
        <image
          href={statusIconUrl}
          x={-35}
          y={-35}
          width={22}
          height={22}
          preserveAspectRatio="xMidYMid meet"
          pointerEvents="none"
        />
      ) : null}

      <foreignObject
        x={LABEL_X}
        y={-31}
        width={LABEL_WIDTH}
        height={62}
        pointerEvents="none"
      >
        <div className="flex h-full flex-col justify-center">
          <div
            className="line-clamp-2 break-words text-[14px] font-semibold leading-[18px] text-brand-action"
            title={fullName}
          >
            {fullName}
          </div>

          <div className="mt-1 text-[12px] font-normal leading-4 text-default-500">
            ID: {node.publicId}
          </div>
        </div>
      </foreignObject>

      {/* Info button */}
      <g
        role="button"
        tabIndex={0}
        aria-label={i18n.t('office.tree.information', { name: fullName })}
        transform="translate(208 -10)"
        stroke="none"
        onClick={(event) => {
          event.stopPropagation();

          onDetails();
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' && event.key !== ' ') {
            return;
          }

          event.preventDefault();
          event.stopPropagation();

          onDetails();
        }}
        className="cursor-pointer outline-none"
      >
        <circle
          r={11}
          stroke="none"
          className="fill-brand-action-soft transition-colors duration-150 hover:fill-brand-action/15"
        />

        <circle
          r={6.5}
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          className="text-brand-action"
        />

        <text
          x={0}
          y={3.3}
          textAnchor="middle"
          stroke="none"
          className="pointer-events-none fill-brand-action text-[8px] font-semibold"
        >
          i
        </text>
      </g>

      {/* Collapse / expand */}
      <g
        role="button"
        tabIndex={0}
        transform={`translate(0 ${TOGGLE_Y})`}
        aria-label={i18n.t(
          node.isExpanded ? 'office.tree.collapse' : 'office.tree.expand',
        )}
        stroke="none"
        onClick={(event) => {
          event.stopPropagation();

          onToggle();
        }}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' && event.key !== ' ') {
            return;
          }

          event.preventDefault();
          event.stopPropagation();

          onToggle();
        }}
        className="cursor-pointer outline-none"
      >
        <circle
          r={10}
          stroke="none"
          className="fill-brand-action transition-colors duration-200 hover:fill-brand-action-hover"
        />

        <line
          x1={-4}
          y1={0}
          x2={4}
          y2={0}
          stroke="white"
          strokeWidth={1.8}
          strokeLinecap="round"
        />

        {!node.isExpanded && (
          <line
            x1={0}
            y1={-4}
            x2={0}
            y2={4}
            stroke="white"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        )}
      </g>
    </g>
  );
}
