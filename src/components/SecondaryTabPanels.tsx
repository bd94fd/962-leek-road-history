import { type MutableRefObject, type ReactNode, Suspense, useCallback } from 'react';
import type { CanonicalUrlState } from '../App';
import type { GalleryCategory, GalleryItem } from '../data/types';
import {
  type HashChecklistQueue,
  type HashChecklistStatus,
  type HashGalleryEra,
  type HashGallerySort,
  type HashGalleryViewMode,
  type HashImageCompareMode,
  type HashLicenceTier,
  type HashPriceSort,
  type HashResidentEra,
  type HashSortDir,
  type HashSourceTier,
  type HashTimelineEra,
  type HouseSubTabId,
  isDecadeCompatibleWithEra,
  isHashGalleryEra,
  isHashTimelineEra,
  type TabId,
} from '../utils/hashState';
import { TabErrorBoundary } from './TabErrorBoundary';
import {
  checklistLazy,
  galleryLazy,
  houseSubNavLazy,
  overviewLazy,
  pricesLazy,
  residentsLazy,
  sourcesLazy,
  terraceLazy,
  timelineLazy,
} from './tabLoaders';

interface RetryHandle {
  retry: () => void;
}

export interface SecondaryTabPanelsProps {
  urlState: CanonicalUrlState;
  urlStateRef: MutableRefObject<CanonicalUrlState>;
  lightboxFileRef: MutableRefObject<string | null>;
  commitUrlState: (
    patch: Partial<CanonicalUrlState>,
    historyMode?: 'push' | 'replace' | 'none'
  ) => CanonicalUrlState;
  showingHouse: boolean;
  activeHouseSubTab: HouseSubTabId;
  hasNavigatedTab: boolean;
  lazyRetryTick: number;
  fallback: ReactNode;
  onRetryLazy: (handle: RetryHandle) => void;
  houseSubTabRefs: MutableRefObject<Partial<Record<HouseSubTabId, HTMLButtonElement | null>>>;
  isPreparingPrint: boolean;
  onPrintDossier: () => void;
  onSelectTab: (tab: TabId) => void;
  openLightbox: (item: GalleryItem, items?: GalleryItem[]) => void;
  focusRequestNonce: number;
  onSectionQueryChange: (query: string) => void;
  onClearFocus: () => void;
  onReturnToSearch?: () => void;
  onSelectTerraceBay: (house: string, options?: { replace?: boolean }) => void;
  onNavigateFromTerrace: (target: { tab: TabId; item?: string | null; q?: string | null }) => void;
  onInspectHouseFromPrices: (house: string) => void;
  onNavigateFromSources: (target: {
    tab: TabId;
    item?: string | null;
    storyId?: string | null;
    img?: string | null;
    comparePairId?: string | null;
    q?: string | null;
  }) => void;
  onJumpToMapLandmark: (landmarkId: string) => void;
  onJumpToCompare: (pairId: string) => void;
}

export default function SecondaryTabPanels({
  urlState,
  urlStateRef,
  lightboxFileRef,
  commitUrlState,
  showingHouse,
  activeHouseSubTab,
  hasNavigatedTab,
  lazyRetryTick,
  fallback,
  onRetryLazy,
  houseSubTabRefs,
  isPreparingPrint,
  onPrintDossier,
  onSelectTab,
  openLightbox,
  focusRequestNonce,
  onSectionQueryChange,
  onClearFocus,
  onReturnToSearch,
  onSelectTerraceBay,
  onNavigateFromTerrace,
  onInspectHouseFromPrices,
  onNavigateFromSources,
  onJumpToMapLandmark,
  onJumpToCompare,
}: SecondaryTabPanelsProps) {
  const activeTab = urlState.tab;
  const focusedItemId = urlState.item;
  const sectionQuery = urlState.q;
  const selectedBay = urlState.bay;
  const timelineEra: HashTimelineEra = isHashTimelineEra(urlState.era) ? urlState.era : 'All';
  const galleryEra: HashGalleryEra = isHashGalleryEra(urlState.era) ? urlState.era : 'All';

  const handleGalleryCategoryChange = useCallback(
    (cat: 'All' | GalleryCategory) => {
      commitUrlState({ cat, img: lightboxFileRef.current }, 'push');
    },
    [lightboxFileRef, commitUrlState]
  );

  const handleGalleryCompareChange = useCallback(
    (pairId: string | null, indices?: { beforeIndex?: number; afterIndex?: number }) => {
      commitUrlState(
        {
          compare: pairId,
          cmode: pairId ? urlStateRef.current.cmode : 'wipe',
          cb: pairId ? Math.max(0, Math.floor(indices?.beforeIndex ?? 0)) : 0,
          ca: pairId ? Math.max(0, Math.floor(indices?.afterIndex ?? 0)) : 0,
          img: lightboxFileRef.current,
        },
        'push'
      );
    },
    [lightboxFileRef, commitUrlState, urlStateRef]
  );

  const handleGalleryCompareModeChange = useCallback(
    (cmode: HashImageCompareMode) => {
      commitUrlState({ cmode, img: lightboxFileRef.current }, 'replace');
    },
    [lightboxFileRef, commitUrlState]
  );

  const handleGalleryCompareBeforeIndexChange = useCallback(
    (cb: number) => {
      commitUrlState({ cb: Math.max(0, Math.floor(cb)), img: lightboxFileRef.current }, 'replace');
    },
    [lightboxFileRef, commitUrlState]
  );

  const handleGalleryCompareAfterIndexChange = useCallback(
    (ca: number) => {
      commitUrlState({ ca: Math.max(0, Math.floor(ca)), img: lightboxFileRef.current }, 'replace');
    },
    [lightboxFileRef, commitUrlState]
  );

  const handleGalleryViewModeChange = useCallback(
    (gview: HashGalleryViewMode) => {
      commitUrlState({ gview, img: lightboxFileRef.current }, 'push');
    },
    [lightboxFileRef, commitUrlState]
  );

  const handleSwitchGalleryViewMode = useCallback(
    (gview: HashGalleryViewMode) => {
      commitUrlState(
        { compare: null, cmode: 'wipe', cb: 0, ca: 0, gview, img: lightboxFileRef.current },
        'push'
      );
    },
    [lightboxFileRef, commitUrlState]
  );

  const handleGallerySavedOnlyChange = useCallback(
    (saved: boolean) => {
      commitUrlState({ gallerySaved: saved, img: lightboxFileRef.current }, 'replace');
    },
    [lightboxFileRef, commitUrlState]
  );

  const handleSourceTierChange = useCallback(
    (tier: HashSourceTier) => {
      commitUrlState({ sourceTier: tier, sourcePage: 1 }, 'replace');
    },
    [commitUrlState]
  );

  const handleSourceRepoChange = useCallback(
    (repo: string | null) => {
      commitUrlState({ sourceRepo: repo, sourcePage: 1 }, 'replace');
    },
    [commitUrlState]
  );

  const handleSourceSavedChange = useCallback(
    (saved: boolean) => {
      commitUrlState({ sourceSaved: saved, sourcePage: 1 }, 'replace');
    },
    [commitUrlState]
  );

  const handleSourcePageChange = useCallback(
    (page: number) => {
      commitUrlState({ sourcePage: Math.max(1, Math.floor(page)) }, 'replace');
    },
    [commitUrlState]
  );

  const handleChecklistStatusChange = useCallback(
    (status: HashChecklistStatus) => {
      commitUrlState({ checklistStatus: status }, 'replace');
    },
    [commitUrlState]
  );

  const handleChecklistQueueChange = useCallback(
    (queue: HashChecklistQueue) => {
      commitUrlState({ checklistQueue: queue }, 'replace');
    },
    [commitUrlState]
  );

  const handleChecklistParishChange = useCallback(
    (parish: string | null) => {
      commitUrlState({ checklistParish: parish }, 'replace');
    },
    [commitUrlState]
  );

  const handleChecklistRepoChange = useCallback(
    (repo: string | null) => {
      commitUrlState({ checklistRepo: repo }, 'replace');
    },
    [commitUrlState]
  );

  const handleResidentEraChange = useCallback(
    (era: HashResidentEra) => {
      commitUrlState({ residentEra: era }, 'replace');
    },
    [commitUrlState]
  );

  const handlePriceSortChange = useCallback(
    (key: HashPriceSort, dir: HashSortDir) => {
      commitUrlState({ priceSort: key, priceDir: dir }, 'replace');
    },
    [commitUrlState]
  );

  const handleGallerySortChange = useCallback(
    (sort: HashGallerySort) => {
      commitUrlState({ sort, img: lightboxFileRef.current }, 'replace');
    },
    [lightboxFileRef, commitUrlState]
  );

  const handleGalleryLicenceChange = useCallback(
    (lic: HashLicenceTier) => {
      commitUrlState({ lic, img: lightboxFileRef.current }, 'replace');
    },
    [lightboxFileRef, commitUrlState]
  );

  const handleGalleryGeoOnlyChange = useCallback(
    (geo: boolean) => {
      commitUrlState({ geo, img: lightboxFileRef.current }, 'replace');
    },
    [lightboxFileRef, commitUrlState]
  );

  const handleGalleryEraChange = useCallback(
    (era: HashGalleryEra) => {
      const currentDecade = urlStateRef.current.decade;
      const shouldClearDecade =
        era !== 'All' && currentDecade && !isDecadeCompatibleWithEra(currentDecade, era);
      commitUrlState(
        {
          era,
          ...(shouldClearDecade ? { decade: null } : {}),
          img: lightboxFileRef.current,
        },
        'replace'
      );
    },
    [lightboxFileRef, commitUrlState, urlStateRef]
  );

  const handleGalleryDecadeChange = useCallback(
    (decade: string | null) => {
      const currentEra = urlStateRef.current.era;
      const shouldClearEra =
        decade &&
        isHashGalleryEra(currentEra) &&
        currentEra !== 'All' &&
        !isDecadeCompatibleWithEra(decade, currentEra);
      commitUrlState(
        {
          decade,
          ...(shouldClearEra ? { era: 'All' as const } : {}),
          img: lightboxFileRef.current,
        },
        'replace'
      );
    },
    [lightboxFileRef, commitUrlState, urlStateRef]
  );

  const handleGallerySourceChange = useCallback(
    (source: string | null) => {
      commitUrlState({ source, img: lightboxFileRef.current }, 'replace');
    },
    [lightboxFileRef, commitUrlState]
  );

  const handleResetGalleryFilters = useCallback(() => {
    commitUrlState(
      {
        cat: 'All',
        era: 'All',
        q: null,
        lic: 'All',
        geo: false,
        decade: null,
        source: null,
        gallerySaved: false,
        sort: 'archive',
        img: lightboxFileRef.current,
      },
      'replace'
    );
  }, [lightboxFileRef, commitUrlState]);

  const handleTimelineEraChange = useCallback(
    (era: HashTimelineEra) => {
      commitUrlState({ era, img: lightboxFileRef.current }, 'replace');
    },
    [lightboxFileRef, commitUrlState]
  );

  const HouseSubNav = houseSubNavLazy.getComponent();
  const OverviewTab = overviewLazy.getComponent();
  const TimelineTab = timelineLazy.getComponent();
  const TerraceTab = terraceLazy.getComponent();
  const ResidentsTab = residentsLazy.getComponent();
  const PricesTab = pricesLazy.getComponent();
  const GalleryView = galleryLazy.getComponent();
  const ChecklistTab = checklistLazy.getComponent();
  const SourcesTab = sourcesLazy.getComponent();

  return (
    <>
      {showingHouse && (
        <TabErrorBoundary resetKey="house-sub-nav" onRetry={() => onRetryLazy(houseSubNavLazy)}>
          <Suspense
            key={`house-sub-nav-${lazyRetryTick}`}
            fallback={
              <div
                aria-hidden="true"
                className="print-hidden h-[58px] bg-white rounded-2xl border border-border-hairline"
              />
            }
          >
            <HouseSubNav
              activeHouseSubTab={activeHouseSubTab}
              onSelectTab={onSelectTab}
              houseSubTabRefs={houseSubTabRefs}
              isPreparingPrint={isPreparingPrint}
              onPrintDossier={onPrintDossier}
            />
          </Suspense>
        </TabErrorBoundary>
      )}

      {activeTab !== 'map' && activeTab !== 'explore' && (
        <div key={activeTab} className={hasNavigatedTab ? 'view-reveal' : undefined}>
          {showingHouse && (
            <div
              role="tabpanel"
              id={`house-panel-${activeHouseSubTab}`}
              aria-labelledby={`house-tab-${activeHouseSubTab}`}
            >
              <TabErrorBoundary
                resetKey={activeTab}
                onRetry={() => {
                  if (activeTab === 'overview' || activeTab === 'house') onRetryLazy(overviewLazy);
                  else if (activeTab === 'terrace') onRetryLazy(terraceLazy);
                  else if (activeTab === 'residents') onRetryLazy(residentsLazy);
                  else if (activeTab === 'prices') onRetryLazy(pricesLazy);
                  else if (activeTab === 'checklist') onRetryLazy(checklistLazy);
                  else if (activeTab === 'sources') onRetryLazy(sourcesLazy);
                }}
              >
                <Suspense key={`${activeTab}-${lazyRetryTick}`} fallback={fallback}>
                  {(activeTab === 'overview' || activeTab === 'house') && (
                    <OverviewTab
                      onSelectImage={openLightbox}
                      focusedItemId={focusedItemId}
                      focusRequestNonce={focusRequestNonce}
                      initialQuery={sectionQuery}
                      onQueryChange={onSectionQueryChange}
                      onClearFocus={onClearFocus}
                      onReturnToSearch={onReturnToSearch}
                      onJumpToTerraceBay13={() => onSelectTerraceBay('962')}
                      onJumpToChecklist={() => onSelectTab('checklist')}
                    />
                  )}
                  {activeTab === 'terrace' && (
                    <TerraceTab
                      onSelectImage={openLightbox}
                      selectedHouse={selectedBay}
                      onSelectHouse={onSelectTerraceBay}
                      focusedItemId={focusedItemId}
                      focusRequestNonce={focusRequestNonce}
                      initialQuery={sectionQuery}
                      onQueryChange={onSectionQueryChange}
                      onClearFocus={onClearFocus}
                      onReturnToSearch={onReturnToSearch}
                      onNavigateTab={onNavigateFromTerrace}
                    />
                  )}
                  {activeTab === 'residents' && (
                    <ResidentsTab
                      onSelectImage={openLightbox}
                      focusedItemId={focusedItemId}
                      focusRequestNonce={focusRequestNonce}
                      initialQuery={sectionQuery}
                      onQueryChange={onSectionQueryChange}
                      onClearFocus={onClearFocus}
                      onReturnToSearch={onReturnToSearch}
                      eraFilter={urlState.residentEra}
                      onEraFilterChange={handleResidentEraChange}
                      onInspectHouse={onInspectHouseFromPrices}
                    />
                  )}
                  {activeTab === 'prices' && (
                    <PricesTab
                      focusedItemId={focusedItemId}
                      focusRequestNonce={focusRequestNonce}
                      initialQuery={sectionQuery}
                      onQueryChange={onSectionQueryChange}
                      onClearFocus={onClearFocus}
                      onReturnToSearch={onReturnToSearch}
                      onInspectHouse={onInspectHouseFromPrices}
                      sortKey={urlState.priceSort}
                      sortDir={urlState.priceDir}
                      onSortChange={handlePriceSortChange}
                    />
                  )}
                  {activeTab === 'checklist' && (
                    <ChecklistTab
                      focusedItemId={focusedItemId}
                      focusRequestNonce={focusRequestNonce}
                      initialQuery={sectionQuery}
                      onQueryChange={onSectionQueryChange}
                      onClearFocus={onClearFocus}
                      onReturnToSearch={onReturnToSearch}
                      statusFilter={urlState.checklistStatus}
                      onStatusFilterChange={handleChecklistStatusChange}
                      queueTypeFilter={urlState.checklistQueue}
                      onQueueTypeFilterChange={handleChecklistQueueChange}
                      parishFilter={urlState.checklistParish}
                      onParishFilterChange={handleChecklistParishChange}
                      repoFilter={urlState.checklistRepo}
                      onRepoFilterChange={handleChecklistRepoChange}
                    />
                  )}
                  {activeTab === 'sources' && (
                    <SourcesTab
                      focusedItemId={focusedItemId}
                      focusRequestNonce={focusRequestNonce}
                      initialQuery={sectionQuery}
                      onQueryChange={onSectionQueryChange}
                      onClearFocus={onClearFocus}
                      onReturnToSearch={onReturnToSearch}
                      tierFilter={urlState.sourceTier}
                      onTierFilterChange={handleSourceTierChange}
                      repositoryFilter={urlState.sourceRepo}
                      onRepositoryFilterChange={handleSourceRepoChange}
                      savedOnly={urlState.sourceSaved}
                      onSavedOnlyChange={handleSourceSavedChange}
                      currentPage={urlState.sourcePage}
                      onPageChange={handleSourcePageChange}
                      onNavigateTab={onNavigateFromSources}
                    />
                  )}
                </Suspense>
              </TabErrorBoundary>
            </div>
          )}

          {!showingHouse && (
            <TabErrorBoundary
              resetKey={activeTab}
              onRetry={() => {
                if (activeTab === 'timeline') onRetryLazy(timelineLazy);
                else if (activeTab === 'gallery') onRetryLazy(galleryLazy);
              }}
            >
              <Suspense key={`${activeTab}-${lazyRetryTick}`} fallback={fallback}>
                {activeTab === 'timeline' && (
                  <TimelineTab
                    onSelectImage={openLightbox}
                    onJumpToMap={onJumpToMapLandmark}
                    onJumpToCompare={onJumpToCompare}
                    focusedItemId={focusedItemId}
                    focusRequestNonce={focusRequestNonce}
                    initialQuery={sectionQuery}
                    onQueryChange={onSectionQueryChange}
                    selectedEra={timelineEra}
                    onEraChange={handleTimelineEraChange}
                    onClearFocus={onClearFocus}
                    onReturnToSearch={onReturnToSearch}
                  />
                )}
                {activeTab === 'gallery' && (
                  <GalleryView
                    category={urlState.cat}
                    onCategoryChange={handleGalleryCategoryChange}
                    onSelectImage={openLightbox}
                    onJumpToMap={onJumpToMapLandmark}
                    initialQuery={sectionQuery}
                    onQueryChange={onSectionQueryChange}
                    focusRequestNonce={focusRequestNonce}
                    comparePairId={urlState.compare}
                    onComparePairChange={handleGalleryCompareChange}
                    compareMode={urlState.cmode}
                    onCompareModeChange={handleGalleryCompareModeChange}
                    compareBeforeIndex={urlState.cb}
                    onCompareBeforeIndexChange={handleGalleryCompareBeforeIndexChange}
                    compareAfterIndex={urlState.ca}
                    onCompareAfterIndexChange={handleGalleryCompareAfterIndexChange}
                    viewMode={urlState.gview}
                    onViewModeChange={handleGalleryViewModeChange}
                    onSwitchViewMode={handleSwitchGalleryViewMode}
                    sortOrder={urlState.sort}
                    onSortOrderChange={handleGallerySortChange}
                    licenceTier={urlState.lic}
                    onLicenceTierChange={handleGalleryLicenceChange}
                    geoOnly={urlState.geo}
                    onGeoOnlyChange={handleGalleryGeoOnlyChange}
                    savedOnly={urlState.gallerySaved}
                    onSavedOnlyChange={handleGallerySavedOnlyChange}
                    eraFacet={galleryEra}
                    onEraFacetChange={handleGalleryEraChange}
                    decade={urlState.decade}
                    onDecadeChange={handleGalleryDecadeChange}
                    source={urlState.source}
                    onSourceChange={handleGallerySourceChange}
                    onResetFilters={handleResetGalleryFilters}
                  />
                )}
              </Suspense>
            </TabErrorBoundary>
          )}
        </div>
      )}
    </>
  );
}
