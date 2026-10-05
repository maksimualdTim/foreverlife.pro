import { useEffect, useState } from 'react';

import { Check, Network, UserRound } from 'lucide-react';

import { Modal, Separator } from '@heroui/react';

import type { TreePlacementTarget, TreeSearchResult } from '../types';

type AddPartnerModalProps = {
  target: TreePlacementTarget | null;
  isOpen: boolean;

  partners: TreeSearchResult[];

  isSubmitting?: boolean;

  onClose: () => void;

  onSubmit: (
    target: TreePlacementTarget,
    partnerPublicId: string,
  ) => void | Promise<void>;
};

export function AddPartnerModal({
  target,
  isOpen,
  partners,
  isSubmitting = false,
  onClose,
  onSubmit,
}: AddPartnerModalProps) {
  const [selectedPartnerId, setSelectedPartnerId] = useState<string | null>(
    null,
  );

  /*
   * Reset selection whenever modal closes or another
   * binary slot is selected.
   */
  useEffect(() => {
    setSelectedPartnerId(null);
  }, [isOpen, target?.parentPublicId, target?.side]);

  if (!target) {
    return null;
  }

  const sideLabel = target.side === 'left' ? 'левая ветка' : 'правая ветка';

  const canSubmit = selectedPartnerId !== null && !isSubmitting;

  const handleSubmit = async () => {
    if (!selectedPartnerId || isSubmitting) {
      return;
    }

    await onSubmit(target, selectedPartnerId);
  };

  return (
    <Modal>
      <Modal.Backdrop
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open && !isSubmitting) {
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
              border border-default-200
              bg-background
              shadow-xl
            "
          >
            <Modal.CloseTrigger isDisabled={isSubmitting} />

            <Modal.Header
              className="
                border-b border-default-200
                px-6 py-5
              "
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="
                    flex size-11 shrink-0
                    items-center justify-center
                    rounded-full
                    bg-brand-teal/10
                    text-brand-teal
                  "
                >
                  <Network size={21} strokeWidth={1.8} />
                </div>

                <div className="min-w-0">
                  <Modal.Heading
                    className="
                      text-lg
                      font-semibold
                      text-foreground
                    "
                  >
                    Добавить партнёра
                  </Modal.Heading>

                  <p className="mt-0.5 text-sm text-default-500">
                    Выберите партнёра для размещения
                  </p>
                </div>
              </div>
            </Modal.Header>

            <Modal.Body className="px-6 py-5">
              <PlacementInfo
                parentPublicId={target.parentPublicId}
                sideLabel={sideLabel}
              />

              <Separator className="my-5" />

              <div>
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-default-800">
                    Доступные партнёры
                  </h3>

                  <p className="mt-1 text-xs text-default-400">
                    Показаны партнёры, которые ещё не размещены в бинарном
                    дереве.
                  </p>
                </div>

                {partners.length > 0 ? (
                  <div
                    className="
                      max-h-[320px]
                      space-y-1.5
                      overflow-y-auto
                      pr-1
                    "
                  >
                    {partners.map((partner) => (
                      <PartnerOption
                        key={partner.publicId}
                        partner={partner}
                        selected={selectedPartnerId === partner.publicId}
                        disabled={isSubmitting}
                        onSelect={() => {
                          setSelectedPartnerId(partner.publicId);
                        }}
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyPartners />
                )}
              </div>
            </Modal.Body>

            <Modal.Footer
              className="
                flex items-center justify-end gap-3
                border-t border-default-200
                px-6 py-4
              "
            >
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="
                  inline-flex h-10
                  items-center justify-center
                  rounded-xl
                  px-4
                  text-sm font-medium
                  text-default-600
                  transition-colors duration-200
                  hover:bg-default-100
                  hover:text-default-900
                  disabled:pointer-events-none
                  disabled:opacity-50
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-brand-action
                "
              >
                Отмена
              </button>

              <button
                type="button"
                disabled={!canSubmit}
                onClick={() => {
                  void handleSubmit();
                }}
                className="
                  inline-flex h-10
                  min-w-[110px]
                  items-center justify-center
                  gap-2
                  rounded-xl
                  bg-brand-action
                  px-5
                  text-sm font-medium
                  text-white
                  transition-colors duration-200
                  hover:bg-brand-action-hover
                  active:bg-brand-action-active
                  disabled:pointer-events-none
                  disabled:opacity-50
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-brand-action
                  focus-visible:ring-offset-2
                "
              >
                {isSubmitting && (
                  <span
                    className="
                      size-4
                      animate-spin
                      rounded-full
                      border-2
                      border-white/30
                      border-t-white
                    "
                  />
                )}

                {isSubmitting ? 'Сохранение...' : 'Добавить'}
              </button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

type PlacementInfoProps = {
  parentPublicId: string;
  sideLabel: string;
};

function PlacementInfo({ parentPublicId, sideLabel }: PlacementInfoProps) {
  return (
    <div
      className="
        rounded-xl
        border border-brand-teal/15
        bg-brand-teal/5
        px-4 py-3
      "
    >
      <p className="text-xs font-medium text-default-400">Место размещения</p>

      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="text-sm font-semibold text-default-800">
          ID родителя: {parentPublicId}
        </span>

        <span aria-hidden="true" className="text-default-300">
          ·
        </span>

        <span className="text-sm font-medium text-brand-teal">{sideLabel}</span>
      </div>
    </div>
  );
}

type PartnerOptionProps = {
  partner: TreeSearchResult;
  selected: boolean;
  disabled: boolean;

  onSelect: () => void;
};

function PartnerOption({
  partner,
  selected,
  disabled,
  onSelect,
}: PartnerOptionProps) {
  const fullName = `${partner.firstName} ${partner.lastName}`.trim();

  const initials =
    `${partner.firstName.charAt(0)}${partner.lastName.charAt(0)}`.toUpperCase();

  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={[
        'group flex w-full items-center gap-3',
        'rounded-xl border px-3 py-3',
        'text-left',
        'transition-colors duration-150',
        'disabled:pointer-events-none disabled:opacity-50',

        selected
          ? ['border-brand-action/30', 'bg-brand-action-soft'].join(' ')
          : [
              'border-transparent',
              'hover:border-default-200',
              'hover:bg-default-50',
            ].join(' '),

        'focus-visible:outline-none',
        'focus-visible:ring-2',
        'focus-visible:ring-brand-action',
      ].join(' ')}
    >
      <span
        className={[
          'flex size-10 shrink-0',
          'items-center justify-center',
          'rounded-full',
          'text-xs font-semibold',

          selected
            ? 'bg-brand-action text-white'
            : 'bg-brand-action-soft text-brand-action',
        ].join(' ')}
      >
        {initials || <UserRound size={18} strokeWidth={1.8} />}
      </span>

      <span className="min-w-0 flex-1">
        <span
          className="
            block truncate
            text-sm font-medium
            text-default-800
          "
        >
          {fullName}
        </span>

        <span
          className="
            mt-0.5 block
            text-xs
            text-default-400
          "
        >
          ID: {partner.publicId}
        </span>
      </span>

      <span
        className={[
          'flex size-6 shrink-0',
          'items-center justify-center',
          'rounded-full border',
          'transition-colors duration-150',

          selected
            ? ['border-brand-action', 'bg-brand-action', 'text-white'].join(' ')
            : [
                'border-default-300',
                'bg-background',
                'text-transparent',
                'group-hover:border-brand-action/40',
              ].join(' '),
        ].join(' ')}
      >
        <Check size={13} strokeWidth={2.5} />
      </span>
    </button>
  );
}

function EmptyPartners() {
  return (
    <div
      className="
        flex min-h-[150px]
        flex-col
        items-center
        justify-center
        rounded-xl
        border border-dashed border-default-200
        px-6
        text-center
      "
    >
      <div
        className="
          flex size-10
          items-center justify-center
          rounded-full
          bg-default-100
          text-default-400
        "
      >
        <UserRound size={19} strokeWidth={1.8} />
      </div>

      <p className="mt-3 text-sm font-medium text-default-700">
        Нет доступных партнёров
      </p>

      <p className="mt-1 max-w-[260px] text-xs text-default-400">
        Все доступные партнёры уже размещены в бинарном дереве.
      </p>
    </div>
  );
}
