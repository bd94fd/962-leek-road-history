import { BookOpen, Map as MapIcon, Search, X } from 'lucide-react';
import { Suspense, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AccessibleTabList } from './components/AccessibleTabList';
import { ArchiveSearch } from './components/ArchiveSearch';
import ExploreTab from './components/ExploreTab';
import { OfflineStatusBanner } from './components/OfflineStatusBanner';
import { PrintModeContext } from './components/PrintModeContext';
import { SavedCollectionTrigger } from './components/SavedCollectionTrigger';
import { SourceNavigationContext } from './components/SourceNavigationContext';
import { TabErrorBoundary } from './components/TabErrorBoundary';
import { AUDIO_NARRATION_ENABLED } from './constants/featureFlags';
import { ARCHIVE_MEDIA_LABELS, PRIMARY_NAV_LABELS } from './constants/navigationLabels';
import { AudioTourShellProvider } from './contexts/AudioTourShellProvider';
import { useAudioTourPlaybackOptional } from './contexts/audioTourTypes';
import { GALLERY_COUNT, SOURCES_COUNT } from './data/landingData';
import type { WalkingAdventureId } from './data/localStoriesIndex';
import { type CanonicalGuidedTourId, GUIDED_TOUR_IDS } from './data/mapRegistry';
import type { GalleryCategory, GalleryItem, TimelineEvent } from './data/types';
import { useCssHeightVar } from './hooks/useCssHeightVar';
import { useMediaQuery } from './hooks/useMediaQuery';
import type { ArchiveSearchHit } from './utils/archiveSearch';
import {
  type ArchiveUrlState,
  buildHashState,
  DEFAULT_CUSTOM_AFTER_FILE,
  DEFAULT_CUSTOM_BEFORE_FILE,
  DEFAULT_GALLERY_FILTER_RESET,
  DEFAULT_TAB_FILTER_RESET,
  getHouseSubTab,
  getPrimaryNavId,
  type HashChecklistCategory,
  type HashChecklistLocality,
  type HashChecklistQueue,
  type HashChecklistStatus,
  type HashDiagnostic,
  type HashEra,
  type HashGallerySort,
  type HashGalleryViewMode,
  type HashImageCompareMode,
  type HashLicenceTier,
  type HashPriceSort,
  type HashResidentEra,
  type HashSortDir,
  type HashSourceTier,
  type HashStoryTheme,
  type HashWalkProximity,
  type HouseSubTabId,
  isHouseTab,
  isLandmarkHash,
  type MapUrlParams,
  type PrimaryNavId,
  parseHashStateWithDiagnostics,
  resolveDistinctCustomFallback,
  type TabId,
} from './utils/hashState';
import { isEditableTarget, isGlobalSearchShortcut } from './utils/keyboardShortcuts';
import { prefersReducedMotion } from './utils/motion';
import { useOfflineTrailStatus } from './utils/offlineTrailStatus';
import { useOnlineStatus } from './utils/onlineStatus';
import { DISCLOSURE_REVEAL_CLASS } from './utils/overlayPrimitives';
import { filterPublicStories, isPrivateStoryId } from './utils/publicVisibility';
import { getSourceRecordId, getTimelineRecordId } from './utils/recordIds';
import { createRetryableLazy } from './utils/retryableLazy';

const loadAudioTourMiniPlayer = () => import('./components/AudioTourMiniPlayer');
const loadSecondaryTabPanels = () => import('./components/SecondaryTabPanels');
const loadAppModals = () => import('./components/AppModals');
const loadHistoricMapTab = () => import('./components/HistoricMapTab');
const loadPrintDossierView = () => import('./components/PrintDossierView');
const loadTrailPrintSheet = () => import('./components/TrailPrintSheet');
const loadCollectionPrintSheet = () => import('./components/CollectionPrintSheet');
const loadHistoricMapPrintSummary = () => import('./components/HistoricMapPrintSummary');

const audioTourMiniPlayerLazy = createRetryableLazy(loadAudioTourMiniPlayer);
const secondaryTabPanelsLazy = createRetryableLazy(loadSecondaryTabPanels);
const appModalsLazy = createRetryableLazy(loadAppModals);
const historicMapLazy = createRetryableLazy(loadHistoricMapTab);
const printDossierViewLazy = createRetryableLazy(loadPrintDossierView);
const trailPrintLazy = createRetryableLazy(loadTrailPrintSheet);
const collectionPrintLazy = createRetryableLazy(loadCollectionPrintSheet);
const historicMapPrintLazy = createRetryableLazy(loadHistoricMapPrintSummary);

const PRIMARY_TABS: {
  id: 'explore' | 'map';
  label: string;
  mobileLabel: string;
  fullTitle: string;
  icon: typeof BookOpen;
}[] = [
  {
    id: 'explore',
    label: PRIMARY_NAV_LABELS.explore,
    mobileLabel: PRIMARY_NAV_LABELS.explore,
    fullTitle: 'True Local Stories — Bucknall & the Caldon Canal',
    icon: BookOpen,
  },
  {
    id: 'map',
    label: PRIMARY_NAV_LABELS.map,
    mobileLabel: PRIMARY_NAV_LABELS.map,
    fullTitle: 'Historic Story Map — Bucknall & the Caldon Canal',
    icon: MapIcon,
  },
];

const TAB_TITLES: Record<TabId, string> = {
  explore: 'True Local Stories — Bucknall & the Caldon Canal',
  map: 'Tap & See Historic Map',
  gallery: `${PRIMARY_NAV_LABELS.house} — ${ARCHIVE_MEDIA_LABELS.pluralTitle} (${GALLERY_COUNT})`,
  timeline: `${PRIMARY_NAV_LABELS.house} — Timeline (Deep Time–2026)`,
  house: `${PRIMARY_NAV_LABELS.house} — Overview`,
  overview: `${PRIMARY_NAV_LABELS.house} — Overview`,
  terrace: `${PRIMARY_NAV_LABELS.house} — Terrace & Architecture`,
  residents: `${PRIMARY_NAV_LABELS.house} — Residents`,
  prices: `${PRIMARY_NAV_LABELS.house} — Sold Prices (1995–2026)`,
  checklist: `${PRIMARY_NAV_LABELS.house} — Archive Checklist`,
  sources: `${PRIMARY_NAV_LABELS.house} — Archival Sources (${SOURCES_COUNT})`,
};

async function resolveStoryIdsForHashAsync(
  storyId: string | null | undefined,
  includePrivate = false
): Promise<{
  storyId: string;
  storyIds: readonly string[];
  allStoryIds: readonly string[];
} | null> {
  if (!storyId) return null;
  const { getStorySummariesForAdventure, getStorySummaryById, LOCAL_STORY_SUMMARIES } =
    await import('./data/localStoriesIndex');
  const allStoryIds = filterPublicStories(LOCAL_STORY_SUMMARIES, includePrivate).map(
    (story) => story.id
  );
  if (!includePrivate && isPrivateStoryId(storyId)) {
    return { storyId: '', storyIds: [], allStoryIds };
  }
  const summary = getStorySummaryById(storyId);
  if (!summary) return { storyId: '', storyIds: [], allStoryIds };
  const trailStories = filterPublicStories(
    getStorySummariesForAdventure(summary.adventureId),
    includePrivate
  ).map((s) => s.id);
  return {
    storyId: summary.id,
    storyIds: trailStories.length > 0 ? trailStories : allStoryIds,
    allStoryIds,
  };
}

function describeHashDiagnostics(diagnostics: HashDiagnostic[]): string {
  const first = diagnostics[0];
  if (!first) return '';
  switch (first.kind) {
    case 'invalid_tab':
      return `That section link (“${first.rawValue}”) was not recognised. Showing ${PRIMARY_NAV_LABELS.explore} instead.`;
    case 'invalid_img':
      return 'That photograph could not be found in the archive. Showing the Pictures gallery instead.';
    case 'invalid_compare':
      return 'That Then & Now comparison could not be found. Showing the Pictures gallery instead.';
    case 'invalid_compare_param':
      return 'Some comparison settings in the link were not recognised and have been reset to defaults.';
    case 'invalid_era':
      return `That era filter (“${first.rawValue}”) was not recognised, so all eras are shown.`;
    case 'invalid_map_param':
      return 'Some map settings in the link were not recognised and have been reset to defaults.';
    case 'invalid_item':
      return `That linked record (“${first.rawValue}”) could not be found in the archive.`;
    case 'invalid_explore_trail':
      return `That walking trail (“${first.rawValue}”) was not recognised. Showing all local stories instead.`;
    case 'invalid_source':
      return `That source link parameter (“${first.rawValue}”) was not recognised on this tab.`;
    case 'invalid_filter_param':
      return `That filter setting (“${first.param}=${first.rawValue}”) was not recognised and has been reset to defaults.`;
    case 'invalid_page_param':
      return `That page number (“${first.rawValue}”) was not valid, so page 1 is shown.`;
  }
}

type ModalHistoryLayer = 'lightbox' | 'story';

function getCurrentModalHistoryLayer(): ModalHistoryLayer | null {
  if (typeof window === 'undefined') return null;
  const state = window.history.state as { __archiveModalLayer?: unknown } | null;
  if (state?.__archiveModalLayer === 'lightbox' || state?.__archiveModalLayer === 'story') {
    return state.__archiveModalLayer;
  }
  return null;
}

function TabLoadingFallback() {
  return (
    <div
      data-testid="tab-loading-fallback"
      role="status"
      aria-live="polite"
      className="print-hidden min-h-screen bg-card-surface rounded-xl border border-border-hairline p-6 space-y-4 animate-pulse motion-reduce:animate-none"
    >
      <div className="h-6 w-64 rounded bg-surface-muted" />
      <div className="h-4 w-full max-w-2xl rounded bg-surface-muted/80" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
        <div className="h-32 rounded-lg bg-paper-bg border border-border-hairline/70" />
        <div className="h-32 rounded-lg bg-paper-bg border border-border-hairline/70" />
        <div className="h-32 rounded-lg bg-paper-bg border border-border-hairline/70" />
      </div>
      <span className="sr-only">Loading archive section…</span>
    </div>
  );
}

export interface CanonicalUrlState {
  tab: TabId;
  cat: 'All' | GalleryCategory;
  img: string | null;
  story: string | null;
  item: string | null;
  q: string | null;
  bay: string;
  era: HashEra;
  trail: WalkingAdventureId | null;
  walk: HashWalkProximity;
  theme: HashStoryTheme;
  compare: string | null;
  cmode: HashImageCompareMode;
  cb: number | string;
  ca: number | string;
  cpos?: number;
  gview: HashGalleryViewMode;
  col: string | null;
  sort: HashGallerySort;
  lic: HashLicenceTier;
  geo: boolean;
  decade: string | null;
  source: string | null;
  gallerySaved: boolean;
  sourceTier: HashSourceTier;
  sourceRepo: string | null;
  sourceSaved: boolean;
  sourcePage: number;
  checklistStatus: HashChecklistStatus;
  checklistQueue: HashChecklistQueue;
  checklistParish: string | null;
  checklistRepo: string | null;
  checklistLocality: HashChecklistLocality | null;
  checklistCategory: HashChecklistCategory | null;
  residentEra: HashResidentEra;
  priceSort: HashPriceSort;
  priceDir: HashSortDir;
  map: MapUrlParams;
}

function normalizeUrlState(parsed: ArchiveUrlState): CanonicalUrlState {
  return {
    tab: parsed.tab,
    cat: parsed.cat,
    img: parsed.img ?? null,
    story: parsed.story ?? null,
    item: parsed.item ?? null,
    q: parsed.q ?? null,
    bay: parsed.bay ?? '962',
    era: parsed.era ?? 'All',
    trail: parsed.trail ?? null,
    walk: parsed.walk ?? 'all',
    theme: parsed.theme ?? 'all',
    compare: parsed.compare ?? null,
    cmode: parsed.cmode ?? 'wipe',
    cb: parsed.cb ?? 0,
    ca: parsed.ca ?? 0,
    cpos: parsed.cpos,
    gview: parsed.gview ?? 'grid',
    col: parsed.col ?? null,
    sort: parsed.sort ?? 'archive',
    lic: parsed.lic ?? 'All',
    geo: Boolean(parsed.geo),
    decade: parsed.decade ?? null,
    source: parsed.source ?? null,
    gallerySaved: Boolean(parsed.gallerySaved),
    sourceTier: parsed.sourceTier ?? 'all',
    sourceRepo: parsed.sourceRepo ?? null,
    sourceSaved: Boolean(parsed.sourceSaved),
    sourcePage: parsed.sourcePage ?? 1,
    checklistStatus: parsed.checklistStatus ?? 'all',
    checklistQueue: parsed.checklistQueue ?? 'all',
    checklistParish: parsed.checklistParish ?? null,
    checklistRepo: parsed.checklistRepo ?? null,
    checklistLocality: parsed.checklistLocality ?? null,
    checklistCategory: parsed.checklistCategory ?? null,
    residentEra: parsed.residentEra ?? 'all',
    priceSort: parsed.priceSort ?? 'house',
    priceDir: parsed.priceDir ?? 'asc',
    map: parsed.map ?? {},
  };
}

type UrlStateAction = { type: 'SET'; state: CanonicalUrlState };

function urlStateReducer(_prev: CanonicalUrlState, action: UrlStateAction): CanonicalUrlState {
  return action.state;
}

function AudioTourMiniPlayerHost({
  hidden,
  lazyRetryTick,
  onOpenStory,
  onOpenGuidedStop,
}: {
  hidden: boolean;
  lazyRetryTick: number;
  onOpenStory: (storyId: string, queueStoryIds: readonly string[]) => void;
  onOpenGuidedStop: (
    tourId: string,
    stopId: string,
    stepNumber: number,
    landmarkId?: string
  ) => void;
}) {
  const audioTour = useAudioTourPlaybackOptional();
  const shouldShow =
    AUDIO_NARRATION_ENABLED &&
    !hidden &&
    (Boolean(audioTour?.speechError) ||
      (Boolean(audioTour?.activeStory || audioTour?.activeGuidedStop) &&
        Boolean(audioTour?.isPlaying)));
  if (!shouldShow) {
    return null;
  }
  const AudioTourMiniPlayer = audioTourMiniPlayerLazy.getComponent();
  return (
    <Suspense key={lazyRetryTick} fallback={null}>
      <AudioTourMiniPlayer onOpenStory={onOpenStory} onOpenGuidedStop={onOpenGuidedStop} />
    </Suspense>
  );
}

function AppModalsLoadingFallback({ onClose }: { onClose: () => void }) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="app-modals-loading-fallback"
      className="print-hidden fixed inset-0 z-50 flex items-center justify-center bg-scrim-espresso/75 backdrop-blur-xs p-4"
    >
      <div className="bg-card-surface rounded-2xl border border-border-hairline shadow-modal px-5 py-4 flex items-center gap-4 max-w-sm w-full">
        <span
          aria-hidden="true"
          className="w-5 h-5 rounded-full border-2 border-border-hairline border-t-potteries-brick animate-spin motion-reduce:animate-none shrink-0"
        />
        <span className="text-sm font-medium text-ink-primary flex-1">Opening viewer…</span>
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

export default function App() {
  const initialParse = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        state: normalizeUrlState({
          tab: 'explore',
          cat: 'All',
          img: null,
        }),
        diagnostics: [] as HashDiagnostic[],
        shouldRewrite: false,
      };
    }
    const parsed = parseHashStateWithDiagnostics(window.location.hash);
    const searchParams = new URLSearchParams(window.location.search);
    if (!window.location.hash && searchParams.get('view') === 'private-962') {
      parsed.state.tab = 'overview';
    }
    return {
      state: normalizeUrlState(parsed.state),
      diagnostics: parsed.diagnostics,
      shouldRewrite: parsed.shouldRewrite,
    };
  }, []);
  const initialUrlState = initialParse.state;

  const [urlState, dispatchUrlState] = useReducer(urlStateReducer, initialUrlState);
  const urlStateRef = useRef<CanonicalUrlState>(urlState);
  urlStateRef.current = urlState;

  const {
    tab: activeTab,
    col: sharedColParam,
    trail: exploreTrail,
    walk: exploreWalk,
    theme: exploreTheme,
    map: mapParams,
    item: focusedItemId,
    q: sectionQuery,
  } = urlState;
  const [collectionDrawerOpen, setCollectionDrawerOpen] = useState(() =>
    Boolean(initialUrlState.col)
  );
  useEffect(() => {
    if (sharedColParam) {
      setCollectionDrawerOpen(true);
    }
  }, [sharedColParam]);
  const activeMapTrailId: WalkingAdventureId | null = mapParams.trail ?? null;

  const [hasNavigatedTab, setHasNavigatedTab] = useState(false);
  const [hasVisitedMap, setHasVisitedMap] = useState(initialUrlState.tab === 'map');
  const [lastHouseSubTab, setLastHouseSubTab] = useState<HouseSubTabId>(() =>
    getHouseSubTab(initialUrlState.tab)
  );
  const lastHouseSubTabRef = useRef<HouseSubTabId>(lastHouseSubTab);
  lastHouseSubTabRef.current = lastHouseSubTab;
  const [focusRequestNonce, setFocusRequestNonce] = useState(0);
  const [mapFocusStoryId, setMapFocusStoryId] = useState<string | null>(null);
  const [autoStartMapTour, setAutoStartMapTour] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchFocusTrigger, setSearchFocusTrigger] = useState(0);
  // Track desktop (>= 768px) viewport so primary tabpanel avoids dangling aria-labelledby on mobile
  const isDesktopViewport = useMediaQuery('(min-width: 768px)', { defaultValue: true });
  const [lightboxState, setLightboxState] = useState<{
    item: GalleryItem;
    items?: GalleryItem[];
  } | null>(null);
  const lightboxFileRef = useRef<string | null>(null);
  lightboxFileRef.current = lightboxState?.item.file ?? null;
  const [storyReaderState, setStoryReaderState] = useState<{
    storyId: string;
    storyIds: readonly string[];
  } | null>(null);
  const storyReaderIdRef = useRef<string | null>(null);
  storyReaderIdRef.current = storyReaderState?.storyId ?? null;
  const [isPrinting, setIsPrinting] = useState(false);
  const [printTrailId, setPrintTrailId] = useState<
    import('./data/walkthroughsIndex').WalkthroughId | 'all' | null
  >(null);
  const printTrailIdRef = useRef<import('./data/walkthroughsIndex').WalkthroughId | 'all' | null>(
    null
  );
  printTrailIdRef.current = printTrailId;
  const [printCollection, setPrintCollection] = useState<{
    collection: import('./utils/savedCollection').SavedCollectionState;
    citationStyle: import('./utils/citationFormat').CitationStyle;
  } | null>(null);
  const printCollectionRef = useRef(printCollection);
  printCollectionRef.current = printCollection;
  const [printMapSnapshot, setPrintMapSnapshot] = useState<
    import('./components/HistoricMapPrintSummary').HistoricMapPrintSummaryProps | null
  >(null);
  const printMapSnapshotRef = useRef(printMapSnapshot);
  printMapSnapshotRef.current = printMapSnapshot;
  const [plottedPack, setPlottedPack] = useState<{
    landmarkIds: readonly string[];
    title: string;
  } | null>(null);
  const [isPreparingPrint, setIsPreparingPrint] = useState(false);
  const [printError, setPrintError] = useState<{ message: string; retry: () => void } | null>(null);
  const [routeNotice, setRouteNotice] = useState<{
    message: string;
    actionLabel?: string;
    actionTab?: TabId;
  } | null>(() =>
    initialParse.diagnostics.length > 0
      ? { message: describeHashDiagnostics(initialParse.diagnostics) }
      : null
  );
  const [lazyRetryTick, setLazyRetryTick] = useState(0);
  const [privateMapSession, setPrivateMapSession] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('view') === 'private-962'
  );

  const handleRetryLazy = useCallback((handle: { retry: () => void }) => {
    handle.retry();
    setLazyRetryTick((n) => n + 1);
  }, []);

  const SecondaryTabPanels = secondaryTabPanelsLazy.getComponent();
  const AppModals = appModalsLazy.getComponent();
  const HistoricMapTab = historicMapLazy.getComponent();
  const PrintDossierView = printDossierViewLazy.getComponent();
  const TrailPrintSheet = trailPrintLazy.getComponent();
  const CollectionPrintSheet = collectionPrintLazy.getComponent();
  const HistoricMapPrintSummary = historicMapPrintLazy.getComponent();

  const isMountedRef = useRef(true);
  const topRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const stickyNavRef = useRef<HTMLDivElement | null>(null);
  const mobileBottomNavRef = useRef<HTMLElement | null>(null);
  const mobileSearchToggleRef = useRef<HTMLButtonElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const primaryTabRefs = useRef<Partial<Record<PrimaryNavId, HTMLButtonElement | null>>>({});
  const houseSubTabRefs = useRef<Partial<Record<HouseSubTabId, HTMLButtonElement | null>>>({});
  const deepLinkRequestRef = useRef(0);
  const storyDeepLinkRequestRef = useRef(0);
  const decadeDeepLinkRequestRef = useRef(0);
  const sourcesPageDeepLinkRequestRef = useRef(0);
  const compareDeepLinkRequestRef = useRef(0);
  const itemDeepLinkRequestRef = useRef(0);
  const queryHashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelPendingQueryHashUpdate = useCallback(() => {
    if (queryHashTimerRef.current !== null) {
      clearTimeout(queryHashTimerRef.current);
      queryHashTimerRef.current = null;
    }
  }, []);

  const activePrimaryNav = getPrimaryNavId(activeTab);
  const activeHouseSubTab = getHouseSubTab(activeTab);
  const showingHouse = isHouseTab(activeTab);
  const hasPrimaryTabControl = PRIMARY_TABS.some((t) => t.id === activePrimaryNav);
  const activePrimaryTabObj =
    PRIMARY_TABS.find((t) => t.id === activePrimaryNav) ?? PRIMARY_TABS[0];

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cancelPendingQueryHashUpdate();
    };
  }, [cancelPendingQueryHashUpdate]);

  useEffect(() => {
    if (activeTab === 'map') {
      setHasVisitedMap(true);
    }
    if (isHouseTab(activeTab)) {
      setLastHouseSubTab(getHouseSubTab(activeTab));
    }
  }, [activeTab]);

  // Ensure Ctrl+K / Cmd+K expands and focuses global archive search outside editable fields (WCAG 2.1.4)
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if (isGlobalSearchShortcut(event)) {
        if (isEditableTarget(event.target)) {
          return;
        }
        event.preventDefault();
        setMobileSearchOpen(true);
        setSearchFocusTrigger((n) => n + 1);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const handleCloseMobileSearch = useCallback(() => {
    setMobileSearchOpen(false);
    mobileSearchToggleRef.current?.focus();
  }, []);

  const lastSyncedNavRef = useRef<{ hash: string; eventType: string } | null>(null);

  const getCleanedSearch = useCallback((stripPrivateQuery: boolean): string => {
    if (typeof window === 'undefined') return '';
    if (!stripPrivateQuery || !window.location.search) return window.location.search;
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') !== 'private-962') return window.location.search;
    params.delete('view');
    const serialized = params.toString();
    return serialized ? `?${serialized}` : '';
  }, []);

  const pushUrlHash = useCallback(
    (next: ArchiveUrlState, historyState: Record<string, unknown> | null = null) => {
      cancelPendingQueryHashUpdate();
      lastSyncedNavRef.current = null;
      if (typeof window === 'undefined') return;
      const nextHash = buildHashState(next);
      const nextSearch = getCleanedSearch(!isHouseTab(next.tab));
      if (window.location.hash === nextHash && window.location.search === nextSearch) return;
      const targetUrl = `${window.location.pathname}${nextSearch}${nextHash}`;
      window.history.pushState(historyState, '', targetUrl);
    },
    [cancelPendingQueryHashUpdate, getCleanedSearch]
  );

  const replaceUrlHash = useCallback(
    (next: ArchiveUrlState, historyState?: Record<string, unknown> | null) => {
      cancelPendingQueryHashUpdate();
      lastSyncedNavRef.current = null;
      if (typeof window === 'undefined') return;
      const nextHash = buildHashState(next);
      const nextSearch = getCleanedSearch(!isHouseTab(next.tab));
      if (
        window.location.hash === nextHash &&
        window.location.search === nextSearch &&
        historyState === undefined
      ) {
        return;
      }
      const targetUrl = `${window.location.pathname}${nextSearch}${nextHash}`;
      const nextState = historyState !== undefined ? historyState : window.history.state;
      window.history.replaceState(nextState, '', targetUrl);
    },
    [cancelPendingQueryHashUpdate, getCleanedSearch]
  );

  // Canonicalize legacy ?view=private-962 query param to #private/962 on mount so back/forward and Return to Stories stay clean
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('view') === 'private-962') {
      params.delete('view');
      const nextSearch = params.toString() ? `?${params.toString()}` : '';
      const nextHash = window.location.hash || '#private/962';
      window.history.replaceState(
        window.history.state,
        '',
        `${window.location.pathname}${nextSearch}${nextHash}`
      );
    }
  }, []);

  const commitUrlState = useCallback(
    (
      patch: Partial<CanonicalUrlState>,
      historyMode: 'push' | 'replace' | 'none' = 'push',
      historyState?: Record<string, unknown> | null
    ) => {
      const next: CanonicalUrlState = { ...urlStateRef.current, ...patch };
      urlStateRef.current = next;
      dispatchUrlState({ type: 'SET', state: next });
      if (historyMode === 'push') {
        pushUrlHash(next, historyState ?? null);
      } else if (historyMode === 'replace') {
        replaceUrlHash(next, historyState);
      }
      return next;
    },
    [pushUrlHash, replaceUrlHash]
  );

  const resolveDeepLinkImage = useCallback(
    (imgFile: string | null) => {
      const requestId = ++deepLinkRequestRef.current;
      if (!imgFile) {
        setLightboxState(null);
        return;
      }
      import('./utils/deepLinkResolvers')
        .then(({ loadDeepLinkImage }) => loadDeepLinkImage(imgFile))
        .then((result) => {
          if (deepLinkRequestRef.current !== requestId) return;
          if (result) {
            setLightboxState(result);
          } else {
            setLightboxState(null);
            if (urlStateRef.current.img === imgFile) {
              commitUrlState({ img: null }, 'replace');
            }
            setRouteNotice({
              message:
                'That photograph could not be found in the archive. Showing the current archive view instead.',
              actionLabel: 'Browse Pictures',
              actionTab: 'gallery',
            });
          }
        })
        .catch(() => {
          if (deepLinkRequestRef.current !== requestId) return;
          setLightboxState(null);
          if (urlStateRef.current.img === imgFile) {
            commitUrlState({ img: null }, 'replace');
          }
          setRouteNotice({
            message: 'That photograph could not be loaded from the archive.',
            actionLabel: 'Browse Pictures',
            actionTab: 'gallery',
          });
        });
    },
    [commitUrlState]
  );

  const resolveDeepLinkStory = useCallback(
    (storyId: string | null | undefined, tabOverride?: TabId) => {
      const requestId = ++storyDeepLinkRequestRef.current;
      if (!storyId) {
        setStoryReaderState(null);
        return;
      }
      const includePrivate = isHouseTab(tabOverride ?? urlStateRef.current.tab);
      if (!includePrivate && isPrivateStoryId(storyId)) {
        setStoryReaderState(null);
        if (urlStateRef.current.story === storyId) {
          commitUrlState({ story: null }, 'replace');
        }
        setRouteNotice({
          message: `That story could not be found in the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
          actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
          actionTab: 'explore',
        });
        return;
      }
      void resolveStoryIdsForHashAsync(storyId, includePrivate)
        .then(async (resolved) => {
          if (storyDeepLinkRequestRef.current !== requestId) return;
          if (resolved?.storyId) {
            setStoryReaderState({ storyId: resolved.storyId, storyIds: resolved.storyIds });
            return;
          }
          const { loadDeepLinkStoryFallback } = await import('./utils/deepLinkResolvers');
          const result = await loadDeepLinkStoryFallback(
            storyId,
            resolved?.allStoryIds ?? [],
            includePrivate
          );
          if (storyDeepLinkRequestRef.current !== requestId) return;
          if (!result) {
            setStoryReaderState(null);
            if (urlStateRef.current.story === storyId) {
              commitUrlState({ story: null }, 'replace');
            }
            setRouteNotice({
              message: `That story could not be found in the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
              actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
              actionTab: 'explore',
            });
            return;
          }
          setStoryReaderState(result);
        })
        .catch(() => {
          if (storyDeepLinkRequestRef.current !== requestId) return;
          setStoryReaderState(null);
          if (urlStateRef.current.story === storyId) {
            commitUrlState({ story: null }, 'replace');
          }
          setRouteNotice({
            message: 'That story could not be loaded from the archive.',
            actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
            actionTab: 'explore',
          });
        });
    },
    [commitUrlState]
  );

  const resolveDeepLinkCompare = useCallback(
    (compareId: string | null | undefined) => {
      const requestId = ++compareDeepLinkRequestRef.current;
      if (!compareId) return;
      import('./utils/deepLinkResolvers')
        .then(({ hasDeepLinkComparePair }) => hasDeepLinkComparePair(compareId))
        .then((exists) => {
          if (compareDeepLinkRequestRef.current !== requestId) return;
          if (!exists && urlStateRef.current.compare === compareId) {
            commitUrlState({ compare: null }, 'replace');
            setRouteNotice({
              message:
                'That Then & Now comparison could not be found. Showing the Pictures gallery instead.',
            });
          }
        })
        .catch(() => {
          // Leave compare param untouched on transient chunk error
        });
    },
    [commitUrlState]
  );

  const resolveDeepLinkItem = useCallback(
    (tab: TabId, itemId: string | null | undefined) => {
      const requestId = ++itemDeepLinkRequestRef.current;
      if (!itemId) return;
      import('./utils/deepLinkResolvers')
        .then(({ hasDeepLinkItem }) => hasDeepLinkItem(tab, itemId))
        .then((exists) => {
          if (itemDeepLinkRequestRef.current !== requestId) return;
          if (!exists && urlStateRef.current.tab === tab && urlStateRef.current.item === itemId) {
            commitUrlState({ item: null }, 'replace');
            setRouteNotice({
              message: describeHashDiagnostics([
                { kind: 'invalid_item', param: 'item', rawValue: itemId },
              ]),
            });
          }
        })
        .catch(() => {
          // Leave item param untouched on transient chunk error
        });
    },
    [commitUrlState]
  );

  const resolveDeepLinkGalleryDecade = useCallback(
    (tab: TabId, decade: string | null | undefined) => {
      const requestId = ++decadeDeepLinkRequestRef.current;
      if (tab !== 'gallery' || !decade) return;
      import('./utils/deepLinkResolvers')
        .then(({ hasDeepLinkGalleryDecade }) => hasDeepLinkGalleryDecade(decade))
        .then((exists) => {
          if (decadeDeepLinkRequestRef.current !== requestId) return;
          if (
            !exists &&
            urlStateRef.current.tab === 'gallery' &&
            urlStateRef.current.decade === decade
          ) {
            commitUrlState({ decade: null }, 'replace');
            setRouteNotice({
              message: describeHashDiagnostics([
                { kind: 'invalid_filter_param', param: 'decade', rawValue: decade },
              ]),
            });
          }
        })
        .catch(() => {
          // Leave decade param untouched on transient chunk error
        });
    },
    [commitUrlState]
  );

  const resolveDeepLinkSourcesPage = useCallback(
    (tab: TabId, page: number | undefined) => {
      const requestId = ++sourcesPageDeepLinkRequestRef.current;
      if (tab !== 'sources' || !page || page <= 1) return;
      import('./utils/deepLinkResolvers')
        .then(({ resolveDeepLinkSourcesMaxPage }) => resolveDeepLinkSourcesMaxPage(25))
        .then((maxPage) => {
          if (sourcesPageDeepLinkRequestRef.current !== requestId) return;
          if (
            page > maxPage &&
            urlStateRef.current.tab === 'sources' &&
            urlStateRef.current.sourcePage === page
          ) {
            commitUrlState({ sourcePage: 1 }, 'replace');
            setRouteNotice({
              message: describeHashDiagnostics([
                { kind: 'invalid_page_param', param: 'page', rawValue: String(page) },
              ]),
            });
          }
        })
        .catch(() => {
          // Leave page param untouched on transient chunk error
        });
    },
    [commitUrlState]
  );

  const resetOverlays = useCallback(
    (options?: { keepLightbox?: boolean; keepStory?: boolean; keepCollection?: boolean }) => {
      if (!options?.keepCollection) {
        setCollectionDrawerOpen(false);
      }
      setMobileSearchOpen(false);
      if (!options?.keepLightbox) {
        deepLinkRequestRef.current += 1;
        lightboxFileRef.current = null;
        setLightboxState(null);
      }
      if (!options?.keepStory) {
        storyDeepLinkRequestRef.current += 1;
        storyReaderIdRef.current = null;
        setStoryReaderState(null);
      }
    },
    []
  );

  // Clean up invalid initial deep-link URL params via history.replaceState on mount
  useEffect(() => {
    if (initialParse.shouldRewrite) {
      replaceUrlHash(initialParse.state);
    }
  }, [initialParse, replaceUrlHash]);

  // Resolve initial #img=..., #story=..., #compare=..., #item=..., #decade=..., and #page=... deep links asynchronously
  useEffect(() => {
    if (initialUrlState.img) {
      resolveDeepLinkImage(initialUrlState.img);
    }
    if (initialUrlState.story) {
      resolveDeepLinkStory(initialUrlState.story, initialUrlState.tab);
    }
    if (initialUrlState.compare) {
      resolveDeepLinkCompare(initialUrlState.compare);
    }
    if (initialUrlState.item) {
      resolveDeepLinkItem(initialUrlState.tab, initialUrlState.item);
    }
    if (initialUrlState.decade) {
      resolveDeepLinkGalleryDecade(initialUrlState.tab, initialUrlState.decade);
    }
    if (initialUrlState.sourcePage > 1) {
      resolveDeepLinkSourcesPage(initialUrlState.tab, initialUrlState.sourcePage);
    }
  }, [
    initialUrlState.tab,
    initialUrlState.img,
    initialUrlState.story,
    initialUrlState.compare,
    initialUrlState.item,
    initialUrlState.decade,
    initialUrlState.sourcePage,
    resolveDeepLinkImage,
    resolveDeepLinkStory,
    resolveDeepLinkCompare,
    resolveDeepLinkItem,
    resolveDeepLinkGalleryDecade,
    resolveDeepLinkSourcesPage,
  ]);

  // Sync document title with active story (when open) or active tab
  useEffect(() => {
    const subtitle = TAB_TITLES[activeTab] ?? TAB_TITLES.explore;
    const prefix = isHouseTab(activeTab) ? '962 Leek Road' : 'Bucknall & the Caldon Canal';
    const fallbackTitle = `${prefix} — ${subtitle}`;
    const openStoryId = storyReaderState?.storyId;
    if (!openStoryId) {
      document.title = fallbackTitle;
      return undefined;
    }
    let active = true;
    void import('./data/localStoriesIndex')
      .then(({ getStorySummaryById }) => {
        if (!active) return;
        const summary = getStorySummaryById(openStoryId);
        document.title = summary ? `${summary.title} — ${prefix}` : fallbackTitle;
      })
      .catch(() => {
        if (active) {
          document.title = fallbackTitle;
        }
      });
    return () => {
      active = false;
    };
  }, [activeTab, storyReaderState?.storyId]);

  // Listen to browser hashchange & popstate for back/forward and deep links
  useEffect(() => {
    const syncFromUrl = (event: Event) => {
      const incomingHash = window.location.hash;
      if (isLandmarkHash(incomingHash)) return;
      if (
        lastSyncedNavRef.current &&
        lastSyncedNavRef.current.hash === incomingHash &&
        lastSyncedNavRef.current.eventType !== event.type
      ) {
        lastSyncedNavRef.current = null;
        return;
      }
      cancelPendingQueryHashUpdate();
      setMobileSearchOpen(false);
      const result = parseHashStateWithDiagnostics(incomingHash);
      const isPrivateQuery =
        new URLSearchParams(window.location.search).get('view') === 'private-962';
      if (isPrivateQuery) {
        setPrivateMapSession(true);
        if (!incomingHash) {
          result.state.tab = 'overview';
        }
      }
      const parsed = normalizeUrlState(result.state);
      setCollectionDrawerOpen(Boolean(parsed.col));
      setHasNavigatedTab(true);
      urlStateRef.current = parsed;
      dispatchUrlState({ type: 'SET', state: parsed });
      setAutoStartMapTour(false);
      if (result.diagnostics.length > 0) {
        setRouteNotice({ message: describeHashDiagnostics(result.diagnostics) });
        if (result.shouldRewrite) {
          replaceUrlHash(parsed);
        }
      } else {
        setRouteNotice(null);
      }
      lastSyncedNavRef.current = { hash: window.location.hash, eventType: event.type };
      resolveDeepLinkStory(parsed.story, parsed.tab);
      if (parsed.img !== lightboxFileRef.current) {
        resolveDeepLinkImage(parsed.img);
      }
      resolveDeepLinkCompare(parsed.compare);
      resolveDeepLinkItem(parsed.tab, parsed.item);
      resolveDeepLinkGalleryDecade(parsed.tab, parsed.decade);
      resolveDeepLinkSourcesPage(parsed.tab, parsed.sourcePage);
    };

    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, [
    cancelPendingQueryHashUpdate,
    replaceUrlHash,
    resolveDeepLinkImage,
    resolveDeepLinkStory,
    resolveDeepLinkCompare,
    resolveDeepLinkItem,
    resolveDeepLinkGalleryDecade,
    resolveDeepLinkSourcesPage,
  ]);

  // Print dossier mode hooks (beforeprint/afterprint + matchMedia('print'))
  useEffect(() => {
    const handleBeforePrint = () => {
      if (!printTrailIdRef.current && !printCollectionRef.current && !printMapSnapshotRef.current) {
        import('./components/tabLoaders')
          .then(({ PRINT_TAB_LOADERS }) => {
            for (const loader of PRINT_TAB_LOADERS) {
              loader().catch(() => {});
            }
          })
          .catch(() => {});
        import('./utils/lazySources').then((m) => m.loadAllSources()).catch(() => {});
      }
      setIsPrinting(true);
    };
    const handleAfterPrint = () => {
      printTrailIdRef.current = null;
      printCollectionRef.current = null;
      printMapSnapshotRef.current = null;
      setIsPrinting(false);
      setPrintTrailId(null);
      setPrintCollection(null);
      setPrintMapSnapshot(null);
      setIsPreparingPrint(false);
    };
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);

    const mql = typeof window.matchMedia === 'function' ? window.matchMedia('print') : null;
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        handleBeforePrint();
      } else {
        printTrailIdRef.current = null;
        printCollectionRef.current = null;
        printMapSnapshotRef.current = null;
        setIsPrinting(false);
        setPrintTrailId(null);
        setPrintCollection(null);
        setPrintMapSnapshot(null);
        setIsPreparingPrint(false);
      }
    };
    mql?.addEventListener?.('change', handleMediaChange);

    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
      mql?.removeEventListener?.('change', handleMediaChange);
    };
  }, []);

  const handleExitPrintView = useCallback(() => {
    printTrailIdRef.current = null;
    printCollectionRef.current = null;
    printMapSnapshotRef.current = null;
    setIsPrinting(false);
    setPrintTrailId(null);
    setPrintCollection(null);
    setPrintMapSnapshot(null);
    setIsPreparingPrint(false);
  }, []);

  useEffect(() => {
    if (!isPrinting || isPreparingPrint) return;
    const handleWindowFocus = () => {
      handleExitPrintView();
    };
    window.addEventListener('focus', handleWindowFocus);
    return () => {
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [isPrinting, isPreparingPrint, handleExitPrintView]);

  const handlePrintDossier = useCallback(async () => {
    if (isPreparingPrint) return;
    setPrintError(null);
    setIsPreparingPrint(true);
    try {
      const { runPrintDossier } = await import('./utils/printWorkflow');
      await runPrintDossier({
        isMounted: () => isMountedRef.current,
        clearPrintTrailId: () => {
          printTrailIdRef.current = null;
          printCollectionRef.current = null;
          printMapSnapshotRef.current = null;
          setPrintTrailId(null);
          setPrintCollection(null);
          setPrintMapSnapshot(null);
        },
        setIsPrinting,
        setPrintError,
        onRetry: () => {
          void handlePrintDossier();
        },
      });
    } finally {
      if (isMountedRef.current) {
        setIsPreparingPrint(false);
      }
    }
  }, [isPreparingPrint]);

  const handlePrintTrail = useCallback(
    async (adventureId: import('./data/walkthroughsIndex').WalkthroughId) => {
      if (isPreparingPrint) return;
      setPrintError(null);
      setIsPreparingPrint(true);
      try {
        const { runPrintTrail } = await import('./utils/printWorkflow');
        await runPrintTrail({
          adventureId,
          loadTrailPrintSheet,
          isMounted: () => isMountedRef.current,
          setPrintTrailId: (id) => {
            printTrailIdRef.current = id;
            setPrintTrailId(id);
          },
          setIsPrinting,
          setPrintError,
          onRetry: () => {
            void handlePrintTrail(adventureId);
          },
        });
      } finally {
        if (isMountedRef.current) {
          setIsPreparingPrint(false);
        }
      }
    },
    [isPreparingPrint]
  );

  const handlePrintMap = useCallback(
    async (
      snapshot: import('./components/HistoricMapPrintSummary').HistoricMapPrintSummaryProps
    ) => {
      if (isPreparingPrint) return;
      setPrintError(null);
      setIsPreparingPrint(true);
      try {
        const { runPrintMap } = await import('./utils/printWorkflow');
        await runPrintMap({
          loadMapPrintSummary: loadHistoricMapPrintSummary,
          isMounted: () => isMountedRef.current,
          applyMapSnapshot: () => {
            printTrailIdRef.current = null;
            printCollectionRef.current = null;
            setPrintTrailId(null);
            setPrintCollection(null);
            printMapSnapshotRef.current = snapshot;
            setPrintMapSnapshot(snapshot);
          },
          clearMapSnapshot: () => {
            printMapSnapshotRef.current = null;
            setPrintMapSnapshot(null);
          },
          setIsPrinting,
          setPrintError,
          onRetry: () => {
            void handlePrintMap(snapshot);
          },
        });
      } finally {
        if (isMountedRef.current) {
          setIsPreparingPrint(false);
        }
      }
    },
    [isPreparingPrint]
  );

  const handlePrintResearchBrief = useCallback(
    async (
      collection: import('./utils/savedCollection').SavedCollectionState,
      citationStyle: import('./utils/citationFormat').CitationStyle
    ) => {
      if (isPreparingPrint) return;
      setPrintError(null);
      setIsPreparingPrint(true);
      try {
        await loadCollectionPrintSheet();
        if (!isMountedRef.current) return;
        printTrailIdRef.current = null;
        setPrintTrailId(null);
        const nextPrint = { collection, citationStyle };
        printCollectionRef.current = nextPrint;
        setPrintCollection(nextPrint);
        setIsPrinting(true);
        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            if (isMountedRef.current && typeof window.print === 'function') {
              window.print();
            }
          });
        });
      } catch {
        if (isMountedRef.current) {
          setPrintError({
            message: 'Could not prepare the Research Brief for printing.',
            retry: () => {
              void handlePrintResearchBrief(collection, citationStyle);
            },
          });
        }
      } finally {
        if (isMountedRef.current) {
          setIsPreparingPrint(false);
        }
      }
    },
    [isPreparingPrint]
  );

  const handlePlotPackOnMap = useCallback(
    (landmarkIds: readonly string[], packTitle: string) => {
      if (landmarkIds.length === 0) return;
      setPlottedPack({ landmarkIds: [...landmarkIds], title: packTitle });
      setHasVisitedMap(true);
      commitUrlState(
        {
          ...urlStateRef.current,
          tab: 'map',
          item: landmarkIds[0],
          map: {
            ...urlStateRef.current.map,
            trail: null,
            tour: null,
            tourStep: null,
          },
        },
        'push'
      );
    },
    [commitUrlState]
  );

  // Sync CSS custom properties for sticky top nav & fixed mobile bottom nav (WCAG 2.4.11)
  useCssHeightVar(stickyNavRef, '--sticky-nav-height');
  useCssHeightVar(mobileBottomNavRef, '--mobile-bottom-nav-height');

  // Center active desktop tab smoothly when nav overflows on narrow viewports
  useEffect(() => {
    const navEl = navRef.current;
    const activeEl = primaryTabRefs.current[activePrimaryNav];
    if (navEl && activeEl && navEl.scrollWidth > navEl.clientWidth + 1) {
      activeEl.scrollIntoView?.({
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    }
  }, [activePrimaryNav]);

  const handleSelectTab = useCallback(
    (tab: TabId) => {
      const resolvedTab: TabId = tab === 'house' ? lastHouseSubTabRef.current : tab;
      if (!isHouseTab(resolvedTab)) {
        setPrivateMapSession(false);
      }
      setHasNavigatedTab(true);
      setAutoStartMapTour(false);
      setMapFocusStoryId(null);
      setRouteNotice(null);
      setCollectionDrawerOpen(false);
      setMobileSearchOpen(false);
      commitUrlState(
        {
          ...DEFAULT_TAB_FILTER_RESET,
          tab: resolvedTab,
          img: lightboxFileRef.current,
          story: storyReaderIdRef.current,
          item: null,
          q: null,
          col: null,
          ...(resolvedTab === 'gallery' ? { compare: null } : {}),
        },
        'push'
      );
    },
    [commitUrlState]
  );

  const handleSelectTerraceBay = useCallback(
    (house: string, options?: { replace?: boolean }) => {
      commitUrlState(
        {
          tab: 'terrace',
          img: lightboxFileRef.current,
          bay: house,
        },
        options?.replace ? 'replace' : 'push'
      );
    },
    [commitUrlState]
  );

  const buildResetMapParams = useCallback(
    (overrides?: Partial<MapUrlParams>): MapUrlParams => ({
      ...urlStateRef.current.map,
      trail: null,
      tour: null,
      tourStep: null,
      ...overrides,
    }),
    []
  );

  const commitWithLightbox = useCallback(
    (patch: Partial<CanonicalUrlState>, historyMode: 'push' | 'replace' | 'none' = 'push') =>
      commitUrlState({ ...patch, img: lightboxFileRef.current }, historyMode),
    [commitUrlState]
  );

  const handleNavigateFromTerrace = useCallback(
    (target: { tab: TabId; item?: string | null; q?: string | null }) => {
      const nextItem = target.item ?? null;
      const nextQ = target.q?.trim() || null;
      setHasNavigatedTab(true);
      if (target.tab === 'map') {
        setPrivateMapSession(true);
      }
      setFocusRequestNonce((n) => n + 1);
      setAutoStartMapTour(false);
      commitUrlState(
        {
          tab: target.tab,
          img: null,
          item: nextItem,
          q: nextQ,
          ...(target.tab === 'map' ? { map: buildResetMapParams() } : {}),
        },
        'push'
      );
    },
    [commitUrlState, buildResetMapParams]
  );

  const handleJumpToGallery = useCallback(() => {
    handleSelectTab('gallery');
  }, [handleSelectTab]);

  const handleSectionQueryChange = useCallback(
    (query: string) => {
      const trimmed = query.trim() || null;
      const next = commitUrlState(
        {
          img: lightboxFileRef.current,
          story: storyReaderIdRef.current,
          q: trimmed,
        },
        'none'
      );
      cancelPendingQueryHashUpdate();
      if (trimmed === null) {
        replaceUrlHash(next);
        return;
      }
      queryHashTimerRef.current = setTimeout(() => {
        queryHashTimerRef.current = null;
        replaceUrlHash(next);
      }, 150);
    },
    [commitUrlState, cancelPendingQueryHashUpdate, replaceUrlHash]
  );

  const buildCleanTourLaunchMapParams = useCallback(
    (currentMap: MapUrlParams, tourId?: string, tourStep = 1): MapUrlParams => {
      const resolvedTourId: CanonicalGuidedTourId =
        tourId && (GUIDED_TOUR_IDS as readonly string[]).includes(tourId)
          ? (tourId as CanonicalGuidedTourId)
          : 'chronological-era';
      return {
        ...(currentMap.tileMode ? { tileMode: currentMap.tileMode } : {}),
        tour: resolvedTourId,
        tourStep,
        trail: null,
      };
    },
    []
  );

  const handleStartGuidedWalk = useCallback(
    (tourId?: string) => {
      setHasNavigatedTab(true);
      setAutoStartMapTour(false);
      setMapFocusStoryId(null);
      commitUrlState(
        {
          tab: 'map',
          img: null,
          item: null,
          q: null,
          map: buildCleanTourLaunchMapParams(urlStateRef.current.map, tourId, 1),
        },
        'push'
      );
    },
    [commitUrlState, buildCleanTourLaunchMapParams]
  );

  const handleWalkTrailOnMap = useCallback(
    (trailId: WalkingAdventureId) => {
      setHasNavigatedTab(true);
      setAutoStartMapTour(false);
      setMapFocusStoryId(null);
      commitUrlState(
        {
          tab: 'map',
          img: null,
          item: null,
          q: null,
          map: buildResetMapParams({ trail: trailId }),
        },
        'push'
      );
    },
    [commitUrlState, buildResetMapParams]
  );

  const handleSelectMapTrail = useCallback(
    (trailId: WalkingAdventureId | null) => {
      if ((urlStateRef.current.map.trail ?? null) === trailId) return;
      setMapFocusStoryId(null);
      commitUrlState(
        {
          map: {
            ...urlStateRef.current.map,
            trail: trailId,
            ...(trailId ? { tour: null, tourStep: null } : {}),
          },
        },
        'push'
      );
    },
    [commitUrlState]
  );

  const handleJumpToMapLandmark = useCallback(
    (landmarkId: string, mapOverrides?: Partial<MapUrlParams>, storyId?: string) => {
      setHasNavigatedTab(true);
      setPrivateMapSession(isHouseTab(urlStateRef.current.tab));
      resetOverlays();
      setMapFocusStoryId(storyId ?? null);
      setFocusRequestNonce((n) => n + 1);
      setAutoStartMapTour(false);
      commitUrlState(
        {
          tab: 'map',
          img: null,
          story: null,
          col: null,
          item: landmarkId,
          q: null,
          map: buildResetMapParams(mapOverrides),
        },
        'push'
      );
    },
    [commitUrlState, buildResetMapParams, resetOverlays]
  );

  const handleSelectMapLandmarkId = useCallback(
    (landmarkId: string | null) => {
      if (urlStateRef.current.tab !== 'map') return;
      if ((urlStateRef.current.item ?? null) === landmarkId) return;
      setMapFocusStoryId(null);
      commitUrlState({ item: landmarkId }, 'push');
    },
    [commitUrlState]
  );

  const handleSelectSearchHit = useCallback(
    (hit: ArchiveSearchHit) => {
      setHasNavigatedTab(true);
      resetOverlays({ keepStory: Boolean(hit.story) });
      setAutoStartMapTour(false);

      if (hit.story) {
        const hitStory = hit.story;
        const includePrivate = isHouseTab(urlStateRef.current.tab);
        if (!includePrivate && isPrivateStoryId(hitStory.id)) {
          setStoryReaderState(null);
          setRouteNotice({
            message: `That story could not be found in the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
            actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
            actionTab: 'explore',
          });
          return;
        }
        storyReaderIdRef.current = hitStory.id;
        setStoryReaderState({
          storyId: hitStory.id,
          storyIds: [hitStory.id],
        });
        void import('./data/localStoriesIndex').then(({ getStorySummariesForAdventure }) => {
          const trailIds = filterPublicStories(
            getStorySummariesForAdventure(hitStory.adventureId),
            includePrivate
          ).map((s) => s.id);
          if (trailIds.length > 0) {
            setStoryReaderState((prev) =>
              prev && prev.storyId === hitStory.id ? { ...prev, storyIds: trailIds } : prev
            );
          }
        });
        commitUrlState(
          {
            tab: 'explore',
            img: null,
            story: hitStory.id,
            col: null,
            item: null,
            q: null,
          },
          'push',
          { __archiveModalLayer: 'story' }
        );
        return;
      }

      if (hit.adventureId) {
        setFocusRequestNonce((n) => n + 1);
        commitUrlState(
          {
            tab: 'explore',
            trail: hit.adventureId,
            walk: 'all',
            theme: 'all',
            img: null,
            story: null,
            col: null,
            item: null,
            q: null,
          },
          'push'
        );
        return;
      }

      if (hit.comparePairId) {
        commitUrlState(
          {
            tab: 'gallery',
            compare: hit.comparePairId,
            cmode: 'wipe',
            cb: 0,
            ca: 0,
            img: null,
            story: null,
            item: null,
            q: null,
            col: null,
          },
          'push'
        );
        return;
      }

      if (hit.tourId) {
        const nextMap = buildCleanTourLaunchMapParams(
          urlStateRef.current.map,
          hit.tourId,
          hit.tourStep ?? 1
        );
        commitUrlState(
          {
            tab: 'map',
            img: null,
            story: null,
            col: null,
            item: null,
            q: null,
            map: nextMap,
          },
          'push'
        );
        return;
      }

      if (hit.historicLayerId) {
        commitUrlState(
          {
            tab: 'map',
            img: null,
            story: null,
            col: null,
            item: null,
            q: null,
            map: buildResetMapParams({
              historic: hit.historicLayerId,
              opacity: Math.max(urlStateRef.current.map.opacity ?? 70, 70),
            }),
          },
          'push'
        );
        return;
      }

      if (hit.wmsLayerId) {
        const currentWms = urlStateRef.current.map.wms ?? [];
        const nextWms = currentWms.includes(hit.wmsLayerId)
          ? currentWms
          : [...currentWms, hit.wmsLayerId];
        commitUrlState(
          {
            tab: 'map',
            img: null,
            story: null,
            col: null,
            item: null,
            q: null,
            map: buildResetMapParams({ wms: nextWms }),
          },
          'push'
        );
        return;
      }

      if (hit.aerialViewId) {
        setFocusRequestNonce((n) => n + 1);
        commitUrlState(
          {
            tab: 'map',
            img: null,
            story: null,
            col: null,
            item: hit.id,
            q: null,
            map: buildResetMapParams({ showAerialViews: true }),
          },
          'push'
        );
        return;
      }

      if (hit.localPlateLayerId) {
        commitUrlState(
          {
            tab: 'map',
            img: null,
            story: null,
            col: null,
            item: null,
            q: null,
            map: buildResetMapParams({
              tileMode: 'local',
              historic: hit.localPlateLayerId,
              opacity: Math.max(urlStateRef.current.map.opacity ?? 80, 80),
            }),
          },
          'push'
        );
        return;
      }

      const bayFromHit =
        hit.tab === 'terrace' && hit.id.startsWith('terrace-bay-')
          ? hit.id.slice('terrace-bay-'.length)
          : null;

      const targetItemId = hit.focusTargetId ?? hit.id;
      const isBoreholeHit = targetItemId.startsWith('bgs-borehole-');
      const isStatutoryHeritageHit = targetItemId.startsWith('statutory-heritage-');
      setFocusRequestNonce((n) => n + 1);
      commitUrlState(
        {
          tab: hit.tab,
          img: null,
          story: null,
          col: null,
          item: targetItemId,
          q: null,
          ...(bayFromHit ? { bay: bayFromHit } : {}),
          ...(hit.tab === 'map'
            ? {
                map: buildResetMapParams({
                  ...(isBoreholeHit ? { showBoreholes: true } : {}),
                  ...(isStatutoryHeritageHit ? { showStatutoryHeritage: true } : {}),
                }),
              }
            : {}),
        },
        'push'
      );
    },
    [commitUrlState, buildCleanTourLaunchMapParams, buildResetMapParams, resetOverlays]
  );

  const handleViewAllInSection = useCallback(
    (tab: TabId, query: string, providerId?: string) => {
      const trimmed = query.trim() || null;
      const checklistQueue: HashChecklistQueue =
        providerId === 'excluded-homonyms'
          ? 'homonyms'
          : providerId === 'secondary-leads'
            ? 'secondary'
            : providerId === 'unverified-leads'
              ? 'leads-and-followups'
              : 'all';
      setHasNavigatedTab(true);
      setFocusRequestNonce((n) => n + 1);
      setAutoStartMapTour(false);
      resetOverlays();
      commitUrlState(
        {
          tab,
          img: null,
          story: null,
          item: null,
          q: trimmed,
          col: null,
          compare: null,
          cmode: 'wipe',
          cb: 0,
          ca: 0,
          gview: 'grid',
          cat: 'All',
          lic: 'All',
          geo: false,
          decade: null,
          source: null,
          gallerySaved: false,
          sourceTier: 'all',
          sourceRepo: null,
          sourceSaved: false,
          sourcePage: 1,
          checklistStatus: 'all',
          checklistQueue,
          checklistParish: null,
          checklistRepo: null,
          checklistLocality: null,
          checklistCategory: null,
          residentEra: 'all',
          priceSort: 'house',
          priceDir: 'asc',
          era: 'All',
          trail: null,
          walk: 'all',
          theme: 'all',
          map: buildResetMapParams({ pinFilter: 'All' }),
        },
        'push'
      );
    },
    [commitUrlState, buildResetMapParams, resetOverlays]
  );

  const handleClearFocus = useCallback(() => {
    commitUrlState(
      {
        img: lightboxFileRef.current,
        item: null,
      },
      'push'
    );
  }, [commitUrlState]);

  const handleReturnToSearch = useCallback(() => {
    setMobileSearchOpen(true);
    setSearchFocusTrigger((n) => n + 1);
    const focusSearch = () => {
      const el = document.getElementById('global-archive-search') as HTMLInputElement | null;
      if (el) {
        el.focus();
        el.select?.();
      }
    };
    focusSearch();
  }, []);

  const handleSkipToMain = useCallback((event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const target = mainRef.current;
    if (!target) return;
    target.scrollIntoView?.({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
    target.focus({ preventScroll: true });
  }, []);

  const handleBackToTop = useCallback((event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior });
    }
    topRef.current?.focus({ preventScroll: true });
  }, []);

  const handleCloseCollectionDrawer = useCallback(() => {
    setCollectionDrawerOpen(false);
    if (urlStateRef.current.col) {
      commitUrlState({ col: null }, 'replace');
    }
  }, [commitUrlState]);

  const handleInvalidSharedCol = useCallback(() => {
    setCollectionDrawerOpen(false);
    if (urlStateRef.current.col) {
      commitUrlState({ col: null }, 'replace');
    }
    setRouteNotice({
      message:
        'That shared collection link could not be loaded or contained no recognised archive items.',
    });
  }, [commitUrlState]);

  const handleDismissSharedCollectionPreview = useCallback(() => {
    commitUrlState({ col: null }, 'replace');
  }, [commitUrlState]);

  const handleJumpToSavedSource = useCallback(
    (sourceId: string) => {
      resetOverlays();
      setHasNavigatedTab(true);
      setFocusRequestNonce((n) => n + 1);
      commitUrlState(
        {
          tab: 'sources',
          item: getSourceRecordId(sourceId),
          img: null,
          story: null,
          q: null,
          col: null,
        },
        'push'
      );
    },
    [commitUrlState, resetOverlays]
  );

  const handleJumpToTimelineEvent = useCallback(
    (eventId: string) => {
      const normalizedEventId = eventId.startsWith('timeline-')
        ? eventId
        : getTimelineRecordId(eventId);
      resetOverlays();
      setHasNavigatedTab(true);
      setFocusRequestNonce((n) => n + 1);
      commitUrlState(
        {
          tab: 'timeline',
          era: 'All',
          item: normalizedEventId,
          q: null,
          img: null,
          story: null,
          col: null,
        },
        'push'
      );
    },
    [commitUrlState, resetOverlays]
  );

  const handleJumpToTimelineEra = useCallback(
    (era: TimelineEvent['era']) => {
      resetOverlays();
      setHasNavigatedTab(true);
      setFocusRequestNonce((n) => n + 1);
      commitUrlState(
        {
          tab: 'timeline',
          era,
          item: null,
          q: null,
          img: null,
          story: null,
          col: null,
        },
        'push'
      );
    },
    [commitUrlState, resetOverlays]
  );

  const handleJumpToGalleryQuery = useCallback(
    (query: string) => {
      resetOverlays();
      setHasNavigatedTab(true);
      commitUrlState(
        {
          ...DEFAULT_GALLERY_FILTER_RESET,
          tab: 'gallery',
          q: query.trim() || null,
          compare: null,
          cmode: 'wipe',
          cb: 0,
          ca: 0,
          cpos: undefined,
          img: null,
          story: null,
          item: null,
          col: null,
        },
        'push'
      );
    },
    [commitUrlState, resetOverlays]
  );

  const handleJumpToCompare = useCallback(
    (pairId: string, indices?: { beforeIndex?: number; afterIndex?: number }) => {
      resetOverlays();
      setHasNavigatedTab(true);
      if (pairId.startsWith('custom:')) {
        const parts = pairId.slice('custom:'.length).split('|');
        const beforeFile = parts[0]?.trim();
        const afterFile = parts[1]?.trim();
        if (parts.length === 2 && beforeFile && afterFile) {
          commitUrlState(
            {
              tab: 'gallery',
              compare: 'custom',
              cmode: 'wipe',
              cb: beforeFile,
              ca: afterFile,
              cpos: undefined,
              img: null,
              story: null,
              item: null,
              q: null,
              col: null,
            },
            'push'
          );
          return;
        }
      }
      commitUrlState(
        {
          tab: 'gallery',
          compare: pairId,
          cmode: 'wipe',
          cb: Math.max(0, Math.floor(indices?.beforeIndex ?? 0)),
          ca: Math.max(0, Math.floor(indices?.afterIndex ?? 0)),
          cpos: undefined,
          img: null,
          story: null,
          item: null,
          q: null,
          col: null,
        },
        'push'
      );
    },
    [commitUrlState, resetOverlays]
  );

  const handleExploreTrailChange = useCallback(
    (trail: WalkingAdventureId | null) => {
      commitWithLightbox({ trail }, 'push');
    },
    [commitWithLightbox]
  );

  const handleExploreWalkChange = useCallback(
    (walk: HashWalkProximity) => {
      commitWithLightbox({ walk }, 'push');
    },
    [commitWithLightbox]
  );

  const handleExploreThemeChange = useCallback(
    (theme: HashStoryTheme) => {
      commitWithLightbox({ theme }, 'push');
    },
    [commitWithLightbox]
  );

  const handleMapStateChange = useCallback(
    (nextMap: MapUrlParams, replace = true) => {
      commitUrlState(
        {
          map: nextMap,
          img: lightboxFileRef.current,
          story: storyReaderIdRef.current,
        },
        urlStateRef.current.tab === 'map' ? (replace ? 'replace' : 'push') : 'none'
      );
    },
    [commitUrlState]
  );

  const handleInspectHouseFromPrices = useCallback(
    (houseLabel: string) => {
      setHasNavigatedTab(true);
      commitUrlState(
        {
          tab: 'terrace',
          bay: houseLabel,
          img: null,
          item: null,
          q: null,
        },
        'push'
      );
    },
    [commitUrlState]
  );

  const openLightbox = useCallback(
    (item: GalleryItem, items?: GalleryItem[]) => {
      deepLinkRequestRef.current += 1;
      lightboxFileRef.current = item.file;
      setRouteNotice(null);
      setLightboxState({ item, items });
      commitUrlState(
        {
          img: item.file,
          story: storyReaderIdRef.current,
        },
        'push',
        { __archiveModalLayer: 'lightbox' }
      );
    },
    [commitUrlState]
  );

  const handleJumpToSavedPlate = useCallback(
    (item: GalleryItem, items?: GalleryItem[]) => {
      resetOverlays({ keepLightbox: true });
      deepLinkRequestRef.current += 1;
      lightboxFileRef.current = item.file;
      setRouteNotice(null);
      setLightboxState({ item, items });
      commitUrlState(
        {
          img: item.file,
          story: null,
          col: null,
        },
        'push',
        { __archiveModalLayer: 'lightbox' }
      );
    },
    [commitUrlState, resetOverlays]
  );

  const handleNavigateFromSources = useCallback(
    (target: {
      tab: TabId;
      item?: string | null;
      storyId?: string | null;
      img?: string | null;
      comparePairId?: string | null;
      tourId?: string | null;
      tourStep?: number | null;
      q?: string | null;
    }) => {
      setHasNavigatedTab(true);
      setAutoStartMapTour(false);
      if (target.tourId) {
        resetOverlays();
        const nextMap = buildCleanTourLaunchMapParams(
          urlStateRef.current.map,
          target.tourId,
          target.tourStep ?? 1
        );
        commitUrlState(
          {
            tab: 'map',
            img: null,
            story: null,
            item: null,
            q: null,
            col: null,
            map: nextMap,
          },
          'push'
        );
        return;
      }
      if (target.storyId) {
        const requestedStoryId = target.storyId;
        const includePrivate = isHouseTab(urlStateRef.current.tab);
        if (!includePrivate && isPrivateStoryId(requestedStoryId)) {
          setRouteNotice({
            message: `That story could not be found in the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
            actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
            actionTab: 'explore',
          });
          return;
        }
        void resolveStoryIdsForHashAsync(requestedStoryId, includePrivate)
          .then((resolved) => {
            if (!resolved?.storyId) {
              setRouteNotice({
                message: `That story could not be found in the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
                actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
                actionTab: 'explore',
              });
              return;
            }
            resetOverlays({ keepStory: true });
            storyReaderIdRef.current = resolved.storyId;
            setRouteNotice(null);
            setStoryReaderState(resolved);
            commitUrlState(
              {
                tab: 'explore',
                story: resolved.storyId,
                img: null,
                item: null,
                q: null,
                col: null,
              },
              'push',
              { __archiveModalLayer: 'story' }
            );
          })
          .catch(() => {
            setRouteNotice({
              message: `That story could not be loaded from the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
              actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
              actionTab: 'explore',
            });
          });
        return;
      }
      if (target.img) {
        const imgFile = target.img;
        import('./data/galleryData')
          .then(({ GALLERY_BY_FILE, GALLERY_ITEMS }) => {
            const found = GALLERY_BY_FILE.get(imgFile);
            if (found) {
              resetOverlays({ keepLightbox: true });
              openLightbox(found, GALLERY_ITEMS);
            } else {
              setRouteNotice({
                message: 'That photograph could not be found in the archive.',
                actionLabel: 'Browse Pictures',
                actionTab: 'gallery',
              });
            }
          })
          .catch(() => {
            setRouteNotice({
              message: 'That photograph could not be loaded from the archive.',
              actionLabel: 'Browse Pictures',
              actionTab: 'gallery',
            });
          });
        return;
      }
      if (target.comparePairId) {
        resetOverlays();
        commitUrlState(
          {
            tab: 'gallery',
            compare: target.comparePairId,
            cmode: 'wipe',
            cb: 0,
            ca: 0,
            img: null,
            story: null,
            item: null,
            q: null,
            col: null,
          },
          'push'
        );
        return;
      }
      resetOverlays();
      setFocusRequestNonce((n) => n + 1);
      commitUrlState(
        {
          tab: target.tab,
          item: target.item ?? null,
          img: null,
          story: null,
          q: target.q ?? null,
          col: null,
          ...(target.tab === 'map' ? { map: buildResetMapParams() } : {}),
        },
        'push'
      );
    },
    [
      commitUrlState,
      openLightbox,
      buildCleanTourLaunchMapParams,
      buildResetMapParams,
      resetOverlays,
    ]
  );

  const openSearchGalleryItem = useCallback(
    (item: GalleryItem) => {
      setMobileSearchOpen(false);
      openLightbox(item);
      import('./data/galleryData')
        .then(({ GALLERY_ITEMS }) => {
          setLightboxState((prev) =>
            prev && prev.item.file === item.file ? { ...prev, items: GALLERY_ITEMS } : prev
          );
        })
        .catch(() => {
          // keep single-item lightbox open
        });
    },
    [openLightbox]
  );

  const navigateLightbox = useCallback(
    (item: GalleryItem) => {
      lightboxFileRef.current = item.file;
      setLightboxState((prev) => (prev ? { ...prev, item } : { item }));
      commitUrlState(
        {
          img: item.file,
          story: storyReaderIdRef.current,
        },
        'replace'
      );
    },
    [commitUrlState]
  );

  const closeLightbox = useCallback(() => {
    deepLinkRequestRef.current += 1;
    lightboxFileRef.current = null;
    setLightboxState(null);
    if (getCurrentModalHistoryLayer() === 'lightbox') {
      const next: CanonicalUrlState = {
        ...urlStateRef.current,
        img: null,
        story: storyReaderIdRef.current,
      };
      urlStateRef.current = next;
      dispatchUrlState({ type: 'SET', state: next });
      window.history.back();
      return;
    }
    commitUrlState(
      {
        img: null,
        story: storyReaderIdRef.current,
      },
      'replace',
      null
    );
  }, [commitUrlState]);

  const handleLightboxViewOnMap = useCallback(
    (landmarkId: string) => {
      deepLinkRequestRef.current += 1;
      lightboxFileRef.current = null;
      setLightboxState(null);
      handleJumpToMapLandmark(landmarkId);
    },
    [handleJumpToMapLandmark]
  );

  const handleLightboxCompare = useCallback(
    (pairId: string, indices?: { beforeIndex?: number; afterIndex?: number }) => {
      deepLinkRequestRef.current += 1;
      lightboxFileRef.current = null;
      setLightboxState(null);
      handleJumpToCompare(pairId, indices);
    },
    [handleJumpToCompare]
  );

  const handleLightboxCustomCompare = useCallback(
    (beforeFile: string) => {
      const afterFile = resolveDistinctCustomFallback(
        beforeFile,
        DEFAULT_CUSTOM_AFTER_FILE,
        DEFAULT_CUSTOM_BEFORE_FILE
      );
      handleJumpToCompare(`custom:${beforeFile}|${afterFile}`);
    },
    [handleJumpToCompare]
  );

  const openStoryReader = useCallback(
    (storyOrId: string | { id: string }, listOrIds: readonly (string | { id: string })[]) => {
      const storyId = typeof storyOrId === 'string' ? storyOrId : storyOrId.id;
      const storyIds = listOrIds.map((entry) => (typeof entry === 'string' ? entry : entry.id));
      storyReaderIdRef.current = storyId;
      setRouteNotice(null);
      setStoryReaderState({
        storyId,
        storyIds: storyIds.length > 0 ? storyIds : [storyId],
      });
      commitUrlState(
        {
          img: lightboxFileRef.current,
          story: storyId,
        },
        'push',
        { __archiveModalLayer: 'story' }
      );
    },
    [commitUrlState]
  );

  const navigateStoryReaderId = useCallback(
    (storyId: string) => {
      storyReaderIdRef.current = storyId;
      setStoryReaderState((prev) =>
        prev ? { ...prev, storyId } : { storyId, storyIds: [storyId] }
      );
      commitUrlState(
        {
          img: lightboxFileRef.current,
          story: storyId,
        },
        'replace'
      );
    },
    [commitUrlState]
  );

  const [limeKilnDossierRequestNonce, setLimeKilnDossierRequestNonce] = useState(0);

  const handleOpenLimeKilnDossier = useCallback(() => {
    storyDeepLinkRequestRef.current += 1;
    storyReaderIdRef.current = null;
    setStoryReaderState(null);
    setLimeKilnDossierRequestNonce((prev) => prev + 1);
    commitUrlState(
      {
        tab: 'explore',
        img: null,
        story: null,
        item: null,
        col: null,
      },
      'push',
      null
    );
  }, [commitUrlState]);

  const closeStoryReader = useCallback(() => {
    storyDeepLinkRequestRef.current += 1;
    storyReaderIdRef.current = null;
    setStoryReaderState(null);
    if (getCurrentModalHistoryLayer() === 'story') {
      const next: CanonicalUrlState = {
        ...urlStateRef.current,
        img: lightboxFileRef.current,
        story: null,
      };
      urlStateRef.current = next;
      dispatchUrlState({ type: 'SET', state: next });
      window.history.back();
      return;
    }
    commitUrlState(
      {
        img: lightboxFileRef.current,
        story: null,
      },
      'replace',
      null
    );
  }, [commitUrlState]);

  const handleJumpToSavedStory = useCallback(
    (storyId: string) => {
      const includePrivate = isHouseTab(urlStateRef.current.tab);
      if (!includePrivate && isPrivateStoryId(storyId)) {
        setRouteNotice({
          message: `That story could not be found in the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
          actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
          actionTab: 'explore',
        });
        return;
      }
      resetOverlays({ keepStory: true });
      void resolveStoryIdsForHashAsync(storyId, includePrivate)
        .then((resolved) => {
          if (!resolved?.storyId) {
            setRouteNotice({
              message: `That story could not be found in the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
              actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
              actionTab: 'explore',
            });
            return;
          }
          storyReaderIdRef.current = storyId;
          setRouteNotice(null);
          setStoryReaderState({
            storyId,
            storyIds: resolved && resolved.storyIds.length > 0 ? resolved.storyIds : [storyId],
          });
          commitUrlState(
            {
              img: null,
              story: storyId,
              col: null,
            },
            'push',
            { __archiveModalLayer: 'story' }
          );
        })
        .catch(() => {
          setRouteNotice({
            message: `That story could not be loaded from the archive. Showing ${PRIMARY_NAV_LABELS.explore} instead.`,
            actionLabel: `Browse ${PRIMARY_NAV_LABELS.explore}`,
            actionTab: 'explore',
          });
        });
    },
    [commitUrlState, resetOverlays]
  );

  const isOnline = useOnlineStatus();
  const offlineTrailStatus = useOfflineTrailStatus();
  const { savedTrailCount } = offlineTrailStatus;
  const [mapTileMode, setMapTileMode] = useState<'live' | 'local'>(() =>
    isOnline ? 'live' : 'local'
  );
  const [forceLocalPlatesNonce, setForceLocalPlatesNonce] = useState(0);

  const handleUseLocalMapPlates = useCallback(() => {
    setMapTileMode('local');
    setForceLocalPlatesNonce((prev) => prev + 1);
  }, []);

  const offlineBannerMessage =
    savedTrailCount > 0
      ? activeTab === 'map'
        ? `You are offline. ${savedTrailCount} saved ${savedTrailCount === 1 ? 'trail' : 'trails'} and local archival OS plates remain ready.`
        : `You are offline. ${savedTrailCount} saved ${savedTrailCount === 1 ? 'trail is' : 'trails are'} ready without mobile signal.`
      : activeTab === 'map'
        ? 'You are offline. No trails are saved for offline use yet; previously viewed pages and local archival OS plates remain available.'
        : 'You are offline. No trails are saved for offline use yet; previously viewed pages and cached assets remain available.';
  const showUseLocalPlatesAction = activeTab === 'map' && mapTileMode === 'live';

  return (
    <AudioTourShellProvider>
      <SourceNavigationContext value={showingHouse ? handleJumpToSavedSource : null}>
        <PrintModeContext value={isPrinting}>
          <div
            id="top"
            ref={topRef}
            tabIndex={-1}
            className="min-h-screen bg-paper-bg text-ink-primary flex flex-col overflow-x-clip focus:outline-hidden"
          >
            {/* Skip to Main Content Link */}
            {/* biome-ignore lint/a11y/useValidAnchor: in-page landmark link prevents hash overwrite while preserving semantic anchor navigation */}
            <a
              href="#main-content"
              onClick={handleSkipToMain}
              className="print-hidden sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-blue-brick focus:text-white focus:text-sm focus:font-semibold focus:shadow-floating"
            >
              Skip to main content
            </a>

            {/* Sleek Editorial Masthead */}
            <header className="relative z-40 border-b border-border-hairline bg-scrim-espresso/95 backdrop-blur-sm">
              <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wide sm:tracking-wider text-potteries-brick">
                      Local History Stories · Stoke-on-Trent
                    </p>
                    <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-ink-primary leading-tight">
                      Bucknall &amp; the Caldon Canal
                    </h1>
                  </div>

                  {/* Private Archive Tools (only shown inside unlisted #private/962 route) */}
                  {showingHouse && (
                    <>
                      <div className="flex items-center gap-1.5 shrink-0 md:order-3">
                        <SavedCollectionTrigger
                          collectionDrawerOpen={collectionDrawerOpen}
                          sharedColParam={sharedColParam}
                          onOpen={() => setCollectionDrawerOpen(true)}
                        />

                        <button
                          ref={mobileSearchToggleRef}
                          type="button"
                          onClick={() => {
                            setMobileSearchOpen((prev) => {
                              const next = !prev;
                              if (next) {
                                setSearchFocusTrigger((n) => n + 1);
                              }
                              return next;
                            });
                          }}
                          aria-expanded={mobileSearchOpen}
                          aria-controls="mobile-archive-search-panel"
                          aria-label={
                            mobileSearchOpen ? 'Hide archive search' : 'Open archive search'
                          }
                          className="md:hidden print-hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted transition-colors cursor-pointer"
                        >
                          {mobileSearchOpen ? (
                            <X className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Search className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      <div
                        id="mobile-archive-search-panel"
                        className={
                          mobileSearchOpen
                            ? `${DISCLOSURE_REVEAL_CLASS} print-hidden w-full pt-1 md:pt-0 md:w-auto md:order-2`
                            : 'print-hidden hidden md:block md:order-2'
                        }
                      >
                        <TabErrorBoundary variant="compact" resetKey="archive-search">
                          <ArchiveSearch
                            onSelectHit={handleSelectSearchHit}
                            onViewAllInSection={handleViewAllInSection}
                            onSelectGalleryItem={openSearchGalleryItem}
                            isMobileOpen={mobileSearchOpen}
                            focusTrigger={searchFocusTrigger}
                            onRequestCloseMobile={handleCloseMobileSearch}
                          />
                        </TabErrorBoundary>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </header>

            {/* Streamlined Sticky Top Navigation Bar (Desktop & Tablet >= md) */}
            <div
              ref={stickyNavRef}
              className="print-hidden hidden md:block sticky top-0 z-30 border-b border-border-hairline bg-scrim-espresso/95 backdrop-blur-md"
            >
              <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 relative">
                <nav
                  ref={navRef}
                  aria-label="Archive sections"
                  className="no-scrollbar overflow-x-auto py-1.5"
                >
                  <AccessibleTabList
                    items={PRIMARY_TABS}
                    activeId={activePrimaryNav}
                    onSelect={handleSelectTab}
                    ariaLabel="Archive sections"
                    idPrefix="tab-"
                    panelIdPrefix="panel-"
                    tabRefs={primaryTabRefs}
                    className="flex items-center gap-2 w-max md:w-full"
                    getTabClassName={(active) =>
                      `inline-flex items-center gap-2 shrink-0 min-h-[44px] px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                          : 'bg-card-surface text-ink-secondary border border-control-border hover:bg-surface-muted hover:text-ink-primary'
                      }`
                    }
                    renderTabContent={(item) => {
                      const fullItem = PRIMARY_TABS.find((t) => t.id === item.id);
                      const Icon = fullItem?.icon ?? BookOpen;
                      return (
                        <>
                          <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>{item.label}</span>
                        </>
                      );
                    }}
                  />
                </nav>
              </div>
            </div>

            {/* Main Content Landmark */}
            <main
              id="main-content"
              ref={mainRef}
              tabIndex={-1}
              className="flex-1 w-full max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 md:pb-8 space-y-6 focus:outline-hidden"
            >
              {!isPrinting && !isOnline && (
                <OfflineStatusBanner
                  message={offlineBannerMessage}
                  actionLabel={showUseLocalPlatesAction ? 'Use Local Plates' : undefined}
                  onAction={showUseLocalPlatesAction ? handleUseLocalMapPlates : undefined}
                />
              )}
              {!isPrinting && printError && (
                <div
                  role="alert"
                  data-testid="print-error-banner"
                  className="print-hidden bg-card-surface border border-potteries-brick/45 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-primary"
                >
                  <p className="font-medium text-potteries-brick">{printError.message}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={printError.retry}
                      className="inline-flex items-center px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover cursor-pointer"
                    >
                      Retry print
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintError(null)}
                      className="inline-flex items-center px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold bg-surface-muted text-ink-primary border border-control-border hover:bg-paper-bg cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {!isPrinting && routeNotice && (
                <div
                  role="status"
                  aria-live="polite"
                  data-testid="route-notice-banner"
                  className="print-hidden bg-card-surface border border-border-hairline rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-primary"
                >
                  <p className="text-blue-brick">{routeNotice.message}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    {routeNotice.actionLabel && routeNotice.actionTab && (
                      <button
                        type="button"
                        onClick={() => {
                          const target = routeNotice.actionTab;
                          if (target) handleSelectTab(target);
                        }}
                        className="inline-flex items-center px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold bg-blue-brick text-scrim-espresso hover:bg-blue-brick-hover cursor-pointer"
                      >
                        {routeNotice.actionLabel}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setRouteNotice(null)}
                      className="inline-flex items-center px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold bg-surface-muted text-ink-primary border border-control-border hover:bg-paper-bg cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {isPrinting ? (
                <>
                  <div className="print-hidden mb-4 flex items-center justify-between gap-3 rounded-xl border border-border-hairline bg-card-surface px-4 py-2.5 text-sm text-ink-secondary">
                    <span>Print preview active.</span>
                    <button
                      type="button"
                      onClick={handleExitPrintView}
                      className="inline-flex items-center px-3 py-1.5 min-h-[44px] rounded-lg text-xs font-semibold bg-surface-muted text-ink-primary border border-control-border hover:bg-paper-bg cursor-pointer transition-colors"
                    >
                      Exit print view
                    </button>
                  </div>
                  {printCollection ? (
                    <TabErrorBoundary
                      resetKey="print-collection"
                      onRetry={() => handleRetryLazy(collectionPrintLazy)}
                    >
                      <Suspense
                        key={`print-collection-${lazyRetryTick}`}
                        fallback={<TabLoadingFallback />}
                      >
                        <CollectionPrintSheet
                          collection={printCollection.collection}
                          citationStyle={printCollection.citationStyle}
                        />
                      </Suspense>
                    </TabErrorBoundary>
                  ) : printMapSnapshot ? (
                    <TabErrorBoundary
                      resetKey="print-map"
                      onRetry={() => handleRetryLazy(historicMapPrintLazy)}
                    >
                      <Suspense
                        key={`print-map-${lazyRetryTick}`}
                        fallback={<TabLoadingFallback />}
                      >
                        <div className="print-section">
                          <HistoricMapPrintSummary {...printMapSnapshot} />
                        </div>
                      </Suspense>
                    </TabErrorBoundary>
                  ) : printTrailId ? (
                    <TabErrorBoundary
                      resetKey={`print-trail-${printTrailId}`}
                      onRetry={() => handleRetryLazy(trailPrintLazy)}
                    >
                      <Suspense
                        key={`print-trail-${printTrailId}-${lazyRetryTick}`}
                        fallback={<TabLoadingFallback />}
                      >
                        <TrailPrintSheet adventureId={printTrailId} />
                      </Suspense>
                    </TabErrorBoundary>
                  ) : (
                    <TabErrorBoundary
                      resetKey="print-dossier"
                      onRetry={() => handleRetryLazy(printDossierViewLazy)}
                    >
                      <Suspense
                        key={`print-dossier-${lazyRetryTick}`}
                        fallback={<TabLoadingFallback />}
                      >
                        <PrintDossierView
                          lazyRetryTick={lazyRetryTick}
                          fallback={<TabLoadingFallback />}
                          onSelectImage={openLightbox}
                          onRetryLazy={handleRetryLazy}
                        />
                      </Suspense>
                    </TabErrorBoundary>
                  )}
                </>
              ) : (
                <div
                  role="tabpanel"
                  id={`panel-${activePrimaryNav}`}
                  aria-labelledby={
                    isDesktopViewport && hasPrimaryTabControl
                      ? `tab-${activePrimaryNav}`
                      : undefined
                  }
                  aria-label={
                    isDesktopViewport && hasPrimaryTabControl
                      ? undefined
                      : showingHouse
                        ? PRIMARY_NAV_LABELS.house
                        : activePrimaryTabObj.label
                  }
                  className="space-y-5"
                >
                  {activeTab === 'explore' && (
                    <div key="explore" className={hasNavigatedTab ? 'view-reveal' : undefined}>
                      <TabErrorBoundary
                        resetKey="explore"
                        title={`Unable to load ${PRIMARY_NAV_LABELS.explore} section`}
                        retryLabel="Retry section"
                      >
                        <ExploreTab
                          onSelectTab={handleSelectTab}
                          onStartGuidedWalk={handleStartGuidedWalk}
                          onJumpToMapLandmark={handleJumpToMapLandmark}
                          onJumpToCompare={handleJumpToCompare}
                          onJumpToGalleryQuery={handleJumpToGalleryQuery}
                          onWalkTrailOnMap={handleWalkTrailOnMap}
                          onPrintTrail={handlePrintTrail}
                          isPreparingPrint={isPreparingPrint}
                          onOpenStory={openStoryReader}
                          initialQuery={sectionQuery}
                          onQueryChange={handleSectionQueryChange}
                          focusedItemId={activeTab === 'explore' ? focusedItemId : null}
                          focusRequestNonce={focusRequestNonce}
                          onClearFocus={handleClearFocus}
                          selectedAdventureId={exploreTrail}
                          onSelectAdventure={handleExploreTrailChange}
                          proximityFilter={exploreWalk}
                          onProximityFilterChange={handleExploreWalkChange}
                          themeFilter={exploreTheme}
                          onThemeFilterChange={handleExploreThemeChange}
                          offlineTrailStatus={offlineTrailStatus}
                          openLimeKilnDossierNonce={limeKilnDossierRequestNonce}
                        />
                      </TabErrorBoundary>
                    </div>
                  )}

                  {activeTab !== 'explore' && activeTab !== 'map' && (
                    <>
                      <div
                        data-testid="private-archive-banner"
                        className="print-hidden rounded-2xl bg-paper-bg border border-border-hairline px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <p className="text-xs font-semibold uppercase tracking-wider text-potteries-brick">
                            Unlisted Private House Archive
                          </p>
                          <p className="text-sm text-ink-primary font-medium">
                            962 Leek Road &amp; Trent Terrace research dossier (not linked from
                            public Stories navigation).
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSelectTab('explore')}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-full bg-card-surface text-ink-primary border border-control-border hover:bg-paper-bg text-xs font-semibold cursor-pointer transition-colors shrink-0"
                        >
                          <span>Return to Stories</span>
                        </button>
                      </div>
                      <TabErrorBoundary
                        resetKey={`secondary-tabs-${activeTab}`}
                        onRetry={() => handleRetryLazy(secondaryTabPanelsLazy)}
                      >
                        <Suspense
                          key={`secondary-tabs-${lazyRetryTick}`}
                          fallback={<TabLoadingFallback />}
                        >
                          <SecondaryTabPanels
                            urlState={urlState}
                            urlStateRef={urlStateRef}
                            lightboxFileRef={lightboxFileRef}
                            commitUrlState={commitUrlState}
                            showingHouse={showingHouse}
                            activeHouseSubTab={activeHouseSubTab}
                            hasNavigatedTab={hasNavigatedTab}
                            lazyRetryTick={lazyRetryTick}
                            fallback={<TabLoadingFallback />}
                            onRetryLazy={handleRetryLazy}
                            houseSubTabRefs={houseSubTabRefs}
                            isPreparingPrint={isPreparingPrint}
                            onPrintDossier={handlePrintDossier}
                            onSelectTab={handleSelectTab}
                            openLightbox={openLightbox}
                            focusRequestNonce={focusRequestNonce}
                            onSectionQueryChange={handleSectionQueryChange}
                            onClearFocus={handleClearFocus}
                            onReturnToSearch={handleReturnToSearch}
                            onSelectTerraceBay={handleSelectTerraceBay}
                            onNavigateFromTerrace={handleNavigateFromTerrace}
                            onInspectHouseFromPrices={handleInspectHouseFromPrices}
                            onNavigateFromSources={handleNavigateFromSources}
                            onJumpToMapLandmark={handleJumpToMapLandmark}
                            onJumpToCompare={handleJumpToCompare}
                            onJumpToTimelineEvent={handleJumpToTimelineEvent}
                            onOpenStory={openStoryReader}
                          />
                        </Suspense>
                      </TabErrorBoundary>
                    </>
                  )}

                  {hasVisitedMap && (
                    <div
                      className={
                        activeTab === 'map'
                          ? hasNavigatedTab
                            ? 'view-reveal'
                            : undefined
                          : 'hidden'
                      }
                      aria-hidden={activeTab !== 'map' || undefined}
                    >
                      <TabErrorBoundary
                        resetKey="map"
                        onRetry={() => handleRetryLazy(historicMapLazy)}
                      >
                        <Suspense key={`map-${lazyRetryTick}`} fallback={<TabLoadingFallback />}>
                          <HistoricMapTab
                            isActive={activeTab === 'map'}
                            onSelectImage={openLightbox}
                            onJumpToGallery={showingHouse ? handleJumpToGallery : undefined}
                            onJumpToCompare={showingHouse ? handleJumpToCompare : undefined}
                            onJumpToTimelineEvent={
                              showingHouse ? handleJumpToTimelineEvent : undefined
                            }
                            onOpenStory={openStoryReader}
                            onPrintTrail={handlePrintTrail}
                            onPrintMap={handlePrintMap}
                            isPreparingPrint={isPreparingPrint}
                            focusedItemId={activeTab === 'map' ? focusedItemId : null}
                            focusedStoryId={activeTab === 'map' ? mapFocusStoryId : null}
                            focusRequestNonce={activeTab === 'map' ? focusRequestNonce : 0}
                            initialQuery={activeTab === 'map' ? sectionQuery : undefined}
                            onQueryChange={handleSectionQueryChange}
                            onClearFocus={handleClearFocus}
                            onReturnToSearch={handleReturnToSearch}
                            autoStartTour={autoStartMapTour}
                            activeTrailId={activeMapTrailId}
                            onSelectTrail={handleSelectMapTrail}
                            initialMapParams={mapParams}
                            onMapStateChange={handleMapStateChange}
                            onSelectLandmarkId={handleSelectMapLandmarkId}
                            onTileModeChange={setMapTileMode}
                            forceLocalPlatesNonce={forceLocalPlatesNonce}
                            plottedPackLandmarkIds={plottedPack?.landmarkIds ?? null}
                            plottedPackTitle={plottedPack?.title ?? null}
                            onClearPlottedPack={() => setPlottedPack(null)}
                            includePrivate962={privateMapSession}
                          />
                        </Suspense>
                      </TabErrorBoundary>
                    </div>
                  )}
                </div>
              )}
            </main>

            {/* Editorial Footer Landmark */}
            <footer className="border-t border-border-hairline bg-scrim-espresso mt-4 pb-[calc(5rem+var(--audio-miniplayer-clearance,0px))] md:pb-[var(--audio-miniplayer-clearance,0px)]">
              <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-ink-secondary">
                <p>
                  Verified local history from Stoke-on-Trent City Archives, Staffordshire Past
                  Track, The National Archives, NLS Historic Maps &amp; Geograph UK.
                </p>
                {/* biome-ignore lint/a11y/useValidAnchor: in-page landmark link prevents hash overwrite while preserving semantic anchor navigation */}
                <a
                  href="#top"
                  onClick={handleBackToTop}
                  className="print-hidden inline-flex items-center min-h-[44px] sm:min-h-[24px] py-2 sm:py-0.5 font-semibold text-potteries-brick hover:text-potteries-brick-hover underline shrink-0"
                >
                  Back to top ↑
                </a>
              </div>
            </footer>

            {/* Thumb-Friendly Mobile Bottom Navigation Bar (< md) — 2 Public Tabs: Stories & Map */}
            <nav
              ref={mobileBottomNavRef}
              aria-label="Mobile navigation"
              className="print-hidden md:hidden fixed bottom-0 inset-x-0 z-30 bg-scrim-espresso/95 backdrop-blur-md border-t border-border-hairline shadow-bottom-nav pb-[env(safe-area-inset-bottom)]"
            >
              <div className="grid grid-cols-2 max-w-lg mx-auto">
                {PRIMARY_TABS.map(({ id, mobileLabel, fullTitle, icon: Icon }) => {
                  const active = activePrimaryNav === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      title={fullTitle}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => handleSelectTab(id)}
                      className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1 min-h-[58px] text-xs font-semibold transition-colors cursor-pointer relative ${
                        active
                          ? 'text-potteries-brick'
                          : 'text-ink-secondary hover:text-ink-primary'
                      }`}
                    >
                      {active && (
                        <span
                          aria-hidden="true"
                          className="absolute top-0 inset-x-3 h-0.5 rounded-full bg-potteries-brick"
                        />
                      )}
                      <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span className="truncate max-w-full">{mobileLabel}</span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Persistent Audio Tour Mini-Player (lazy-loaded only when playing/paused/errored outside StoryReaderModal) */}
            <TabErrorBoundary
              variant="compact"
              title="Could not load the audio tour player"
              description="The audio mini-player could not load right now. Check your connection and try again."
              resetKey={`audio-tour-mini-player-${lazyRetryTick}`}
              onRetry={() => handleRetryLazy(audioTourMiniPlayerLazy)}
            >
              <AudioTourMiniPlayerHost
                hidden={isPrinting || Boolean(storyReaderState)}
                lazyRetryTick={lazyRetryTick}
                onOpenStory={openStoryReader}
                onOpenGuidedStop={(tourId, _stopId, stepNumber) => {
                  setHasNavigatedTab(true);
                  setPrivateMapSession(true);
                  setAutoStartMapTour(false);
                  storyReaderIdRef.current = null;
                  setStoryReaderState(null);
                  lightboxFileRef.current = null;
                  setLightboxState(null);
                  commitUrlState(
                    {
                      tab: 'map',
                      img: null,
                      story: null,
                      item: null,
                      q: null,
                      col: null,
                      map: buildCleanTourLaunchMapParams(
                        urlStateRef.current.map,
                        tourId,
                        stepNumber
                      ),
                    },
                    'push'
                  );
                }}
              />
            </TabErrorBoundary>

            {(storyReaderState || collectionDrawerOpen || lightboxState) &&
              (() => {
                const closeActiveModal = () => {
                  if (lightboxState) {
                    closeLightbox();
                  } else if (storyReaderState) {
                    closeStoryReader();
                  } else if (collectionDrawerOpen) {
                    handleCloseCollectionDrawer();
                  }
                };
                const modalResetKey = lightboxState
                  ? `lightbox-${lightboxState.item.file}`
                  : storyReaderState
                    ? `story-${storyReaderState.storyId}`
                    : `collection-${sharedColParam ?? 'local'}`;
                return (
                  <TabErrorBoundary
                    variant="modal"
                    title="Could not open this archive viewer"
                    description="The requested viewer could not load right now. Check your connection and try again."
                    resetKey={`${modalResetKey}-${lazyRetryTick}`}
                    onRetry={() => handleRetryLazy(appModalsLazy)}
                    onClose={closeActiveModal}
                  >
                    <Suspense
                      key={lazyRetryTick}
                      fallback={<AppModalsLoadingFallback onClose={closeActiveModal} />}
                    >
                      <AppModals
                        lazyRetryTick={lazyRetryTick}
                        onRetryLazy={handleRetryLazy}
                        isPrivateArchiveView={showingHouse}
                        storyReaderState={storyReaderState}
                        onNavigateStoryReaderId={navigateStoryReaderId}
                        onCloseStoryReader={closeStoryReader}
                        onJumpToMapLandmark={handleJumpToMapLandmark}
                        openLightbox={openLightbox}
                        collectionDrawerOpen={collectionDrawerOpen}
                        onCloseCollectionDrawer={handleCloseCollectionDrawer}
                        sharedColParam={sharedColParam}
                        onDismissSharedCollectionPreview={handleDismissSharedCollectionPreview}
                        onInvalidSharedCol={handleInvalidSharedCol}
                        onJumpToSavedPlate={handleJumpToSavedPlate}
                        onJumpToCompare={handleJumpToCompare}
                        onJumpToGalleryQuery={handleJumpToGalleryQuery}
                        onJumpToTimelineEvent={handleJumpToTimelineEvent}
                        onJumpToTimelineEra={handleJumpToTimelineEra}
                        onOpenLimeKilnDossier={handleOpenLimeKilnDossier}
                        onJumpToSavedSource={handleJumpToSavedSource}
                        onJumpToSavedStory={handleJumpToSavedStory}
                        onPlotPackOnMap={handlePlotPackOnMap}
                        onPrintResearchBrief={handlePrintResearchBrief}
                        lightboxState={lightboxState}
                        onNavigateLightbox={navigateLightbox}
                        onCloseLightbox={closeLightbox}
                        onLightboxViewOnMap={handleLightboxViewOnMap}
                        onLightboxCompare={handleLightboxCompare}
                        onLightboxCustomCompare={handleLightboxCustomCompare}
                      />
                    </Suspense>
                  </TabErrorBoundary>
                );
              })()}
          </div>
        </PrintModeContext>
      </SourceNavigationContext>
    </AudioTourShellProvider>
  );
}
