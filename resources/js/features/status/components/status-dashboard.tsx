import { useState } from 'react';

import {
  Check,
  ChevronDown,
  CircleCheck,
  GitBranch,
  LockKeyhole,
} from 'lucide-react';

import { useTranslation } from 'react-i18next';

import type {
  RequirementProgress,
  StatusOverview,
  StatusRequirement,
  StatusState,
} from '../types';

import type { PartnerStatusCode } from '@/features/partner-status/types';

import { PARTNER_STATUS_ICONS } from '@/features/partner-status/constants';

type StatusDashboardProps = {
  status: StatusOverview;
};

export function StatusDashboard({ status }: StatusDashboardProps) {
  const { t } = useTranslation();

  const [openStatuses, setOpenStatuses] = useState<Set<PartnerStatusCode>>(
    new Set(),
  );

  const firstUnachievedIndex = status.statuses.findIndex(
    (item) => !isStatusAchieved(item),
  );

  const toggleStatus = (code: PartnerStatusCode) => {
    setOpenStatuses((current) => {
      const next = new Set(current);

      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }

      return next;
    });
  };

  function getStatusState(
    index: number,
    firstUnachievedIndex: number,
  ): StatusState {
    if (firstUnachievedIndex === -1) {
      return 'achieved';
    }

    if (index < firstUnachievedIndex) {
      return 'achieved';
    }

    if (index === firstUnachievedIndex) {
      return 'current';
    }

    return 'locked';
  }

  return (
    <section
      className="
        mx-auto
        w-full
        max-w-6xl
      "
    >
      {/* Page heading */}
      <div className="mb-6">
        <h1
          className="
            text-2xl
            font-semibold
            text-foreground
          "
        >
          {t('office.status.title')}
        </h1>

        <p
          className="
            mt-1
            text-sm
            text-default-500
          "
        >
          {t('office.status.description')}
        </p>
      </div>

      {/* Branch volumes */}
      <div
        className="
          mb-6
          grid
          grid-cols-1
          gap-4
          sm:grid-cols-2
        "
      >
        <BranchVolumeCard side="left" value={status.leftVolume} />

        <BranchVolumeCard side="right" value={status.rightVolume} />
      </div>

      {/* Status card */}
      <div
        className="
          overflow-hidden
          rounded-2xl
          border
          border-default-200
          bg-background
        "
      >
        <div
          className="
            border-b
            border-default-200
            px-5
            py-5
            sm:px-6
          "
        >
          <h2
            className="
              text-base
              font-semibold
              text-foreground
              sm:text-lg
            "
          >
            {t('office.status.progressTitle')}
          </h2>

          <p
            className="
              mt-1
              text-sm
              text-default-500
            "
          >
            {t('office.status.progressDescription')}
          </p>
        </div>

        <div
          className="
            space-y-3
            p-4
            sm:p-5
          "
        >
          {status.statuses.map((item, index) => {
            const state = getStatusState(index, firstUnachievedIndex);

            const isOpen = openStatuses.has(item.code);

            return (
              <StatusCard
                key={item.code}
                status={item}
                state={state}
                isOpen={isOpen}
                onToggle={() => {
                  if (state === 'locked') {
                    return;
                  }

                  toggleStatus(item.code);
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}

function BranchVolumeCard({
  side,
  value,
}: {
  side: 'left' | 'right';

  value: number;
}) {
  const { t } = useTranslation();

  return (
    <div
      className="
        flex
        items-center
        gap-4
        rounded-2xl
        border
        border-default-200
        bg-background
        p-5
      "
    >
      <div
        className="
          flex
          size-11
          shrink-0
          items-center
          justify-center
          rounded-xl
          bg-brand-action-soft
          text-brand-action
        "
      >
        <GitBranch
          size={21}
          strokeWidth={1.8}
          className={side === 'right' ? '-scale-x-100' : ''}
        />
      </div>

      <div>
        <div
          className="
            text-sm
            text-default-500
          "
        >
          {side === 'left'
            ? t('office.status.leftBranch')
            : t('office.status.rightBranch')}
        </div>

        <div
          className="
            mt-0.5
            text-xl
            font-semibold
            text-foreground
          "
        >
          {value.toLocaleString('ru-RU')}

          <span
            className="
              ml-1
              text-sm
              font-medium
              text-default-400
            "
          >
            {t('office.status.pointsShort')}
          </span>
        </div>
      </div>
    </div>
  );
}

function StatusCard({
  status,
  state,
  isOpen,
  onToggle,
}: {
  status: StatusRequirement;

  state: StatusState;

  isOpen: boolean;

  onToggle: () => void;
}) {
  const { t } = useTranslation();

  const hasPartners = status.partners.items.length > 0;

  const statusName = t(`office.status.ranks.${status.code}`);

  const achieved = state === 'achieved';

  const current = state === 'current';

  const locked = state === 'locked';

  return (
    <div
      className={[
        'overflow-hidden',

        'rounded-2xl',

        'border',

        'transition-all',
        'duration-200',

        current
          ? ['border-brand-action/30', 'bg-brand-action-soft/35'].join(' ')
          : 'border-default-200 bg-background',

        locked ? 'opacity-45 grayscale' : '',
      ].join(' ')}
    >
      <div
        className="
          grid
          grid-cols-1
          gap-5
          p-4

          sm:p-5

          lg:grid-cols-[220px_minmax(0,1fr)_88px]
          lg:items-center
        "
      >
        {/* Rank */}
        <div
          className="
            flex
            min-w-0
            items-center
            gap-3
          "
        >
          <div
            className="
              relative
              flex
              size-12
              shrink-0
              items-center
              justify-center
            "
          >
            <img
              src={PARTNER_STATUS_ICONS[status.code]}
              alt={statusName}
              width={48}
              height={48}
              className="
                size-12
                object-contain
              "
            />
          </div>

          <div className="min-w-0">
            <div
              className="
                truncate
                font-semibold
                text-foreground
              "
            >
              {statusName}
            </div>

            <div className="mt-1">
              <StatusBadge state={state} />
            </div>
          </div>
        </div>

        {/* Progress */}
        <div
          className="
            grid
            min-w-0
            grid-cols-1
            gap-5
            md:grid-cols-2
          "
        >
          <RequirementProgressBar
            label={t('office.status.volumeRequirement')}
            progress={status.volume}
            suffix={t('office.status.pointsShort')}
          />

          <RequirementProgressBar
            label={t('office.status.partnersRequirement')}
            progress={status.partners}
          />
        </div>

        {/* State + accordion */}
        <div
          className="
            grid
            w-[76px]
            shrink-0
            grid-cols-[32px_36px]
            items-center
            gap-2
            justify-self-end
          "
        >
          <div
            className="
              flex
              size-8
              shrink-0
              items-center
              justify-center
            "
          >
            {achieved && (
              <div
                className="
                  flex
                  size-8
                  items-center
                  justify-center
                  rounded-full
                  bg-brand-teal
                  text-white
                "
              >
                <Check size={17} strokeWidth={2.2} />
              </div>
            )}

            {current && (
              <div
                className="
                  size-8
                  rounded-full
                  border-2
                  border-brand-action/30
                  bg-background
                "
              />
            )}

            {locked && (
              <div
                className="
                  flex
                  size-8
                  items-center
                  justify-center
                  rounded-full
                  bg-default-100
                  text-default-400
                "
              >
                <LockKeyhole size={16} strokeWidth={1.8} />
              </div>
            )}
          </div>

          {!locked && hasPartners ? (
            <button
              type="button"
              aria-label={t(
                isOpen
                  ? 'office.status.collapsePartners'
                  : 'office.status.expandPartners',
              )}
              aria-expanded={isOpen}
              onClick={onToggle}
              className="
                inline-flex
                size-9
                items-center
                justify-center
                rounded-lg
                text-default-500
                transition-colors

                hover:bg-brand-action-soft
                hover:text-brand-action

                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-brand-action
              "
            >
              <ChevronDown
                size={19}
                strokeWidth={1.8}
                className={[
                  'transition-transform',
                  'duration-200',

                  isOpen ? 'rotate-180' : '',
                ].join(' ')}
              />
            </button>
          ) : (
            <span aria-hidden="true" className="size-9" />
          )}
        </div>
      </div>

      {/* Partners */}
      {hasPartners && (
        <div
          className={[
            'grid',

            'transition-[grid-template-rows]',
            'duration-200',

            isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
          ].join(' ')}
        >
          <div className="overflow-hidden">
            <div
              className="
                border-t
                border-default-200
                bg-default-50/50
                px-4
                py-4
                sm:px-5
              "
            >
              <div
                className="
                  mb-3
                  flex
                  flex-wrap
                  items-center
                  justify-between
                  gap-2
                "
              >
                <div
                  className="
                    text-sm
                    font-medium
                    text-default-700
                  "
                >
                  {t('office.status.countedPartners')}
                </div>

                <div
                  className="
                    text-xs
                    text-default-500
                  "
                >
                  {t('office.status.haveRequired', {
                    current: status.partners.current,

                    required: status.partners.required,
                  })}
                </div>
              </div>

              <div
                className="
                  divide-y
                  divide-default-200
                  overflow-hidden
                  rounded-xl
                  border
                  border-default-200
                  bg-background
                "
              >
                {status.partners.items.map((partner) => (
                  <div
                    key={partner.publicId}
                    className="
                        flex
                        items-center
                        justify-between
                        gap-4
                        px-4
                        py-3
                      "
                  >
                    <div className="min-w-0">
                      <div
                        className="
                            truncate
                            text-sm
                            font-medium
                            text-foreground
                          "
                      >
                        {partner.firstName} {partner.lastName}
                      </div>

                      <div
                        className="
                            mt-0.5
                            text-xs
                            text-default-400
                          "
                      >
                        ID: {partner.publicId}
                      </div>
                    </div>

                    <span
                      className="
                          shrink-0
                          rounded-full
                          bg-brand-action-soft
                          px-2.5
                          py-1
                          text-xs
                          font-medium
                          text-brand-action
                        "
                    >
                      {t(`office.status.ranks.${partner.statusCode}`)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RequirementProgressBar({
  label,
  progress,
  suffix,
}: {
  label: string;

  progress: RequirementProgress;

  suffix?: string;
}) {
  const percent = getProgressPercent(progress);

  return (
    <div className="min-w-0">
      <div
        className="
          mb-2
          flex
          items-center
          justify-between
          gap-3
        "
      >
        <span
          className="
            truncate
            text-xs
            font-medium
            text-default-500
          "
        >
          {label}
        </span>

        <span
          className="
            shrink-0
            text-xs
            font-semibold
            text-default-700
          "
        >
          {progress.current.toLocaleString()}/
          {progress.required.toLocaleString()}
          {suffix && <> {suffix}</>}
        </span>
      </div>

      <div
        className="
          h-2
          overflow-hidden
          rounded-full
          bg-default-100
        "
      >
        <div
          className="
            h-full
            rounded-full
            bg-brand-teal
            transition-[width]
            duration-500
          "
          style={{
            width: `${percent}%`,
          }}
        />
      </div>

      <div
        className="
          mt-1.5
          text-right
          text-[11px]
          font-medium
          text-default-400
        "
      >
        {percent}%
      </div>
    </div>
  );
}

function StatusBadge({ state }: { state: StatusState }) {
  const { t } = useTranslation();

  if (state === 'achieved') {
    return (
      <span
        className="
          inline-flex
          items-center
          gap-1
          rounded-full
          bg-brand-teal/10
          px-2
          py-1
          text-xs
          font-medium
          text-brand-teal
        "
      >
        <CircleCheck size={13} strokeWidth={2} />

        {t('office.status.achieved')}
      </span>
    );
  }

  if (state === 'current') {
    return (
      <span
        className="
          inline-flex
          items-center
          rounded-full
          bg-brand-action-soft
          px-2
          py-1
          text-xs
          font-medium
          text-brand-action
        "
      >
        {t('office.status.currentGoal')}
      </span>
    );
  }

  return (
    <span
      className="
        inline-flex
        items-center
        gap-1
        rounded-full
        bg-default-100
        px-2
        py-1
        text-xs
        font-medium
        text-default-500
      "
    >
      <LockKeyhole size={12} strokeWidth={1.8} />

      {t('office.status.locked')}
    </span>
  );
}

function isStatusAchieved(status: StatusRequirement): boolean {
  return (
    status.volume.current >= status.volume.required &&
    status.partners.current >= status.partners.required
  );
}

function getProgressPercent(progress: RequirementProgress): number {
  if (progress.required <= 0) {
    return 100;
  }

  return Math.min(
    100,
    Math.max(0, Math.round((progress.current / progress.required) * 100)),
  );
}
