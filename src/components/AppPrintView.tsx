import { type ReactNode, Suspense } from 'react';
import type { GalleryItem } from '../data/types';
import type { WalkthroughId } from '../data/walkthroughsIndex';
import type { CitationStyle } from '../utils/citationFormat';
import { createRetryableLazy } from '../utils/retryableLazy';
import type { SavedCollectionState } from '../utils/savedCollection';
import type { HistoricMapPrintSummaryProps } from './HistoricMapPrintSummary';
import { TabErrorBoundary } from './TabErrorBoundary';

const loadPrintDossierView = () => import('./PrintDossierView');
const loadTrailPrintSheet = () => import('./TrailPrintSheet');
const loadCollectionPrintSheet = () => import('./CollectionPrintSheet');
const loadHistoricMapPrintSummary = () => import('./HistoricMapPrintSummary');

const printDossierViewLazy = createRetryableLazy(loadPrintDossierView);
const trailPrintLazy = createRetryableLazy(loadTrailPrintSheet);
const collectionPrintLazy = createRetryableLazy(loadCollectionPrintSheet);
const historicMapPrintLazy = createRetryableLazy(loadHistoricMapPrintSummary);

export interface AppPrintViewProps {
  printCollection: { collection: SavedCollectionState; citationStyle: CitationStyle } | null;
  printMapSnapshot: HistoricMapPrintSummaryProps | null;
  printTrailId: 'all' | WalkthroughId | null;
  lazyRetryTick: number;
  fallback: ReactNode;
  onExitPrintView: () => void;
  onRetryLazy: (handle: { retry: () => void }) => void;
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
}

export default function AppPrintView({
  printCollection,
  printMapSnapshot,
  printTrailId,
  lazyRetryTick,
  fallback,
  onExitPrintView,
  onRetryLazy,
  onSelectImage,
}: AppPrintViewProps) {
  const PrintDossierView = printDossierViewLazy.getComponent();
  const TrailPrintSheet = trailPrintLazy.getComponent();
  const CollectionPrintSheet = collectionPrintLazy.getComponent();
  const HistoricMapPrintSummary = historicMapPrintLazy.getComponent();

  return (
    <>
      <div className="print-hidden mb-4 flex items-center justify-between gap-3 rounded-xl border border-border-hairline bg-card-surface px-4 py-2.5 text-sm text-ink-secondary">
        <span>Print preview active.</span>
        <button
          type="button"
          onClick={onExitPrintView}
          className="inline-flex items-center px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-semibold bg-surface-muted text-ink-primary border border-control-border hover:bg-paper-bg cursor-pointer transition-colors"
        >
          Exit print view
        </button>
      </div>
      {printCollection ? (
        <TabErrorBoundary
          resetKey="print-collection"
          onRetry={() => onRetryLazy(collectionPrintLazy)}
        >
          <Suspense key={`print-collection-${lazyRetryTick}`} fallback={fallback}>
            <CollectionPrintSheet
              collection={printCollection.collection}
              citationStyle={printCollection.citationStyle}
            />
          </Suspense>
        </TabErrorBoundary>
      ) : printMapSnapshot ? (
        <TabErrorBoundary resetKey="print-map" onRetry={() => onRetryLazy(historicMapPrintLazy)}>
          <Suspense key={`print-map-${lazyRetryTick}`} fallback={fallback}>
            <div className="print-section">
              <HistoricMapPrintSummary {...printMapSnapshot} />
            </div>
          </Suspense>
        </TabErrorBoundary>
      ) : printTrailId ? (
        <TabErrorBoundary
          resetKey={`print-trail-${printTrailId}`}
          onRetry={() => onRetryLazy(trailPrintLazy)}
        >
          <Suspense key={`print-trail-${printTrailId}-${lazyRetryTick}`} fallback={fallback}>
            <TrailPrintSheet adventureId={printTrailId} />
          </Suspense>
        </TabErrorBoundary>
      ) : (
        <TabErrorBoundary
          resetKey="print-dossier"
          onRetry={() => onRetryLazy(printDossierViewLazy)}
        >
          <Suspense key={`print-dossier-${lazyRetryTick}`} fallback={fallback}>
            <PrintDossierView
              lazyRetryTick={lazyRetryTick}
              fallback={fallback}
              onSelectImage={onSelectImage}
              onRetryLazy={onRetryLazy}
            />
          </Suspense>
        </TabErrorBoundary>
      )}
    </>
  );
}
