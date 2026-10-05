import {
  CalendarDays,
  CircleUserRound,
  Network,
  Package,
  UserRound,
  WalletCards,
} from 'lucide-react';

import { Modal, Separator } from '@heroui/react';

import { useTranslation } from 'react-i18next';

import type { PartnerTreeNode } from '../types';

import type { PartnerStatusCode } from '@/features/partner-status/types';

import getStatusIconUrl from '../lib/get-status-icon-url';

type PartnerDetailsModalProps = {
  partner: PartnerTreeNode | null;

  isOpen: boolean;

  onClose: () => void;
};

function formatVolume(value: number): string {
  return value.toLocaleString('ru-RU');
}

function formatDate(value: string | null): string {
  if (!value) {
    return '—';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

function getFullName(partner: PartnerTreeNode): string {
  return `${partner.firstName} ${partner.lastName}`.trim();
}

export function PartnerDetailsModal({
  partner,
  isOpen,
  onClose,
}: PartnerDetailsModalProps) {
  const { t } = useTranslation();

  if (!partner) {
    return null;
  }

  const fullName = getFullName(partner);

  return (
    <Modal>
      <Modal.Backdrop
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open) {
            onClose();
          }
        }}
        variant="blur"
      >
        <Modal.Container placement="center" size="md">
          <Modal.Dialog
            className="
              overflow-hidden
              rounded-2xl
              border
              border-default-200
              bg-background
              shadow-xl
            "
          >
            <Modal.CloseTrigger />

            <Modal.Header
              className="
                border-b
                border-default-200
                px-6
                py-5
              "
            >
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
                    flex
                    size-11
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    bg-brand-action-soft
                    text-brand-action
                  "
                >
                  <UserRound size={21} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <Modal.Heading
                    className="
                      truncate
                      text-lg
                      font-semibold
                      text-foreground
                    "
                  >
                    {fullName}
                  </Modal.Heading>

                  <p
                    className="
                      mt-0.5
                      text-sm
                      text-default-500
                    "
                  >
                    ID: {partner.publicId}
                  </p>
                </div>
              </div>
            </Modal.Header>

            <Modal.Body
              className="
                px-6
                py-5
              "
            >
              <div
                className="
                  grid
                  grid-cols-2
                  gap-3
                "
              >
                <VolumeCard
                  label={t('office.tree.leftBranch')}
                  value={partner.leftVolume}
                />

                <VolumeCard
                  label={t('office.tree.rightBranch')}
                  value={partner.rightVolume}
                />
              </div>

              <Separator className="my-5" />

              <div className="space-y-1">
                <DetailsRow
                  icon={Package}
                  label="Пакет"
                  value={partner.packageName || '—'}
                />

                <DetailsRow icon={CircleUserRound} label="Статус">
                  <PartnerStatus
                    name={partner.status.name}
                    code={partner.status.code}
                  />
                </DetailsRow>

                <DetailsRow
                  icon={Network}
                  label={t('office.tree.sponsor')}
                  value={
                    partner.sponsorPublicId !== null
                      ? String(partner.sponsorPublicId)
                      : '—'
                  }
                />

                <DetailsRow
                  icon={CalendarDays}
                  label={t('office.tree.regDate')}
                  value={formatDate(partner.registeredAt)}
                />
              </div>
            </Modal.Body>

            <Modal.Footer
              className="
                border-t
                border-default-200
                px-6
                py-4
              "
            >
              <button
                type="button"
                onClick={onClose}
                className="
                  inline-flex
                  h-10
                  items-center
                  justify-center
                  rounded-xl
                  bg-brand-action
                  px-5
                  text-sm
                  font-medium
                  text-white
                  transition-colors
                  duration-200

                  hover:bg-brand-action-hover

                  active:bg-brand-action-active

                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-brand-action
                  focus-visible:ring-offset-2
                "
              >
                {t('office.tree.close')}
              </button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

function VolumeCard({ label, value }: { label: string; value: number }) {
  return (
    <div
      className="
        rounded-xl
        border
        border-default-200
        bg-default-50
        p-4
      "
    >
      <div
        className="
          flex
          items-center
          gap-2
          text-default-500
        "
      >
        <WalletCards size={16} strokeWidth={1.8} />

        <span
          className="
            text-xs
            font-medium
          "
        >
          {label}
        </span>
      </div>

      <div className="mt-2">
        <span
          className="
            text-lg
            font-semibold
            text-foreground
          "
        >
          {formatVolume(value)}
        </span>

        <span
          className="
            ml-1
            text-xs
            font-medium
            text-default-400
          "
        >
          Б
        </span>
      </div>
    </div>
  );
}

type DetailsRowProps = {
  icon: typeof Package;

  label: string;

  value?: string;

  children?: React.ReactNode;
};

function DetailsRow({ icon: Icon, label, value, children }: DetailsRowProps) {
  return (
    <div
      className="
        flex
        min-h-12
        items-center
        gap-3
        rounded-xl
        px-2
        py-2
      "
    >
      <div
        className="
          flex
          size-9
          shrink-0
          items-center
          justify-center
          rounded-lg
          bg-brand-action-soft
          text-brand-action
        "
      >
        <Icon size={17} strokeWidth={1.8} />
      </div>

      <div className="min-w-0 flex-1">
        <p
          className="
            text-xs
            text-default-400
          "
        >
          {label}
        </p>

        {children ?? (
          <p
            className="
              mt-0.5
              truncate
              text-sm
              font-medium
              text-default-800
            "
          >
            {value}
          </p>
        )}
      </div>
    </div>
  );
}

function PartnerStatus({
  name,
  code,
}: {
  name: string;

  code: PartnerStatusCode;
}) {
  if (!name) {
    return (
      <p
        className="
          mt-0.5
          text-sm
          font-medium
          text-default-800
        "
      >
        —
      </p>
    );
  }

  const iconUrl = getStatusIconUrl(code);

  return (
    <div
      className="
        mt-1
        flex
        items-center
        gap-2
      "
    >
      <img
        src={iconUrl}
        alt=""
        aria-hidden="true"
        className="
          size-5
          shrink-0
          object-contain
        "
      />

      <span
        className="
          text-sm
          font-medium
          text-default-800
        "
      >
        {name}
      </span>
    </div>
  );
}
