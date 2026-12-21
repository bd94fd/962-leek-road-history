import { type ReactNode, type RefObject, Suspense, useCallback } from 'react';
import type { CanonicalUrlState } from '../App';
import { ARCHIVE_MEDIA_LABELS } from '../constants/navigationLabels';
import { GALLERY_COUNT } from '../data/landingData';
import type { GalleryCategory, GalleryItem } from '../data/types';
import {
  DEFAULT_CUSTOM_AFTER_FILE,
  DEFAULT_CUSTOM_BEFORE_FILE,
  DEFAULT_GALLERY_FILTER_RESET,
  type HashChecklistCategory,
  type HashChecklistLocality,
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
  resolveDistinctCustomFallback,
  type TabId,
} from '../utils/hashState';
import { GalleryViewModeSwitcher } from './GalleryViewModeSwitcher';
import { TabErrorBoundary } from './TabErrorBoundary';
import type { TabFocusQueryProps } from './tabFocusQueryProps';
import {
  checklistLazy,
  galleryLazy,
  houseSubNavLazy,
  imageComparisonViewerLazy,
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

interface SecondaryTabPanelsProps {
  urlState: CanonicalUrlState;
  urlStateRef: RefObject<CanonicalUrlState>;
  lightboxFileRef: RefObject<string | null>;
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
  houseSubTabRefs: RefObject<Partial<Record<HouseSubTabId, HTMLButtonElement | null>>>;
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
    tourId?: string | null;
    tourStep?: number | null;
    q?: string | null;
  }) => void;
  onJumpToMapLandmark: (
    landmarkId: string,
    mapOverrides?: Partial<import('../utils/hashState').MapUrlParams>
  ) => void;
  onJumpToCompare: (pairId: string) => void;
  onJumpToTimelineEvent?: (eventId: string) => void;
  onOpenStory?: (storyId: string, storyIds: readonly string[]) => void;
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
  onJumpToTimelineEvent,
  onOpenStory,
}: SecondaryTabPanelsProps) {
  const activeTab = urlState.tab;
  const focusedItemId = urlState.item;
  const sectionQuery = urlState.q;
  const selectedBay = urlState.bay;
  const timelineEra: HashTimelineEra = isHashTimelineEra(urlState.era) ? urlState.era : 'All';
  const galleryEra: HashGalleryEra = isHashGalleryEra(urlState.era) ? urlState.era : 'All';

  const commitWithLightbox = useCallback(
    (patch: Partial<CanonicalUrlState>, historyMode: 'push' | 'replace') => {
      commitUrlState({ ...patch, img: lightboxFileRef.current }, historyMode);
    },
    [lightboxFileRef, commitUrlState]
  );

  const commitReplace = useCallback(
    (patch: Partial<CanonicalUrlState>) => {
      commitUrlState(patch, 'replace');
    },
    [commitUrlState]
  );

  const handleGalleryCategoryChange = useCallback(
    (cat: 'All' | GalleryCategory) => {
      commitWithLightbox({ cat }, 'push');
    },
    [commitWithLightbox]
  );

  const handleGalleryCompareChange = useCallback(
    (
      pairId: string | null,
      indices?: {
        beforeIndex?: number;
        afterIndex?: number;
        beforeFile?: string;
        afterFile?: string;
      }
    ) => {
      if (pairId === 'custom') {
        const nextBefore =
          indices?.beforeFile ??
          (typeof urlStateRef.current.cb === 'string' && urlStateRef.current.cb.length > 0
            ? urlStateRef.current.cb
            : DEFAULT_CUSTOM_BEFORE_FILE);
        const rawAfter =
          indices?.afterFile ??
          (typeof urlStateRef.current.ca === 'string' && urlStateRef.current.ca.length > 0
            ? urlStateRef.current.ca
            : undefined);
        const nextAfter =
          rawAfter && rawAfter !== nextBefore
            ? rawAfter
            : resolveDistinctCustomFallback(
                nextBefore,
                DEFAULT_CUSTOM_AFTER_FILE,
                DEFAULT_CUSTOM_BEFORE_FILE
              );
        commitWithLightbox(
          {
            compare: 'custom',
            cmode: urlStateRef.current.cmode,
            cb: nextBefore,
            ca: nextAfter,
            cpos: undefined,
          },
          'push'
        );
        return;
      }
      commitWithLightbox(
        {
          compare: pairId,
          cmode: pairId ? urlStateRef.current.cmode : 'wipe',
          cb: pairId ? Math.max(0, Math.floor(indices?.beforeIndex ?? 0)) : 0,
          ca: pairId ? Math.max(0, Math.floor(indices?.afterIndex ?? 0)) : 0,
          cpos: undefined,
        },
        'push'
      );
    },
    [commitWithLightbox, urlStateRef]
  );

  const handleGalleryCompareModeChange = useCallback(
    (cmode: HashImageCompareMode) => {
      commitWithLightbox({ cmode }, 'replace');
    },
    [commitWithLightbox]
  );

  const handleGalleryCompareBeforeIndexChange = useCallback(
    (cb: number) => {
      commitWithLightbox({ cb: Math.max(0, Math.floor(cb)) }, 'replace');
    },
    [commitWithLightbox]
  );

  const handleGalleryCompareAfterIndexChange = useCallback(
    (ca: number) => {
      commitWithLightbox({ ca: Math.max(0, Math.floor(ca)) }, 'replace');
    },
    [commitWithLightbox]
  );

  const handleGalleryCustomCompareBeforeChange = useCallback(
    (file: string) => {
      const existingAfter =
        typeof urlStateRef.current.ca === 'string' && urlStateRef.current.ca.length > 0
          ? urlStateRef.current.ca
          : resolveDistinctCustomFallback(
              file,
              DEFAULT_CUSTOM_AFTER_FILE,
              DEFAULT_CUSTOM_BEFORE_FILE
            );
      commitWithLightbox({ compare: 'custom', cb: file, ca: existingAfter }, 'replace');
    },
    [commitWithLightbox, urlStateRef]
  );

  const handleGalleryCustomCompareAfterChange = useCallback(
    (file: string) => {
      const existingBefore =
        typeof urlStateRef.current.cb === 'string' && urlStateRef.current.cb.length > 0
          ? urlStateRef.current.cb
          : resolveDistinctCustomFallback(
              file,
              DEFAULT_CUSTOM_BEFORE_FILE,
              DEFAULT_CUSTOM_AFTER_FILE
            );
      commitWithLightbox({ compare: 'custom', cb: existingBefore, ca: file }, 'replace');
    },
    [commitWithLightbox, urlStateRef]
  );

  const handleGalleryComparePositionChange = useCallback(
    (cpos: number) => {
      const clamped = Math.max(0, Math.min(100, Math.round(cpos)));
      commitWithLightbox({ cpos: clamped === 50 ? undefined : clamped }, 'replace');
    },
    [commitWithLightbox]
  );

  const handleStartCustomCompare = useCallback(
    (beforeFile: string) => {
      const nextAfter = resolveDistinctCustomFallback(
        beforeFile,
        DEFAULT_CUSTOM_AFTER_FILE,
        DEFAULT_CUSTOM_BEFORE_FILE
      );
      commitWithLightbox(
        { compare: 'custom', cmode: 'wipe', cb: beforeFile, ca: nextAfter, cpos: undefined },
        'push'
      );
    },
    [commitWithLightbox]
  );

  const handleGalleryViewModeChange = useCallback(
    (gview: HashGalleryViewMode) => {
      commitWithLightbox({ gview }, 'push');
    },
    [commitWithLightbox]
  );

  const handleSwitchGalleryViewMode = useCallback(
    (gview: HashGalleryViewMode) => {
      commitWithLightbox(
        { compare: null, cmode: 'wipe', cb: 0, ca: 0, cpos: undefined, gview },
        'push'
      );
    },
    [commitWithLightbox]
  );

  const handleGallerySavedOnlyChange = useCallback(
    (saved: boolean) => {
      commitWithLightbox({ gallerySaved: saved }, 'replace');
    },
    [commitWithLightbox]
  );

  const handleSourceTierChange = useCallback(
    (tier: HashSourceTier) => {
      commitReplace({ sourceTier: tier, sourcePage: 1 });
    },
    [commitReplace]
  );

  const handleSourceRepoChange = useCallback(
    (repo: string | null) => {
      commitReplace({ sourceRepo: repo, sourcePage: 1 });
    },
    [commitReplace]
  );

  const handleSourceSavedChange = useCallback(
    (saved: boolean) => {
      commitReplace({ sourceSaved: saved, sourcePage: 1 });
    },
    [commitReplace]
  );

  const handleSourcePageChange = useCallback(
    (page: number) => {
      commitReplace({ sourcePage: Math.max(1, Math.floor(page)) });
    },
    [commitReplace]
  );

  const handleChecklistStatusChange = useCallback(
    (status: HashChecklistStatus) => {
      commitReplace({ checklistStatus: status });
    },
    [commitReplace]
  );

  const handleChecklistQueueChange = useCallback(
    (queue: HashChecklistQueue) => {
      commitReplace({ checklistQueue: queue });
    },
    [commitReplace]
  );

  const handleChecklistParishChange = useCallback(
    (parish: string | null) => {
      commitReplace({ checklistParish: parish });
    },
    [commitReplace]
  );

  const handleChecklistRepoChange = useCallback(
    (repo: string | null) => {
      commitReplace({ checklistRepo: repo });
    },
    [commitReplace]
  );

  const handleChecklistLocalityChange = useCallback(
    (locality: HashChecklistLocality | null) => {
      commitReplace({ checklistLocality: locality });
    },
    [commitReplace]
  );

  const handleChecklistCategoryChange = useCallback(
    (category: HashChecklistCategory | null) => {
      commitReplace({ checklistCategory: category });
    },
    [commitReplace]
  );

  const handleResidentEraChange = useCallback(
    (era: HashResidentEra) => {
      commitReplace({ residentEra: era });
    },
    [commitReplace]
  );

  const handlePriceSortChange = useCallback(
    (key: HashPriceSort, dir: HashSortDir) => {
      commitReplace({ priceSort: key, priceDir: dir });
    },
    [commitReplace]
  );

  const handleGallerySortChange = useCallback(
    (sort: HashGallerySort) => {
      commitWithLightbox({ sort }, 'replace');
    },
    [commitWithLightbox]
  );

  const handleGalleryLicenceChange = useCallback(
    (lic: HashLicenceTier) => {
      commitWithLightbox({ lic }, 'replace');
    },
    [commitWithLightbox]
  );

  const handleGalleryGeoOnlyChange = useCallback(
    (geo: boolean) => {
      commitWithLightbox({ geo }, 'replace');
    },
    [commitWithLightbox]
  );

  const handleGalleryEraChange = useCallback(
    (era: HashGalleryEra) => {
      const currentDecade = urlStateRef.current.decade;
      const shouldClearDecade =
        era !== 'All' && currentDecade && !isDecadeCompatibleWithEra(currentDecade, era);
      commitWithLightbox({ era, ...(shouldClearDecade ? { decade: null } : {}) }, 'replace');
    },
    [commitWithLightbox, urlStateRef]
  );

  const handleGalleryDecadeChange = useCallback(
    (decade: string | null) => {
      const currentEra = urlStateRef.current.era;
      const shouldClearEra =
        decade &&
        isHashGalleryEra(currentEra) &&
        currentEra !== 'All' &&
        !isDecadeCompatibleWithEra(decade, currentEra);
      commitWithLightbox({ decade, ...(shouldClearEra ? { era: 'All' as const } : {}) }, 'replace');
    },
    [commitWithLightbox, urlStateRef]
  );

  const handleGallerySourceChange = useCallback(
    (source: string | null) => {
      commitWithLightbox({ source }, 'replace');
    },
    [commitWithLightbox]
  );

  const handleResetGalleryFilters = useCallback(() => {
    commitWithLightbox(
      {
        ...DEFAULT_GALLERY_FILTER_RESET,
        q: null,
      },
      'replace'
    );
  }, [commitWithLightbox]);

  const handleTimelineEraChange = useCallback(
    (era: HashTimelineEra) => {
      commitWithLightbox({ era }, 'replace');
    },
    [commitWithLightbox]
  );

  const sharedTabFocusQueryProps: TabFocusQueryProps = {
    focusedItemId,
    focusRequestNonce,
    initialQuery: sectionQuery,
    onQueryChange: onSectionQueryChange,
    onClearFocus,
    onReturnToSearch,
  };

  const HouseSubNav = houseSubNavLazy.getComponent();
  const OverviewTab = overviewLazy.getComponent();
  const TimelineTab = timelineLazy.getComponent();
  const TerraceTab = terraceLazy.getComponent();
  const ResidentsTab = residentsLazy.getComponent();
  const PricesTab = pricesLazy.getComponent();
  const GalleryView = galleryLazy.getComponent();
  const ImageComparisonViewer = imageComparisonViewerLazy.getComponent();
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
                className="print-hidden h-[106px] sm:h-[98px] bg-card-surface rounded-2xl border border-border-hairline"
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
                  else if (activeTab === 'gallery')
                    onRetryLazy(urlState.compare ? imageComparisonViewerLazy : galleryLazy);
                  else if (activeTab === 'timeline') onRetryLazy(timelineLazy);
                  else if (activeTab === 'prices') onRetryLazy(pricesLazy);
                  else if (activeTab === 'checklist') onRetryLazy(checklistLazy);
                  else if (activeTab === 'sources') onRetryLazy(sourcesLazy);
                }}
              >
                <Suspense key={`${activeTab}-${lazyRetryTick}`} fallback={fallback}>
                  {(activeTab === 'overview' || activeTab === 'house') && (
                    <OverviewTab
                      onSelectImage={openLightbox}
                      {...sharedTabFocusQueryProps}
                      onJumpToTerraceBay13={() => onSelectTerraceBay('962')}
                      onJumpToChecklist={() => onSelectTab('checklist')}
                    />
                  )}
                  {activeTab === 'terrace' && (
                    <TerraceTab
                      onSelectImage={openLightbox}
                      selectedHouse={selectedBay}
                      onSelectHouse={onSelectTerraceBay}
                      {...sharedTabFocusQueryProps}
                      onNavigateTab={onNavigateFromTerrace}
                    />
                  )}
                  {activeTab === 'residents' && (
                    <ResidentsTab
                      onSelectImage={openLightbox}
                      {...sharedTabFocusQueryProps}
                      eraFilter={urlState.residentEra}
                      onEraFilterChange={handleResidentEraChange}
                      onInspectHouse={onInspectHouseFromPrices}
                    />
                  )}
                  {activeTab === 'timeline' && (
                    <TimelineTab
                      onSelectImage={openLightbox}
                      onJumpToMap={onJumpToMapLandmark}
                      onJumpToCompare={onJumpToCompare}
                      onOpenStory={onOpenStory}
                      {...sharedTabFocusQueryProps}
                      selectedEra={timelineEra}
                      onEraChange={handleTimelineEraChange}
                    />
                  )}
                  {activeTab === 'gallery' && urlState.compare ? (
                    <section className="space-y-2">
                      <h2 className="sr-only">
                        Verified Archive {ARCHIVE_MEDIA_LABELS.pluralTitle} ({GALLERY_COUNT})
                      </h2>
                      <p className="sr-only prose-measure">
                        Tap any photograph, historic map, or aerial view to zoom full-screen and
                        swipe through the collection.
                      </p>
                      <ImageComparisonViewer
                        viewModeSwitcher={
                          <GalleryViewModeSwitcher
                            isCompareMode
                            isMapView={false}
                            onSelectGrid={() => handleSwitchGalleryViewMode('grid')}
                            onSelectMap={() => handleSwitchGalleryViewMode('map')}
                            onSelectCompare={() => {
                              if (urlState.compare) {
                                handleGalleryCompareChange(urlState.compare);
                              }
                            }}
                          />
                        }
                        selectedPairId={urlState.compare}
                        onSelectPair={(pairId, options) =>
                          handleGalleryCompareChange(pairId, options)
                        }
                        onSelectImage={openLightbox}
                        onJumpToMap={onJumpToMapLandmark}
                        onJumpToTimelineEvent={onJumpToTimelineEvent}
                        onOpenStory={onOpenStory}
                        compareMode={urlState.cmode}
                        onCompareModeChange={handleGalleryCompareModeChange}
                        beforeIndex={typeof urlState.cb === 'number' ? urlState.cb : 0}
                        onBeforeIndexChange={handleGalleryCompareBeforeIndexChange}
                        afterIndex={typeof urlState.ca === 'number' ? urlState.ca : 0}
                        onAfterIndexChange={handleGalleryCompareAfterIndexChange}
                        customBeforeFile={typeof urlState.cb === 'string' ? urlState.cb : null}
                        customAfterFile={typeof urlState.ca === 'string' ? urlState.ca : null}
                        onCustomBeforeFileChange={handleGalleryCustomCompareBeforeChange}
                        onCustomAfterFileChange={handleGalleryCustomCompareAfterChange}
                        comparePosition={urlState.cpos}
                        onComparePositionChange={handleGalleryComparePositionChange}
                      />
                    </section>
                  ) : activeTab === 'gallery' ? (
                    <GalleryView
                      category={urlState.cat}
                      onCategoryChange={handleGalleryCategoryChange}
                      onSelectImage={openLightbox}
                      onJumpToMap={onJumpToMapLandmark}
                      onJumpToTimelineEvent={onJumpToTimelineEvent}
                      onOpenStory={onOpenStory}
                      initialQuery={sectionQuery}
                      onQueryChange={onSectionQueryChange}
                      focusRequestNonce={focusRequestNonce}
                      comparePairId={urlState.compare}
                      onComparePairChange={handleGalleryCompareChange}
                      compareMode={urlState.cmode}
                      onCompareModeChange={handleGalleryCompareModeChange}
                      compareBeforeIndex={typeof urlState.cb === 'number' ? urlState.cb : 0}
                      onCompareBeforeIndexChange={handleGalleryCompareBeforeIndexChange}
                      compareAfterIndex={typeof urlState.ca === 'number' ? urlState.ca : 0}
                      onCompareAfterIndexChange={handleGalleryCompareAfterIndexChange}
                      customCompareBeforeFile={typeof urlState.cb === 'string' ? urlState.cb : null}
                      customCompareAfterFile={typeof urlState.ca === 'string' ? urlState.ca : null}
                      onCustomCompareBeforeFileChange={handleGalleryCustomCompareBeforeChange}
                      onCustomCompareAfterFileChange={handleGalleryCustomCompareAfterChange}
                      comparePosition={urlState.cpos}
                      onComparePositionChange={handleGalleryComparePositionChange}
                      onStartCustomCompare={handleStartCustomCompare}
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
                  ) : null}
                  {activeTab === 'prices' && (
                    <PricesTab
                      {...sharedTabFocusQueryProps}
                      onInspectHouse={onInspectHouseFromPrices}
                      sortKey={urlState.priceSort}
                      sortDir={urlState.priceDir}
                      onSortChange={handlePriceSortChange}
                    />
                  )}
                  {activeTab === 'checklist' && (
                    <ChecklistTab
                      {...sharedTabFocusQueryProps}
                      statusFilter={urlState.checklistStatus}
                      onStatusFilterChange={handleChecklistStatusChange}
                      queueTypeFilter={urlState.checklistQueue}
                      onQueueTypeFilterChange={handleChecklistQueueChange}
                      parishFilter={urlState.checklistParish}
                      onParishFilterChange={handleChecklistParishChange}
                      repoFilter={urlState.checklistRepo}
                      onRepoFilterChange={handleChecklistRepoChange}
                      secondaryLocalityFilter={urlState.checklistLocality}
                      onSecondaryLocalityFilterChange={handleChecklistLocalityChange}
                      secondaryCategoryFilter={urlState.checklistCategory}
                      onSecondaryCategoryFilterChange={handleChecklistCategoryChange}
                    />
                  )}
                  {activeTab === 'sources' && (
                    <SourcesTab
                      {...sharedTabFocusQueryProps}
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
        </div>
      )}
    </>
  );
}
