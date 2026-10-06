import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import type { KeyboardEvent, MouseEvent } from 'react';

import type { EmptyTreeSlot as EmptyTreeSlotType } from '../types';

type EmptyTreeSlotProps = {
  slot: EmptyTreeSlotType;
  onAdd: () => void;
};

export function EmptyTreeSlot({ slot, onAdd }: EmptyTreeSlotProps) {
  useTranslation();
  const sideLabel =
    slot.side === 'left' ? i18n.t('ui.addLeft') : i18n.t('ui.addRight');

  const handleClick = (event: MouseEvent<SVGGElement>) => {
    event.stopPropagation();

    onAdd();
  };

  const handleKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    onAdd();
  };

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`${sideLabel}. ${i18n.t('ui.emptyBranch')}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      stroke="none"
      className="group cursor-pointer outline-none"
    >
      <title>
        {sideLabel} — {i18n.t('ui.emptyBranchLower')}
      </title>

      {/* Hover area */}
      <rect
        x={-38}
        y={-38}
        width={235}
        height={76}
        rx={18}
        className="fill-transparent transition-colors duration-200 group-hover:fill-brand-teal/5"
      />

      {/* Add button background */}
      <circle
        cx={0}
        cy={0}
        r={27}
        className="fill-brand-teal transition-all duration-200 group-hover:fill-brand-teal group-hover:scale-105"
      />

      {/* Subtle outer ring */}
      <circle
        cx={0}
        cy={0}
        r={32}
        className="fill-none stroke-brand-teal/15 transition-all duration-200 group-hover:stroke-brand-teal/30"
        strokeWidth={2}
      />

      {/* Plus horizontal line */}
      <line
        x1={-7}
        y1={0}
        x2={7}
        y2={0}
        className="pointer-events-none stroke-white"
        strokeWidth={2.2}
        strokeLinecap="round"
      />

      {/* Plus vertical line */}
      <line
        x1={0}
        y1={-7}
        x2={0}
        y2={7}
        className="pointer-events-none stroke-white"
        strokeWidth={2.2}
        strokeLinecap="round"
      />

      {/* Main label */}
      <text
        x={44}
        y={-5}
        stroke="none"
        className="pointer-events-none fill-brand-teal text-[13px] font-semibold"
      >
        {sideLabel}
      </text>

      {/* Secondary label */}
      <text
        x={44}
        y={15}
        stroke="none"
        className="pointer-events-none fill-default-400 text-[11px] font-medium"
      >
        {i18n.t('ui.emptyBranch')}
      </text>
    </g>
  );
}
