import { useTranslation } from 'react-i18next';

import { AddPartnerModal } from './add-partner-modal';

import { PartnerDetailsModal } from './partner-details-modal';

import { TreeCanvas } from './tree-canvas';

import { TreeLoading } from './tree-loading';

import { TreeToolbar } from './tree-tool-bar';

import { useBinaryTree } from '../hooks/use-binary-tree';

type BinaryTreeProps = {
  currentUserPublicId: string;
};

export function BinaryTree({ currentUserPublicId }: BinaryTreeProps) {
  const { t } = useTranslation();

  const {
    rootNode,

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
  } = useBinaryTree(currentUserPublicId);

  if (isLoading && !rootNode) {
    return <TreeLoading />;
  }

  return (
    <section
      className="
        flex
        min-h-0
        flex-1
        flex-col
      "
    >
      <div className="mb-6">
        <h1
          className="
            text-2xl
            font-semibold
            text-foreground
          "
        >
          {t('office.tree.title')}
        </h1>

        <p
          className="
            mt-1
            text-sm
            text-default-500
          "
        >
          {t('office.tree.description')}
        </p>
      </div>

      <div
        className="
          flex
          min-h-[calc(100vh-180px)]
          flex-1
          flex-col
          overflow-hidden
          rounded-2xl
          border
          border-default-200
          bg-background
        "
      >
        <TreeToolbar
          searchResults={searchResults}
          isSearching={isSearching}
          isViewingOwnTree={isViewingOwnTree}
          onSearch={searchPartners}
          onSelectPartner={selectRoot}
          onReset={resetToMyTree}
        />

        <div
          className="
            relative
            min-h-0
            flex-1
          "
        >
          {error ? (
            <TreeErrorState message={error} />
          ) : rootNode ? (
            <>
              <TreeCanvas
                rootNode={rootNode}
                onToggleNode={toggleNode}
                onPartnerDetails={openPartnerDetails}
                onAddPartner={openPlacement}
              />

              {isLoading && (
                <div
                  className="
                    pointer-events-none
                    absolute
                    inset-x-0
                    top-0
                    z-20
                    h-0.5
                    overflow-hidden
                    bg-brand-action-soft
                  "
                >
                  <div
                    className="
                      h-full
                      w-1/3
                      animate-pulse
                      bg-brand-action
                    "
                  />
                </div>
              )}
            </>
          ) : (
            <TreeEmptyState />
          )}
        </div>
      </div>

      <PartnerDetailsModal
        partner={selectedPartner}
        isOpen={selectedPartner !== null}
        onClose={closePartnerDetails}
      />

      <AddPartnerModal
        target={placementTarget}
        isOpen={placementTarget !== null}
        partners={availablePartners}
        isSubmitting={isPlacingPartner}
        onClose={closePlacement}
        onSubmit={placePartner}
      />
    </section>
  );
}

function TreeErrorState({ message }: { message: string }) {
  const { t } = useTranslation();

  return (
    <div
      className="
        flex
        h-full
        min-h-[500px]
        items-center
        justify-center
        px-6
      "
    >
      <div
        className="
          max-w-md
          text-center
        "
      >
        <p
          className="
            text-base
            font-semibold
            text-foreground
          "
        >
          {t('office.tree.loadTreeError')}
        </p>

        <p
          className="
            mt-2
            text-sm
            text-default-500
          "
        >
          {message}
        </p>
      </div>
    </div>
  );
}

function TreeEmptyState() {
  const { t } = useTranslation();

  return (
    <div
      className="
        flex
        h-full
        min-h-[500px]
        items-center
        justify-center
        px-6
      "
    >
      <div
        className="
          max-w-md
          text-center
        "
      >
        <p
          className="
            text-base
            font-semibold
            text-foreground
          "
        >
          {t('office.tree.notFound')}
        </p>

        <p
          className="
            mt-2
            text-sm
            text-default-500
          "
        >
          {t('office.tree.noData')}
        </p>
      </div>
    </div>
  );
}
