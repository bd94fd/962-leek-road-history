import { X } from 'lucide-react';
import { Suspense } from 'react';
import type { GalleryItem, TimelineEvent } from '../data/types';
import type { CitationStyle } from '../utils/citationFormat';
import type { MapUrlParams } from '../utils/hashState';
import { createRetryableLazy } from '../utils/retryableLazy';
import type { SavedCollectionState } from '../utils/savedCollection';
import { TabErrorBoundary } from './TabErrorBoundary';

const savedCollectionDrawerLazy = createRetryableLazy(() => import('./SavedCollectionDrawer'));
const lightboxLazy = createRetryableLazy(() => import('./LightboxModal'));
const storyReaderLazy = createRetryableLazy(() => import('./StoryReaderModal'));

interface RetryHandle {
  retry: () => void;
}

function ModalLoadingFallback({ label, onClose }: { label: string; onClose: () => void }) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="modal-loading-fallback"
      className="print-hidden fixed inset-0 z-50 flex items-center justify-center bg-scrim-espresso/75 backdrop-blur-xs p-4"
    >
      <div className="bg-card-surface rounded-2xl border border-border-hairline shadow-modal px-5 py-4 flex items-center gap-4 max-w-sm w-full">
        <span
          aria-hidden="true"
          className="w-5 h-5 rounded-full border-2 border-border-hairline border-t-potteries-brick animate-spin motion-reduce:animate-none shrink-0"
        />
        <span className="text-sm font-medium text-ink-primary flex-1">{label}</span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close loading overlay"
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-ink-secondary hover:text-ink-primary hover:bg-paper-bg cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface AppModalsProps {
  lazyRetryTick: number;
  onRetryLazy: (handle: RetryHandle) => void;
  isPrivateArchiveView?: boolean;
  storyReaderState: { storyId: string; storyIds: readonly string[] } | null;
  onNavigateStoryReaderId: (storyId: string) => void;
  onCloseStoryReader: () => void;
  onJumpToMapLandmark: (
    landmarkId: string,
    mapOverrides?: Partial<MapUrlParams>,
    storyId?: string
  ) => void;
  openLightbox: (item: GalleryItem, items?: GalleryItem[]) => void;
  collectionDrawerOpen: boolean;
  onCloseCollectionDrawer: () => void;
  sharedColParam: string | null;
  onDismissSharedCollectionPreview: () => void;
  onInvalidSharedCol: () => void;
  onJumpToSavedPlate: (item: GalleryItem, items?: GalleryItem[]) => void;
  onJumpToCompare: (pairId: string) => void;
  onJumpToGalleryQuery?: (query: string) => void;
  onJumpToTimelineEvent?: (eventId: string) => void;
  onJumpToTimelineEra?: (era: TimelineEvent['era']) => void;
  onOpenLimeKilnDossier?: () => void;
  onJumpToSavedSource: (sourceId: string) => void;
  onJumpToSavedStory?: (storyId: string) => void;
  onPlotPackOnMap?: (landmarkIds: readonly string[], packTitle: string) => void;
  onPrintResearchBrief?: (collection: SavedCollectionState, citationStyle: CitationStyle) => void;
  lightboxState: { item: GalleryItem; items?: GalleryItem[] } | null;
  onNavigateLightbox: (item: GalleryItem) => void;
  onCloseLightbox: () => void;
  onLightboxViewOnMap: (landmarkId: string) => void;
  onLightboxCompare: (pairId: string) => void;
  onLightboxCustomCompare?: (beforeFile: string) => void;
}

export default function AppModals({
  lazyRetryTick,
  onRetryLazy,
  isPrivateArchiveView = false,
  storyReaderState,
  onNavigateStoryReaderId,
  onCloseStoryReader,
  onJumpToMapLandmark,
  openLightbox,
  collectionDrawerOpen,
  onCloseCollectionDrawer,
  sharedColParam,
  onDismissSharedCollectionPreview,
  onInvalidSharedCol,
  onJumpToSavedPlate,
  onJumpToCompare,
  onJumpToGalleryQuery,
  onJumpToTimelineEvent,
  onJumpToTimelineEra,
  onOpenLimeKilnDossier,
  onJumpToSavedSource,
  onJumpToSavedStory,
  onPlotPackOnMap,
  onPrintResearchBrief,
  lightboxState,
  onNavigateLightbox,
  onCloseLightbox,
  onLightboxViewOnMap,
  onLightboxCompare,
  onLightboxCustomCompare,
}: AppModalsProps) {
  const SavedCollectionDrawer = savedCollectionDrawerLazy.getComponent();
  const LightboxModal = lightboxLazy.getComponent();
  const StoryReaderModal = storyReaderLazy.getComponent();

  return (
    <>
      {storyReaderState && (
        <TabErrorBoundary
          variant="modal"
          resetKey={storyReaderState.storyId}
          title="Could not open this story"
          retryLabel="Retry story"
          onRetry={() => onRetryLazy(storyReaderLazy)}
          onClose={onCloseStoryReader}
        >
          <Suspense
            key={`story-${lazyRetryTick}`}
            fallback={<ModalLoadingFallback label="Loading story…" onClose={onCloseStoryReader} />}
          >
            <StoryReaderModal
              storyId={storyReaderState.storyId}
              storyIds={storyReaderState.storyIds}
              includePrivate962={isPrivateArchiveView}
              onNavigateId={onNavigateStoryReaderId}
              onClose={onCloseStoryReader}
              onShowOnMap={(landmarkId, _trailId, storyId, historicLayerId) =>
                onJumpToMapLandmark(
                  landmarkId,
                  historicLayerId
                    ? { historic: historicLayerId, opacity: 85, comparisonMode: 'fade' }
                    : undefined,
                  storyId
                )
              }
              onJumpToCompare={isPrivateArchiveView ? onJumpToCompare : undefined}
              onJumpToGalleryQuery={isPrivateArchiveView ? onJumpToGalleryQuery : undefined}
              onJumpToTimelineEvent={isPrivateArchiveView ? onJumpToTimelineEvent : undefined}
              onJumpToTimelineEra={isPrivateArchiveView ? onJumpToTimelineEra : undefined}
              onOpenLimeKilnDossier={onOpenLimeKilnDossier}
              onSelectImage={openLightbox}
              isLightboxOpen={Boolean(lightboxState)}
            />
          </Suspense>
        </TabErrorBoundary>
      )}

      {collectionDrawerOpen && (
        <TabErrorBoundary
          variant="modal"
          resetKey={`saved-collection-${sharedColParam ?? 'local'}`}
          title="Could not open saved collection"
          retryLabel="Retry saved collection"
          onRetry={() => onRetryLazy(savedCollectionDrawerLazy)}
          onClose={onCloseCollectionDrawer}
        >
          <Suspense
            key={`saved-collection-${lazyRetryTick}`}
            fallback={
              <ModalLoadingFallback
                label="Loading saved collection…"
                onClose={onCloseCollectionDrawer}
              />
            }
          >
            <SavedCollectionDrawer
              open={collectionDrawerOpen}
              onClose={onCloseCollectionDrawer}
              sharedColParam={sharedColParam}
              onDismissSharedPreview={onDismissSharedCollectionPreview}
              onInvalidSharedCol={onInvalidSharedCol}
              onJumpToPlate={onJumpToSavedPlate}
              onJumpToComparison={onJumpToCompare}
              onJumpToSource={onJumpToSavedSource}
              onJumpToStory={onJumpToSavedStory}
              onJumpToLandmark={(landmarkId) => onJumpToMapLandmark(landmarkId)}
              onPlotPackOnMap={onPlotPackOnMap}
              onPrintResearchBrief={onPrintResearchBrief}
            />
          </Suspense>
        </TabErrorBoundary>
      )}

      {lightboxState && (
        <TabErrorBoundary
          variant="modal"
          resetKey={lightboxState.item.file}
          title="Could not open this archival plate"
          retryLabel="Retry plate"
          onRetry={() => onRetryLazy(lightboxLazy)}
          onClose={onCloseLightbox}
        >
          <Suspense
            key={`lightbox-${lazyRetryTick}`}
            fallback={
              <ModalLoadingFallback label="Loading archival plate…" onClose={onCloseLightbox} />
            }
          >
            <LightboxModal
              item={lightboxState.item}
              items={lightboxState.items}
              onNavigate={onNavigateLightbox}
              onClose={onCloseLightbox}
              onViewOnMap={onLightboxViewOnMap}
              onCompare={onLightboxCompare}
              onCustomCompare={onLightboxCustomCompare}
            />
          </Suspense>
        </TabErrorBoundary>
      )}
    </>
  );
}
