import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '@heroui/react';
import { getAvailableTreePartners } from '../api/tree';
import type { TreePlacementTarget, TreeSearchResult } from '../types';

type Props = {
  target: TreePlacementTarget | null;
  isOpen: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (
    target: TreePlacementTarget,
    publicId: string,
  ) => void | Promise<void>;
};
export function AddPartnerModal({
  target,
  isOpen,
  isSubmitting = false,
  onClose,
  onSubmit,
}: Props) {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [partners, setPartners] = useState<TreeSearchResult[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    setQuery('');
    setPage(1);
    setSelected(null);
    setError(null);
  }, [isOpen, target?.parentPublicId, target?.side]);
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setLoading(true);
    setSelected(null);
    const timer = window.setTimeout(() => {
      void getAvailableTreePartners(query, page)
        .then((result) => {
          if (active) {
            setPartners(result.items);
            setLastPage(result.meta.last_page);
            setError(null);
          }
        })
        .catch(() => {
          if (active) setError(t('office.tree.loadTreeError'));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [isOpen, query, page, t]);
  if (!target) return null;
  const submit = async () => {
    if (!selected || isSubmitting || loading) return;
    setError(null);
    try {
      await onSubmit(target, selected);
    } catch (failure) {
      setError(
        failure instanceof Error
          ? failure.message
          : t('commerce.placementConflict'),
      );
    }
  };
  return (
    <Modal.Backdrop
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose();
      }}
      variant="blur"
    >
      <Modal.Container placement="center" size="md">
        <Modal.Dialog className="rounded-2xl border border-default-200 bg-content1 shadow-xl">
          <Modal.CloseTrigger
            aria-label={t('office.tree.close')}
            isDisabled={isSubmitting}
          />
          <Modal.Header className="border-b border-default-200 px-6 py-5">
            <Modal.Heading className="text-lg font-semibold">
              {t('ui.addPartner')}
            </Modal.Heading>
            <p className="mt-2 text-sm text-default-500">
              {target.parentPublicId} ·{' '}
              {t(target.side === 'left' ? 'commerce.left' : 'commerce.right')}
            </p>
          </Modal.Header>
          <Modal.Body className="px-6 py-5">
            <label className="block text-sm">
              {t('commerce.availablePartners')}
              <input
                className="mt-2 w-full rounded-xl border border-default-200 px-4 py-3"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
                placeholder={t('office.partners.searchPlaceholder')}
                disabled={isSubmitting}
              />
            </label>
            {error && (
              <p role="alert" className="mt-3 text-sm text-danger">
                {error}
              </p>
            )}
            {loading ? (
              <p role="status" className="animate-pulse py-6 text-default-500">
                {t('ui.searchingPartners')}
              </p>
            ) : (
              <div
                className="mt-4 max-h-72 space-y-2 overflow-auto"
                role="radiogroup"
                aria-label={t('commerce.availablePartners')}
              >
                {partners.map((partner) => (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected === partner.publicId}
                    key={partner.publicId}
                    disabled={isSubmitting}
                    onClick={() => setSelected(partner.publicId)}
                    className={`w-full rounded-xl border p-3 text-left ${selected === partner.publicId ? 'border-brand-action bg-brand-action-soft' : 'border-default-200'}`}
                  >
                    <strong className="block text-sm">
                      {partner.firstName} {partner.lastName}
                    </strong>
                    <span className="text-xs text-default-500">
                      ID {partner.publicId}
                    </span>
                  </button>
                ))}
                {!partners.length && (
                  <p className="py-6 text-sm text-default-500">
                    {t('ui.noAvailablePartners')}
                  </p>
                )}
              </div>
            )}
            {lastPage > 1 && (
              <div className="mt-4 flex items-center justify-between text-sm">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage(page - 1)}
                >
                  {t('shop.previous')}
                </button>
                <span>
                  {page} / {lastPage}
                </span>
                <button
                  type="button"
                  disabled={page >= lastPage || loading}
                  onClick={() => setPage(page + 1)}
                >
                  {t('shop.next')}
                </button>
              </div>
            )}
          </Modal.Body>
          <Modal.Footer className="flex justify-end gap-4 border-t border-default-200 p-5">
            <button type="button" disabled={isSubmitting} onClick={onClose}>
              {t('ui.cancel')}
            </button>
            <button
              type="button"
              className="rounded-xl bg-brand-action px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              disabled={!selected || loading || isSubmitting}
              onClick={() => void submit()}
            >
              {t(isSubmitting ? 'ui.saving' : 'ui.add')}
            </button>
          </Modal.Footer>
        </Modal.Dialog>
      </Modal.Container>
    </Modal.Backdrop>
  );
}
