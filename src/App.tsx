import {
  Bookmark,
  Clock,
  Compass,
  House,
  Image as ImageIcon,
  Map as MapIcon,
  Search,
  X,
} from 'lucide-react';
import { Suspense, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AccessibleTabList } from './components/AccessibleTabList';
import { ArchiveSearch } from './components/ArchiveSearch';
import { AudioTourMiniPlayer } from './components/AudioTourMiniPlayer';
import ExploreTab from './components/ExploreTab';
import { OfflineStatusBanner } from './components/OfflineStatusBanner';
import { PrintModeContext } from './components/PrintModeContext';
import { SourceNavigationContext } from './components/SourceNavigationContext';
import { TabErrorBoundary } from './components/TabErrorBoundary';
import { AudioTourProvider } from './contexts/AudioTourContext';
import { GALLERY_COUNT, SOURCES_COUNT } from './data/landingData';
import {
  getStorySummariesForAdventure,
  getStorySummaryById,
  LOCAL_STORY_SUMMARIES,
  type WalkingAdventureId,
} from './data/localStoriesIndex';
import type { GalleryCategory, GalleryItem } from './data/types';
import type { ArchiveSearchHit } from './utils/archiveSearch';
import {
  type ArchiveUrlState,
  buildHashState,
  getHouseSubTab,
  getPrimaryNavId,
  type HashChecklistQueue,
  type HashChecklistStatus,
  type HashDiagnostic,
  type HashEra,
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
  type HashWalkProximity,
  type HouseSubTabId,
  isDecadeCompatibleWithEra,
  isHashGalleryEra,
  isHashTimelineEra,
  isHouseTab,
  isLandmarkHash,
  type MapUrlParams,
  type PrimaryNavId,
  parseHashStateWithDiagnostics,
  type TabId,
} from './utils/hashState';
import { isEditableTarget, isGlobalSearchShortcut } from './utils/keyboardShortcuts';
import { loadAllSources } from './utils/lazySources';
import { prefersReducedMotion } from './utils/motion';
import { useOnlineStatus } from './utils/offlineTrails';
import { getSourceRecordId } from './utils/recordIds';
import { createRetryableLazy } from './utils/retryableLazy';
import { useSavedCollection } from './utils/savedCollection';

const loadHouseSubNav = () => import('./components/HouseSubNav');
const loadSavedCollectionDrawer = () => import('./components/SavedCollectionDrawer');
const loadPrintDossierView = () => import('./components/PrintDossierView');
const loadLightboxModal = () => import('./components/LightboxModal');
const loadStoryReaderModal = () => import('./components/StoryReaderModal');
const loadOverviewTab = () => import('./components/OverviewTab');
const loadTimelineTab = () => import('./components/TimelineTab');
const loadTerraceTab = () => import('./components/TerraceTab');
const loadResidentsTab = () => import('./components/ResidentsTab');
const loadPricesTab = () => import('./components/PricesTab');
const loadGalleryView = () => import('./components/GalleryView');
const loadHistoricMapTab = () => import('./components/HistoricMapTab');
const loadHistoricMapPrintSummary = () => import('./components/HistoricMapPrintSummary');
const loadTrailPrintSheet = () => import('./components/TrailPrintSheet');
const loadChecklistTab = () => import('./components/ChecklistTab');
const loadSourcesTab = () => import('./components/SourcesTab');

const PRINT_TAB_LOADERS = [
  loadPrintDossierView,
  loadOverviewTab,
  loadTimelineTab,
  loadTerraceTab,
  loadResidentsTab,
  loadPricesTab,
  loadGalleryView,
  loadHistoricMapPrintSummary,
  loadChecklistTab,
  loadSourcesTab,
] as const;

const houseSubNavLazy = createRetryableLazy(loadHouseSubNav);
const savedCollectionDrawerLazy = createRetryableLazy(loadSavedCollectionDrawer);
const printDossierViewLazy = createRetryableLazy(loadPrintDossierView);
const lightboxLazy = createRetryableLazy(loadLightboxModal);
const storyReaderLazy = createRetryableLazy(loadStoryReaderModal);
const overviewLazy = createRetryableLazy(loadOverviewTab);
const timelineLazy = createRetryableLazy(loadTimelineTab);
const terraceLazy = createRetryableLazy(loadTerraceTab);
const residentsLazy = createRetryableLazy(loadResidentsTab);
const pricesLazy = createRetryableLazy(loadPricesTab);
const galleryLazy = createRetryableLazy(loadGalleryView);
const historicMapLazy = createRetryableLazy(loadHistoricMapTab);
const historicMapPrintLazy = createRetryableLazy(loadHistoricMapPrintSummary);
const trailPrintLazy = createRetryableLazy(loadTrailPrintSheet);
const checklistLazy = createRetryableLazy(loadChecklistTab);
const sourcesLazy = createRetryableLazy(loadSourcesTab);

const PRIMARY_TABS: {
  id: PrimaryNavId;
  label: string;
  mobileLabel: string;
  fullTitle: string;
  icon: typeof Compass;
}[] = [
  {
    id: 'explore',
    label: 'Explore',
    mobileLabel: 'Explore',
    fullTitle: 'Explore Local History Within Walking Distance',
    icon: Compass,
  },
  {
    id: 'map',
    label: 'Map',
    mobileLabel: 'Map',
    fullTitle: 'Interactive Historic Map',
    icon: MapIcon,
  },
  {
    id: 'gallery',
    label: `Pictures (${GALLERY_COUNT})`,
    mobileLabel: 'Pictures',
    fullTitle: `Archive Pictures (${GALLERY_COUNT} Images)`,
    icon: ImageIcon,
  },
  {
    id: 'timeline',
    label: 'Timeline',
    mobileLabel: 'Timeline',
    fullTitle: 'Timeline (Deep Time–2026)',
    icon: Clock,
  },
  {
    id: 'house',
    label: 'Our House',
    mobileLabel: 'House',
    fullTitle: 'Our House — 962 Leek Road / Trent Terrace',
    icon: House,
  },
];

const TAB_TITLES: Record<TabId, string> = {
  explore: 'Explore Local History Within Walking Distance',
  map: 'Interactive Historic Map',
  gallery: `Archive Pictures (${GALLERY_COUNT} Images)`,
  timeline: 'Timeline (Deep Time–2026)',
  house: 'Our House — Overview',
  overview: 'Our House — Overview',
  terrace: 'Our House — Terrace & Architecture',
  residents: 'Our House — Residents',
  prices: 'Our House — Sold Prices (1995–2026)',
  checklist: 'Our House — Archive Checklist',
  sources: `Our House — Archival Sources (${SOURCES_COUNT})`,
};

const ALL_STORY_IDS: readonly string[] = LOCAL_STORY_SUMMARIES.map((story) => story.id);

function resolveStoryIdsForHash(storyId: string | null | undefined): {
  storyId: string;
  storyIds: readonly string[];
} | null {
  if (!storyId) return null;
  const summary = getStorySummaryById(storyId);
  if (!summary) return null;
  const trailStories = getStorySummariesForAdventure(summary.adventureId).map((s) => s.id);
  return {
    storyId: summary.id,
    storyIds: trailStories.length > 0 ? trailStories : ALL_STORY_IDS,
  };
}

function describeHashDiagnostics(diagnostics: HashDiagnostic[]): string {
  const first = diagnostics[0];
  if (!first) return '';
  switch (first.kind) {
    case 'invalid_tab':
      return `That section link (“${first.rawValue}”) was not recognised. Showing Explore instead.`;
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
  }
}

function ModalLoadingFallback({ label, onClose }: { label: string; onClose: () => void }) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="modal-loading-fallback"
      className="print-hidden fixed inset-0 z-50 flex items-center justify-center bg-ink-primary/60 backdrop-blur-xs p-4"
    >
      <div className="bg-white rounded-2xl border border-border-hairline shadow-modal px-5 py-4 flex items-center gap-4 max-w-sm w-full">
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

function TabLoadingFallback() {
  return (
    <div
      data-testid="tab-loading-fallback"
      role="status"
      aria-live="polite"
      className="print-hidden bg-white rounded-xl border border-border-hairline p-6 space-y-4 animate-pulse motion-reduce:animate-none"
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

interface CanonicalUrlState {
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
  compare: string | null;
  cmode: HashImageCompareMode;
  cb: number;
  ca: number;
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
    compare: parsed.compare ?? null,
    cmode: parsed.cmode ?? 'wipe',
    cb: parsed.cb ?? 0,
    ca: parsed.ca ?? 0,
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
    cat: galleryCategory,
    compare: galleryComparePairId,
    cmode: galleryCompareMode,
    cb: galleryCompareBeforeIdx,
    ca: galleryCompareAfterIdx,
    gview: galleryViewMode,
    col: sharedColParam,
    sort: gallerySort,
    lic: galleryLicence,
    geo: galleryGeoOnly,
    decade: galleryDecade,
    source: gallerySource,
    gallerySaved,
    sourceTier,
    sourceRepo,
    sourceSaved,
    sourcePage,
    checklistStatus,
    checklistQueue,
    checklistParish,
    checklistRepo,
    residentEra,
    priceSort,
    priceDir,
    era: rawEra,
    trail: exploreTrail,
    walk: exploreWalk,
    map: mapParams,
    bay: selectedBay,
    item: focusedItemId,
    q: sectionQuery,
  } = urlState;
  const { totalCount: savedCollectionCount } = useSavedCollection();
  const [collectionDrawerOpen, setCollectionDrawerOpen] = useState(() =>
    Boolean(initialUrlState.col)
  );
  useEffect(() => {
    if (sharedColParam) {
      setCollectionDrawerOpen(true);
    } else {
      setCollectionDrawerOpen(false);
    }
  }, [sharedColParam]);
  const timelineEra: HashTimelineEra = isHashTimelineEra(rawEra) ? rawEra : 'All';
  const galleryEra: HashGalleryEra = isHashGalleryEra(rawEra) ? rawEra : 'All';
  const activeMapTrailId: WalkingAdventureId | null = mapParams.trail ?? null;

  const [hasNavigatedTab, setHasNavigatedTab] = useState(false);
  const [hasVisitedMap, setHasVisitedMap] = useState(initialUrlState.tab === 'map');
  const [lastHouseSubTab, setLastHouseSubTab] = useState<HouseSubTabId>(() =>
    getHouseSubTab(initialUrlState.tab)
  );
  const lastHouseSubTabRef = useRef<HouseSubTabId>(lastHouseSubTab);
  lastHouseSubTabRef.current = lastHouseSubTab;
  const [focusRequestNonce, setFocusRequestNonce] = useState(0);
  const [autoStartMapTour, setAutoStartMapTour] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchFocusTrigger, setSearchFocusTrigger] = useState(0);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(true);
  const [lightboxState, setLightboxState] = useState<{
    item: GalleryItem;
    items?: GalleryItem[];
  } | null>(null);
  const lightboxFileRef = useRef<string | null>(null);
  lightboxFileRef.current = lightboxState?.item.file ?? null;
  const [storyReaderState, setStoryReaderState] = useState<{
    storyId: string;
    storyIds: readonly string[];
  } | null>(() => resolveStoryIdsForHash(initialUrlState.story));
  const storyReaderIdRef = useRef<string | null>(null);
  storyReaderIdRef.current = storyReaderState?.storyId ?? null;
  const [isPrinting, setIsPrinting] = useState(false);
  const [printTrailId, setPrintTrailId] = useState<WalkingAdventureId | 'all' | null>(null);
  const printTrailIdRef = useRef<WalkingAdventureId | 'all' | null>(null);
  printTrailIdRef.current = printTrailId;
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

  const handleRetryLazy = useCallback((handle: { retry: () => void }) => {
    handle.retry();
    setLazyRetryTick((n) => n + 1);
  }, []);

  const HouseSubNav = houseSubNavLazy.getComponent();
  const SavedCollectionDrawer = savedCollectionDrawerLazy.getComponent();
  const PrintDossierView = printDossierViewLazy.getComponent();
  const LightboxModal = lightboxLazy.getComponent();
  const StoryReaderModal = storyReaderLazy.getComponent();
  const OverviewTab = overviewLazy.getComponent();
  const TimelineTab = timelineLazy.getComponent();
  const TerraceTab = terraceLazy.getComponent();
  const ResidentsTab = residentsLazy.getComponent();
  const PricesTab = pricesLazy.getComponent();
  const GalleryView = galleryLazy.getComponent();
  const HistoricMapTab = historicMapLazy.getComponent();
  const HistoricMapPrintSummary = historicMapPrintLazy.getComponent();
  const TrailPrintSheet = trailPrintLazy.getComponent();
  const ChecklistTab = checklistLazy.getComponent();
  const SourcesTab = sourcesLazy.getComponent();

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
  const compareDeepLinkRequestRef = useRef(0);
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
  const activePrimaryTabObj =
    PRIMARY_TABS.find((t) => t.id === activePrimaryNav) ?? PRIMARY_TABS[0];

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      cancelPendingQueryHashUpdate();
    };
  }, [cancelPendingQueryHashUpdate]);

  // Track desktop (>= 768px) viewport so primary tabpanel avoids dangling aria-labelledby on mobile
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(min-width: 768px)');
    setIsDesktopViewport(mql.matches);
    const handleChange = (event: MediaQueryListEvent) => {
      setIsDesktopViewport(event.matches);
    };
    mql.addEventListener?.('change', handleChange);
    return () => {
      mql.removeEventListener?.('change', handleChange);
    };
  }, []);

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

  const pushUrlHash = useCallback(
    (next: ArchiveUrlState) => {
      cancelPendingQueryHashUpdate();
      if (typeof window === 'undefined') return;
      const nextHash = buildHashState(next);
      if (window.location.hash === nextHash) return;
      const targetUrl = nextHash || `${window.location.pathname}${window.location.search}`;
      window.history.pushState(null, '', targetUrl);
    },
    [cancelPendingQueryHashUpdate]
  );

  const replaceUrlHash = useCallback(
    (next: ArchiveUrlState) => {
      cancelPendingQueryHashUpdate();
      if (typeof window === 'undefined') return;
      const nextHash = buildHashState(next);
      if (window.location.hash === nextHash) return;
      const targetUrl = nextHash || `${window.location.pathname}${window.location.search}`;
      window.history.replaceState(null, '', targetUrl);
    },
    [cancelPendingQueryHashUpdate]
  );

  const commitUrlState = useCallback(
    (patch: Partial<CanonicalUrlState>, historyMode: 'push' | 'replace' | 'none' = 'push') => {
      const next: CanonicalUrlState = { ...urlStateRef.current, ...patch };
      urlStateRef.current = next;
      dispatchUrlState({ type: 'SET', state: next });
      if (historyMode === 'push') {
        pushUrlHash(next);
      } else if (historyMode === 'replace') {
        replaceUrlHash(next);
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
      import('./data/galleryData')
        .then(({ GALLERY_BY_FILE, GALLERY_ITEMS }) => {
          if (deepLinkRequestRef.current !== requestId) return;
          const found = GALLERY_BY_FILE.get(imgFile);
          if (found) {
            setLightboxState({ item: found, items: GALLERY_ITEMS });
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
    (storyId: string | null | undefined) => {
      const requestId = ++storyDeepLinkRequestRef.current;
      if (!storyId) {
        setStoryReaderState(null);
        return;
      }
      const quick = resolveStoryIdsForHash(storyId);
      if (quick) {
        setStoryReaderState(quick);
        return;
      }
      import('./data/localStories')
        .then(({ ENRICHED_LOCAL_STORIES }) => {
          if (storyDeepLinkRequestRef.current !== requestId) return;
          const found = ENRICHED_LOCAL_STORIES.find((s) => s.id === storyId);
          if (!found) {
            setStoryReaderState(null);
            if (urlStateRef.current.story === storyId) {
              commitUrlState({ story: null }, 'replace');
            }
            setRouteNotice({
              message: 'That story could not be found in the archive. Showing Explore instead.',
              actionLabel: 'Browse Explore',
              actionTab: 'explore',
            });
            return;
          }
          const trailIds = ENRICHED_LOCAL_STORIES.filter(
            (s) => s.adventureId === found.adventureId
          ).map((s) => s.id);
          setStoryReaderState({
            storyId: found.id,
            storyIds: trailIds.length > 0 ? trailIds : ALL_STORY_IDS,
          });
        })
        .catch(() => {
          if (storyDeepLinkRequestRef.current !== requestId) return;
          setStoryReaderState(null);
          if (urlStateRef.current.story === storyId) {
            commitUrlState({ story: null }, 'replace');
          }
          setRouteNotice({
            message: 'That story could not be loaded from the archive.',
            actionLabel: 'Browse Explore',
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
      import('./data/comparisonPairs')
        .then(({ COMPARISON_PAIRS }) => {
          if (compareDeepLinkRequestRef.current !== requestId) return;
          const exists = COMPARISON_PAIRS.some((pair) => pair.id === compareId);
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

  // Clean up invalid initial deep-link URL params via history.replaceState on mount
  useEffect(() => {
    if (initialParse.shouldRewrite) {
      replaceUrlHash(initialParse.state);
    }
  }, [initialParse, replaceUrlHash]);

  // Resolve initial #img=..., #story=..., and #compare=... deep links asynchronously
  useEffect(() => {
    if (initialUrlState.img) {
      resolveDeepLinkImage(initialUrlState.img);
    }
    if (initialUrlState.story && !resolveStoryIdsForHash(initialUrlState.story)) {
      resolveDeepLinkStory(initialUrlState.story);
    }
    if (initialUrlState.compare) {
      resolveDeepLinkCompare(initialUrlState.compare);
    }
  }, [
    initialUrlState.img,
    initialUrlState.story,
    initialUrlState.compare,
    resolveDeepLinkImage,
    resolveDeepLinkStory,
    resolveDeepLinkCompare,
  ]);

  // Sync document title with active tab
  useEffect(() => {
    const subtitle = TAB_TITLES[activeTab] ?? TAB_TITLES.explore;
    const prefix = isHouseTab(activeTab) ? '962 Leek Road' : 'Bucknall & the Caldon Canal';
    document.title = `${prefix} — ${subtitle}`;
  }, [activeTab]);

  // Listen to browser hashchange & popstate for back/forward and deep links
  useEffect(() => {
    const syncFromUrl = () => {
      if (isLandmarkHash(window.location.hash)) return;
      cancelPendingQueryHashUpdate();
      setMobileSearchOpen(false);
      const result = parseHashStateWithDiagnostics(window.location.hash);
      const parsed = normalizeUrlState(result.state);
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
      resolveDeepLinkStory(parsed.story);
      if (parsed.img !== lightboxFileRef.current) {
        resolveDeepLinkImage(parsed.img);
      }
      resolveDeepLinkCompare(parsed.compare);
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
  ]);

  // Print dossier mode hooks (beforeprint/afterprint + matchMedia('print'))
  useEffect(() => {
    const handleBeforePrint = () => {
      if (!printTrailIdRef.current) {
        for (const loader of PRINT_TAB_LOADERS) {
          loader().catch(() => {});
        }
        loadAllSources().catch(() => {});
      }
      setIsPrinting(true);
    };
    const handleAfterPrint = () => {
      printTrailIdRef.current = null;
      setIsPrinting(false);
      setPrintTrailId(null);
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
        setIsPrinting(false);
        setPrintTrailId(null);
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

  const waitForPrintSectionsReady = useCallback(async (expectedSections = 9) => {
    await new Promise<void>((resolve) => {
      const deadline = Date.now() + 15000;
      const check = () => {
        if (!isMountedRef.current) {
          resolve();
          return;
        }
        const sections = document.querySelectorAll('.print-section').length;
        const fallbacks = document.querySelectorAll('[data-testid="tab-loading-fallback"]').length;
        if ((sections >= expectedSections && fallbacks === 0) || Date.now() >= deadline) {
          resolve();
          return;
        }
        if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
          window.requestAnimationFrame(check);
        } else {
          setTimeout(check, 16);
        }
      };
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(check);
      } else {
        setTimeout(check, 16);
      }
    });

    if (!isMountedRef.current) return;

    const images = Array.from(document.querySelectorAll<HTMLImageElement>('.print-section img'));
    if (images.length === 0) return;

    const imageTimeoutMs = 2500;
    const waitForImage = (img: HTMLImageElement): Promise<void> => {
      const decodeImage = (): Promise<void> => {
        if (typeof img.decode === 'function') {
          return img.decode().catch(() => {});
        }
        return Promise.resolve();
      };

      if (img.complete) {
        return decodeImage();
      }

      return new Promise<void>((resolve) => {
        const settle = () => {
          img.removeEventListener('load', settle);
          img.removeEventListener('error', settle);
          void decodeImage().finally(resolve);
        };
        img.addEventListener('load', settle, { once: true });
        img.addEventListener('error', settle, { once: true });
      });
    };

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        Promise.allSettled(images.map(waitForImage)),
        new Promise<void>((resolve) => {
          timeoutId = setTimeout(resolve, imageTimeoutMs);
        }),
      ]);
    } finally {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    }
  }, []);

  const handlePrintDossier = useCallback(async () => {
    if (isPreparingPrint) return;
    setPrintError(null);
    setIsPreparingPrint(true);
    try {
      const settled = await Promise.allSettled(PRINT_TAB_LOADERS.map((loader) => loader()));
      if (!isMountedRef.current) return;
      if (settled.some((result) => result.status === 'rejected')) {
        setIsPrinting(false);
        setPrintError({
          message: 'Some printable dossier sections could not be loaded. Please try again.',
          retry: () => {
            void handlePrintDossier();
          },
        });
        return;
      }
      printTrailIdRef.current = null;
      setPrintTrailId(null);
      setIsPrinting(true);
      await waitForPrintSectionsReady(9);
      if (!isMountedRef.current) return;
      try {
        window.print();
      } catch {
        setIsPrinting(false);
        setPrintError({
          message: 'Your browser could not open the print dialog. Please try again.',
          retry: () => {
            void handlePrintDossier();
          },
        });
      }
    } catch {
      if (isMountedRef.current) {
        setIsPrinting(false);
        setPrintError({
          message: 'Unable to prepare the printable dossier. Please try again.',
          retry: () => {
            void handlePrintDossier();
          },
        });
      }
    } finally {
      if (isMountedRef.current) {
        setIsPreparingPrint(false);
      }
    }
  }, [isPreparingPrint, waitForPrintSectionsReady]);

  const handlePrintTrail = useCallback(
    async (adventureId: WalkingAdventureId) => {
      if (isPreparingPrint) return;
      setPrintError(null);
      setIsPreparingPrint(true);
      try {
        await loadTrailPrintSheet();
        if (!isMountedRef.current) return;
        printTrailIdRef.current = adventureId;
        setPrintTrailId(adventureId);
        setIsPrinting(true);
        await waitForPrintSectionsReady(1);
        if (!isMountedRef.current) return;
        try {
          window.print();
        } catch {
          printTrailIdRef.current = null;
          setIsPrinting(false);
          setPrintTrailId(null);
          setPrintError({
            message: 'Your browser could not open the print dialog for this trail sheet.',
            retry: () => {
              void handlePrintTrail(adventureId);
            },
          });
        }
      } catch {
        if (isMountedRef.current) {
          printTrailIdRef.current = null;
          setIsPrinting(false);
          setPrintTrailId(null);
          setPrintError({
            message: 'Unable to load the printable trail sheet. Please try again.',
            retry: () => {
              void handlePrintTrail(adventureId);
            },
          });
        }
      } finally {
        if (isMountedRef.current) {
          setIsPreparingPrint(false);
        }
      }
    },
    [isPreparingPrint, waitForPrintSectionsReady]
  );

  // Sync CSS custom property --sticky-nav-height with sticky navigation bar height (WCAG 2.4.11)
  useEffect(() => {
    const navWrapper = stickyNavRef.current;
    if (!navWrapper || typeof document === 'undefined') return;

    const syncStickyNavHeight = () => {
      const measured = Math.ceil(navWrapper.getBoundingClientRect().height);
      if (measured > 0) {
        document.documentElement.style.setProperty('--sticky-nav-height', `${measured}px`);
      }
    };

    syncStickyNavHeight();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(syncStickyNavHeight);
      observer.observe(navWrapper);
    }
    window.addEventListener('resize', syncStickyNavHeight);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncStickyNavHeight);
      document.documentElement.style.removeProperty('--sticky-nav-height');
    };
  }, []);

  // Sync CSS custom property --mobile-bottom-nav-height with fixed mobile bottom nav (WCAG 2.4.11)
  useEffect(() => {
    const bottomNav = mobileBottomNavRef.current;
    if (!bottomNav || typeof document === 'undefined') return;

    const syncBottomNavHeight = () => {
      const measured = Math.ceil(bottomNav.getBoundingClientRect().height);
      if (measured > 0) {
        document.documentElement.style.setProperty('--mobile-bottom-nav-height', `${measured}px`);
      }
    };

    syncBottomNavHeight();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(syncBottomNavHeight);
      observer.observe(bottomNav);
    }
    window.addEventListener('resize', syncBottomNavHeight);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncBottomNavHeight);
      document.documentElement.style.removeProperty('--mobile-bottom-nav-height');
    };
  }, []);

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
      setHasNavigatedTab(true);
      setAutoStartMapTour(false);
      setRouteNotice(null);
      setCollectionDrawerOpen(false);
      commitUrlState(
        {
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
    (house: string) => {
      commitUrlState(
        {
          tab: 'terrace',
          img: lightboxFileRef.current,
          bay: house,
        },
        'push'
      );
    },
    [commitUrlState]
  );

  const handleNavigateFromTerrace = useCallback(
    (target: { tab: TabId; item?: string | null; q?: string | null }) => {
      const nextItem = target.item ?? null;
      const nextQ = target.q?.trim() || null;
      setHasNavigatedTab(true);
      setFocusRequestNonce((n) => n + 1);
      setAutoStartMapTour(false);
      commitUrlState(
        {
          tab: target.tab,
          img: null,
          item: nextItem,
          q: nextQ,
          ...(target.tab === 'map'
            ? {
                map: {
                  ...urlStateRef.current.map,
                  trail: null,
                  tour: null,
                  tourStep: null,
                },
              }
            : {}),
        },
        'push'
      );
    },
    [commitUrlState]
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

  const handleStartGuidedWalk = useCallback(
    (tourId?: string) => {
      setHasNavigatedTab(true);
      setAutoStartMapTour(!tourId);
      commitUrlState(
        {
          tab: 'map',
          img: null,
          item: null,
          q: null,
          map: {
            ...urlStateRef.current.map,
            trail: null,
            ...(tourId ? { tour: tourId, tourStep: 1 } : {}),
          },
        },
        'push'
      );
    },
    [commitUrlState]
  );

  const handleWalkTrailOnMap = useCallback(
    (trailId: WalkingAdventureId) => {
      setHasNavigatedTab(true);
      setAutoStartMapTour(false);
      commitUrlState(
        {
          tab: 'map',
          img: null,
          item: null,
          q: null,
          map: {
            ...urlStateRef.current.map,
            trail: trailId,
            tour: null,
            tourStep: null,
          },
        },
        'push'
      );
    },
    [commitUrlState]
  );

  const handleSelectMapTrail = useCallback(
    (trailId: WalkingAdventureId | null) => {
      commitUrlState(
        {
          map: {
            ...urlStateRef.current.map,
            trail: trailId,
            ...(trailId ? { tour: null, tourStep: null } : {}),
          },
        },
        'replace'
      );
    },
    [commitUrlState]
  );

  const handleJumpToMapLandmark = useCallback(
    (landmarkId: string, mapOverrides?: Partial<MapUrlParams>) => {
      setHasNavigatedTab(true);
      storyReaderIdRef.current = null;
      setStoryReaderState(null);
      setLightboxState(null);
      lightboxFileRef.current = null;
      setFocusRequestNonce((n) => n + 1);
      setAutoStartMapTour(false);
      commitUrlState(
        {
          tab: 'map',
          img: null,
          story: null,
          item: landmarkId,
          q: null,
          map: {
            ...urlStateRef.current.map,
            trail: null,
            tour: null,
            tourStep: null,
            ...mapOverrides,
          },
        },
        'push'
      );
    },
    [commitUrlState]
  );

  const handleSelectMapLandmarkId = useCallback(
    (landmarkId: string | null) => {
      if (urlStateRef.current.tab !== 'map') return;
      commitUrlState({ item: landmarkId }, 'replace');
    },
    [commitUrlState]
  );

  const handleSelectSearchHit = useCallback(
    (hit: ArchiveSearchHit) => {
      setHasNavigatedTab(true);
      setMobileSearchOpen(false);
      setAutoStartMapTour(false);

      if (hit.story) {
        const trailIds = getStorySummariesForAdventure(hit.story.adventureId).map((s) => s.id);
        setStoryReaderState({
          storyId: hit.story.id,
          storyIds: trailIds.length > 0 ? trailIds : [hit.story.id],
        });
        commitUrlState(
          {
            tab: 'explore',
            img: null,
            story: hit.story.id,
            item: null,
            q: null,
          },
          'push'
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
            img: null,
            item: null,
            q: null,
          },
          'push'
        );
        return;
      }

      if (hit.comparePairId) {
        storyReaderIdRef.current = null;
        setStoryReaderState(null);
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
        const nextMap: MapUrlParams = {
          ...urlStateRef.current.map,
          tour: hit.tourId,
          tourStep: hit.tourStep ?? 1,
          trail: null,
        };
        commitUrlState(
          {
            tab: 'map',
            img: null,
            story: null,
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
            item: null,
            q: null,
            map: {
              ...urlStateRef.current.map,
              historic: hit.historicLayerId,
              opacity: Math.max(urlStateRef.current.map.opacity ?? 70, 70),
              tour: null,
              tourStep: null,
              trail: null,
            },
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
            item: null,
            q: null,
            map: {
              ...urlStateRef.current.map,
              wms: nextWms,
              tour: null,
              tourStep: null,
              trail: null,
            },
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
            item: hit.id,
            q: null,
            map: {
              ...urlStateRef.current.map,
              showAerialViews: true,
              tour: null,
              tourStep: null,
              trail: null,
            },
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
            item: null,
            q: null,
            map: {
              ...urlStateRef.current.map,
              tileMode: 'local',
              historic: hit.localPlateLayerId,
              opacity: Math.max(urlStateRef.current.map.opacity ?? 80, 80),
              tour: null,
              tourStep: null,
              trail: null,
            },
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
      setFocusRequestNonce((n) => n + 1);
      commitUrlState(
        {
          tab: hit.tab,
          img: null,
          item: targetItemId,
          q: null,
          ...(bayFromHit ? { bay: bayFromHit } : {}),
          ...(hit.tab === 'map'
            ? {
                map: {
                  ...urlStateRef.current.map,
                  trail: null,
                  tour: null,
                  tourStep: null,
                },
              }
            : {}),
        },
        'push'
      );
    },
    [commitUrlState]
  );

  const handleViewAllInSection = useCallback(
    (tab: TabId, query: string) => {
      const trimmed = query.trim() || null;
      setHasNavigatedTab(true);
      setFocusRequestNonce((n) => n + 1);
      setAutoStartMapTour(false);
      setMobileSearchOpen(false);
      commitUrlState(
        {
          tab,
          img: null,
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
          checklistQueue: 'all',
          checklistParish: null,
          checklistRepo: null,
          residentEra: 'all',
          priceSort: 'house',
          priceDir: 'asc',
          era: 'All',
          trail: null,
          walk: 'all',
          map: {
            ...urlStateRef.current.map,
            pinFilter: 'All',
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

  const handleGalleryCategoryChange = useCallback(
    (cat: 'All' | GalleryCategory) => {
      commitUrlState(
        {
          cat,
          img: lightboxState?.item.file ?? null,
        },
        'push'
      );
    },
    [lightboxState, commitUrlState]
  );

  const handleGalleryCompareChange = useCallback(
    (pairId: string | null) => {
      commitUrlState(
        {
          compare: pairId,
          cmode: pairId ? urlStateRef.current.cmode : 'wipe',
          cb: 0,
          ca: 0,
          img: lightboxState?.item.file ?? null,
        },
        'push'
      );
    },
    [lightboxState, commitUrlState]
  );

  const handleGalleryCompareModeChange = useCallback(
    (cmode: HashImageCompareMode) => {
      commitUrlState(
        {
          cmode,
          img: lightboxState?.item.file ?? null,
        },
        'replace'
      );
    },
    [lightboxState, commitUrlState]
  );

  const handleGalleryCompareBeforeIndexChange = useCallback(
    (cb: number) => {
      commitUrlState(
        {
          cb: Math.max(0, Math.floor(cb)),
          img: lightboxState?.item.file ?? null,
        },
        'replace'
      );
    },
    [lightboxState, commitUrlState]
  );

  const handleGalleryCompareAfterIndexChange = useCallback(
    (ca: number) => {
      commitUrlState(
        {
          ca: Math.max(0, Math.floor(ca)),
          img: lightboxState?.item.file ?? null,
        },
        'replace'
      );
    },
    [lightboxState, commitUrlState]
  );

  const handleGalleryViewModeChange = useCallback(
    (gview: HashGalleryViewMode) => {
      commitUrlState(
        {
          gview,
          img: lightboxState?.item.file ?? null,
        },
        'push'
      );
    },
    [lightboxState, commitUrlState]
  );

  const handleSwitchGalleryViewMode = useCallback(
    (gview: HashGalleryViewMode) => {
      commitUrlState(
        {
          compare: null,
          cmode: 'wipe',
          cb: 0,
          ca: 0,
          gview,
          img: lightboxState?.item.file ?? null,
        },
        'push'
      );
    },
    [lightboxState, commitUrlState]
  );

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
      setHasNavigatedTab(true);
      setCollectionDrawerOpen(false);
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
    [commitUrlState]
  );

  const handleJumpToCompare = useCallback(
    (pairId: string) => {
      setHasNavigatedTab(true);
      setCollectionDrawerOpen(false);
      storyReaderIdRef.current = null;
      setStoryReaderState(null);
      commitUrlState(
        {
          tab: 'gallery',
          compare: pairId,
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
    },
    [commitUrlState]
  );

  const handleGallerySavedOnlyChange = useCallback(
    (saved: boolean) => {
      commitUrlState(
        {
          gallerySaved: saved,
          img: lightboxState?.item.file ?? null,
        },
        'replace'
      );
    },
    [lightboxState, commitUrlState]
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
      commitUrlState(
        {
          sort,
          img: lightboxState?.item.file ?? null,
        },
        'replace'
      );
    },
    [lightboxState, commitUrlState]
  );

  const handleGalleryLicenceChange = useCallback(
    (lic: HashLicenceTier) => {
      commitUrlState(
        {
          lic,
          img: lightboxState?.item.file ?? null,
        },
        'replace'
      );
    },
    [lightboxState, commitUrlState]
  );

  const handleGalleryGeoOnlyChange = useCallback(
    (geo: boolean) => {
      commitUrlState(
        {
          geo,
          img: lightboxState?.item.file ?? null,
        },
        'replace'
      );
    },
    [lightboxState, commitUrlState]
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
          img: lightboxState?.item.file ?? null,
        },
        'replace'
      );
    },
    [lightboxState, commitUrlState]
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
          img: lightboxState?.item.file ?? null,
        },
        'replace'
      );
    },
    [lightboxState, commitUrlState]
  );

  const handleGallerySourceChange = useCallback(
    (source: string | null) => {
      commitUrlState(
        {
          source,
          img: lightboxState?.item.file ?? null,
        },
        'replace'
      );
    },
    [lightboxState, commitUrlState]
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
        img: lightboxState?.item.file ?? null,
      },
      'replace'
    );
  }, [lightboxState, commitUrlState]);

  const handleExploreTrailChange = useCallback(
    (trail: WalkingAdventureId | null) => {
      commitUrlState(
        {
          trail,
          img: lightboxState?.item.file ?? null,
        },
        'push'
      );
    },
    [lightboxState, commitUrlState]
  );

  const handleExploreWalkChange = useCallback(
    (walk: HashWalkProximity) => {
      commitUrlState(
        {
          walk,
          img: lightboxState?.item.file ?? null,
        },
        'push'
      );
    },
    [lightboxState, commitUrlState]
  );

  const handleTimelineEraChange = useCallback(
    (era: HashTimelineEra) => {
      commitUrlState(
        {
          era,
          img: lightboxState?.item.file ?? null,
        },
        'replace'
      );
    },
    [lightboxState, commitUrlState]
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
        'push'
      );
    },
    [commitUrlState]
  );

  const handleJumpToSavedPlate = useCallback(
    (item: GalleryItem, items?: GalleryItem[]) => {
      deepLinkRequestRef.current += 1;
      lightboxFileRef.current = item.file;
      setCollectionDrawerOpen(false);
      setRouteNotice(null);
      setLightboxState({ item, items });
      commitUrlState(
        {
          img: item.file,
          story: storyReaderIdRef.current,
          col: null,
        },
        'push'
      );
    },
    [commitUrlState]
  );

  const handleNavigateFromSources = useCallback(
    (target: {
      tab: TabId;
      item?: string | null;
      storyId?: string | null;
      img?: string | null;
    }) => {
      setHasNavigatedTab(true);
      setAutoStartMapTour(false);
      if (target.storyId) {
        const resolved = resolveStoryIdsForHash(target.storyId);
        if (resolved) {
          storyReaderIdRef.current = resolved.storyId;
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
            'push'
          );
          return;
        }
      }
      if (target.img) {
        const imgFile = target.img;
        import('./data/galleryData')
          .then(({ GALLERY_BY_FILE }) => {
            const found = GALLERY_BY_FILE.get(imgFile);
            if (found) {
              openLightbox(found, [found]);
            }
          })
          .catch(() => {});
        return;
      }
      setFocusRequestNonce((n) => n + 1);
      commitUrlState(
        {
          tab: target.tab,
          item: target.item ?? null,
          img: null,
          story: null,
          q: null,
          col: null,
          ...(target.tab === 'map'
            ? {
                map: {
                  ...urlStateRef.current.map,
                  trail: null,
                  tour: null,
                  tourStep: null,
                },
              }
            : {}),
        },
        'push'
      );
    },
    [commitUrlState, openLightbox]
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
          story: storyReaderState?.storyId ?? null,
        },
        'push'
      );
    },
    [storyReaderState, commitUrlState]
  );

  const closeLightbox = useCallback(() => {
    deepLinkRequestRef.current += 1;
    lightboxFileRef.current = null;
    setLightboxState(null);
    commitUrlState(
      {
        img: null,
        story: storyReaderState?.storyId ?? null,
      },
      'push'
    );
  }, [storyReaderState, commitUrlState]);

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
    (pairId: string) => {
      deepLinkRequestRef.current += 1;
      lightboxFileRef.current = null;
      setLightboxState(null);
      handleJumpToCompare(pairId);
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
        'push'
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

  const closeStoryReader = useCallback(() => {
    storyReaderIdRef.current = null;
    setStoryReaderState(null);
    commitUrlState(
      {
        img: lightboxFileRef.current,
        story: null,
      },
      'push'
    );
  }, [commitUrlState]);

  const renderActiveHouseSubTabContent = () => (
    <TabErrorBoundary
      resetKey={activeTab}
      onRetry={() => {
        if (activeTab === 'overview' || activeTab === 'house') handleRetryLazy(overviewLazy);
        else if (activeTab === 'terrace') handleRetryLazy(terraceLazy);
        else if (activeTab === 'residents') handleRetryLazy(residentsLazy);
        else if (activeTab === 'prices') handleRetryLazy(pricesLazy);
        else if (activeTab === 'checklist') handleRetryLazy(checklistLazy);
        else if (activeTab === 'sources') handleRetryLazy(sourcesLazy);
      }}
    >
      <Suspense key={`${activeTab}-${lazyRetryTick}`} fallback={<TabLoadingFallback />}>
        {(activeTab === 'overview' || activeTab === 'house') && (
          <OverviewTab
            onSelectImage={openLightbox}
            focusedItemId={focusedItemId}
            focusRequestNonce={focusRequestNonce}
            initialQuery={sectionQuery}
            onQueryChange={handleSectionQueryChange}
            onClearFocus={handleClearFocus}
            onReturnToSearch={handleReturnToSearch}
          />
        )}
        {activeTab === 'terrace' && (
          <TerraceTab
            onSelectImage={openLightbox}
            selectedHouse={selectedBay}
            onSelectHouse={handleSelectTerraceBay}
            focusedItemId={focusedItemId}
            focusRequestNonce={focusRequestNonce}
            initialQuery={sectionQuery}
            onQueryChange={handleSectionQueryChange}
            onClearFocus={handleClearFocus}
            onReturnToSearch={handleReturnToSearch}
            onNavigateTab={handleNavigateFromTerrace}
          />
        )}
        {activeTab === 'residents' && (
          <ResidentsTab
            onSelectImage={openLightbox}
            focusedItemId={focusedItemId}
            focusRequestNonce={focusRequestNonce}
            initialQuery={sectionQuery}
            onQueryChange={handleSectionQueryChange}
            onClearFocus={handleClearFocus}
            onReturnToSearch={handleReturnToSearch}
            eraFilter={residentEra}
            onEraFilterChange={handleResidentEraChange}
            onInspectHouse={handleInspectHouseFromPrices}
          />
        )}
        {activeTab === 'prices' && (
          <PricesTab
            focusedItemId={focusedItemId}
            focusRequestNonce={focusRequestNonce}
            initialQuery={sectionQuery}
            onQueryChange={handleSectionQueryChange}
            onClearFocus={handleClearFocus}
            onReturnToSearch={handleReturnToSearch}
            onInspectHouse={handleInspectHouseFromPrices}
            sortKey={priceSort}
            sortDir={priceDir}
            onSortChange={handlePriceSortChange}
          />
        )}
        {activeTab === 'checklist' && (
          <ChecklistTab
            focusedItemId={focusedItemId}
            focusRequestNonce={focusRequestNonce}
            initialQuery={sectionQuery}
            onQueryChange={handleSectionQueryChange}
            onClearFocus={handleClearFocus}
            onReturnToSearch={handleReturnToSearch}
            statusFilter={checklistStatus}
            onStatusFilterChange={handleChecklistStatusChange}
            queueTypeFilter={checklistQueue}
            onQueueTypeFilterChange={handleChecklistQueueChange}
            parishFilter={checklistParish}
            onParishFilterChange={handleChecklistParishChange}
            repoFilter={checklistRepo}
            onRepoFilterChange={handleChecklistRepoChange}
          />
        )}
        {activeTab === 'sources' && (
          <SourcesTab
            focusedItemId={focusedItemId}
            focusRequestNonce={focusRequestNonce}
            initialQuery={sectionQuery}
            onQueryChange={handleSectionQueryChange}
            onClearFocus={handleClearFocus}
            onReturnToSearch={handleReturnToSearch}
            tierFilter={sourceTier}
            onTierFilterChange={handleSourceTierChange}
            repositoryFilter={sourceRepo}
            onRepositoryFilterChange={handleSourceRepoChange}
            savedOnly={sourceSaved}
            onSavedOnlyChange={handleSourceSavedChange}
            currentPage={sourcePage}
            onPageChange={handleSourcePageChange}
            onNavigateTab={handleNavigateFromSources}
          />
        )}
      </Suspense>
    </TabErrorBoundary>
  );

  const isOnline = useOnlineStatus();

  return (
    <AudioTourProvider>
      <SourceNavigationContext value={handleJumpToSavedSource}>
        <PrintModeContext value={isPrinting}>
          <div
            id="top"
            ref={topRef}
            tabIndex={-1}
            className="min-h-screen bg-paper-bg text-ink-primary flex flex-col overflow-x-clip focus:outline-none"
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
            <header className="relative z-40 border-b border-border-hairline bg-white/95 backdrop-blur-sm">
              <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-potteries-brick truncate">
                      Local History on Foot · Stoke-on-Trent
                    </p>
                    <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-ink-primary leading-tight truncate">
                      Bucknall &amp; the Caldon Canal
                    </h1>
                  </div>

                  {/* Compact Saved Collection Tray Trigger + Mobile Search Trigger */}
                  <div className="flex items-center gap-1.5 shrink-0 md:order-3">
                    <button
                      type="button"
                      data-testid="saved-collection-trigger"
                      aria-expanded={collectionDrawerOpen}
                      aria-label={`Open saved collection (${savedCollectionCount} saved)`}
                      onClick={() => setCollectionDrawerOpen(true)}
                      className={`print-hidden inline-flex items-center justify-center gap-1.5 px-3 min-w-[44px] min-h-[44px] md:min-h-[38px] rounded-full border text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                        savedCollectionCount > 0 || sharedColParam
                          ? 'bg-potteries-brick text-white border-potteries-brick hover:bg-potteries-brick-hover'
                          : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                      }`}
                    >
                      <Bookmark className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="hidden sm:inline">Saved</span>
                      <span
                        data-testid="saved-collection-badge"
                        className={`inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full text-[11px] tabular-nums font-semibold ${
                          savedCollectionCount > 0 || sharedColParam
                            ? 'bg-white/20 text-white'
                            : 'bg-surface-muted text-ink-secondary'
                        }`}
                      >
                        {savedCollectionCount}
                      </span>
                    </button>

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
                      aria-label={mobileSearchOpen ? 'Hide archive search' : 'Open archive search'}
                      className="md:hidden print-hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      {mobileSearchOpen ? (
                        <X className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Search className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {/* Single-instance Archive Search: inline on desktop, collapsible full-width row on mobile */}
                  <div
                    id="mobile-archive-search-panel"
                    className={
                      mobileSearchOpen
                        ? 'print-hidden w-full pt-1 md:pt-0 md:w-auto md:order-2'
                        : 'print-hidden hidden md:block md:order-2'
                    }
                  >
                    <ArchiveSearch
                      onSelectHit={handleSelectSearchHit}
                      onViewAllInSection={handleViewAllInSection}
                      onSelectGalleryItem={openSearchGalleryItem}
                      isMobileOpen={mobileSearchOpen}
                      focusTrigger={searchFocusTrigger}
                      onRequestCloseMobile={handleCloseMobileSearch}
                    />
                  </div>
                </div>
              </div>
            </header>

            {/* Streamlined Sticky Top Navigation Bar (Desktop & Tablet >= md) */}
            <div
              ref={stickyNavRef}
              className="print-hidden hidden md:block sticky top-0 z-30 border-b border-surface-divider bg-white/95 backdrop-blur-md"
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
                      `inline-flex items-center gap-2 shrink-0 min-h-[44px] px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-potteries-brick text-white shadow-card'
                          : 'bg-paper-bg/85 text-ink-secondary border border-control-border hover:bg-surface-muted hover:text-ink-primary'
                      }`
                    }
                    renderTabContent={(item) => {
                      const fullItem = PRIMARY_TABS.find((t) => t.id === item.id);
                      const Icon = fullItem?.icon ?? Compass;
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
              className="flex-1 w-full max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 md:pb-8 space-y-6 focus:outline-none"
            >
              {!isPrinting && !isOnline && <OfflineStatusBanner />}
              {!isPrinting && printError && (
                <div
                  role="alert"
                  data-testid="print-error-banner"
                  className="print-hidden bg-paper-bg border border-[#E6B8AF] rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-primary"
                >
                  <p className="font-medium text-potteries-brick-hover">{printError.message}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={printError.retry}
                      className="inline-flex items-center px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold bg-potteries-brick text-white hover:bg-potteries-brick-hover cursor-pointer"
                    >
                      Retry print
                    </button>
                    <button
                      type="button"
                      onClick={() => setPrintError(null)}
                      className="inline-flex items-center px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold bg-white text-ink-secondary border border-control-border hover:bg-paper-bg cursor-pointer"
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
                  className="print-hidden bg-paper-bg border border-border-hairline rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-primary"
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
                        className="inline-flex items-center px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold bg-blue-brick text-white hover:bg-blue-brick-hover cursor-pointer"
                      >
                        {routeNotice.actionLabel}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setRouteNotice(null)}
                      className="inline-flex items-center px-3 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold bg-white text-ink-secondary border border-control-border hover:bg-paper-bg cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )}

              {isPrinting ? (
                printTrailId ? (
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
                        overviewLazy={overviewLazy}
                        timelineLazy={timelineLazy}
                        terraceLazy={terraceLazy}
                        residentsLazy={residentsLazy}
                        pricesLazy={pricesLazy}
                        galleryLazy={galleryLazy}
                        historicMapPrintLazy={historicMapPrintLazy}
                        checklistLazy={checklistLazy}
                        sourcesLazy={sourcesLazy}
                        OverviewTab={OverviewTab}
                        TimelineTab={TimelineTab}
                        TerraceTab={TerraceTab}
                        ResidentsTab={ResidentsTab}
                        PricesTab={PricesTab}
                        GalleryView={GalleryView}
                        HistoricMapPrintSummary={HistoricMapPrintSummary}
                        ChecklistTab={ChecklistTab}
                        SourcesTab={SourcesTab}
                      />
                    </Suspense>
                  </TabErrorBoundary>
                )
              ) : (
                <div
                  role="tabpanel"
                  id={`panel-${activePrimaryNav}`}
                  aria-labelledby={isDesktopViewport ? `tab-${activePrimaryNav}` : undefined}
                  aria-label={isDesktopViewport ? undefined : activePrimaryTabObj.label}
                  className="space-y-5"
                >
                  {/* Dedicated Our House Sub-Navigation Bar */}
                  {showingHouse && (
                    <TabErrorBoundary
                      resetKey="house-sub-nav"
                      onRetry={() => handleRetryLazy(houseSubNavLazy)}
                    >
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
                          onSelectTab={handleSelectTab}
                          houseSubTabRefs={houseSubTabRefs}
                          isPreparingPrint={isPreparingPrint}
                          onPrintDossier={handlePrintDossier}
                        />
                      </Suspense>
                    </TabErrorBoundary>
                  )}

                  {activeTab !== 'map' && (
                    <div key={activeTab} className={hasNavigatedTab ? 'view-reveal' : undefined}>
                      {activeTab === 'explore' && (
                        <TabErrorBoundary
                          resetKey="explore"
                          title="Unable to load Explore section"
                          retryLabel="Retry section"
                        >
                          <ExploreTab
                            onSelectTab={handleSelectTab}
                            onStartGuidedWalk={handleStartGuidedWalk}
                            onJumpToMapLandmark={handleJumpToMapLandmark}
                            onJumpToCompare={handleJumpToCompare}
                            onWalkTrailOnMap={handleWalkTrailOnMap}
                            onPrintTrail={handlePrintTrail}
                            isPreparingPrint={isPreparingPrint}
                            onOpenStory={openStoryReader}
                            initialQuery={sectionQuery}
                            onQueryChange={handleSectionQueryChange}
                            focusRequestNonce={focusRequestNonce}
                            selectedAdventureId={exploreTrail}
                            onSelectAdventure={handleExploreTrailChange}
                            proximityFilter={exploreWalk}
                            onProximityFilterChange={handleExploreWalkChange}
                          />
                        </TabErrorBoundary>
                      )}

                      {showingHouse && (
                        <div
                          role="tabpanel"
                          id={`house-panel-${activeHouseSubTab}`}
                          aria-labelledby={`house-tab-${activeHouseSubTab}`}
                        >
                          {renderActiveHouseSubTabContent()}
                        </div>
                      )}

                      {!showingHouse && activeTab !== 'explore' && (
                        <TabErrorBoundary
                          resetKey={activeTab}
                          onRetry={() => {
                            if (activeTab === 'timeline') handleRetryLazy(timelineLazy);
                            else if (activeTab === 'gallery') handleRetryLazy(galleryLazy);
                          }}
                        >
                          <Suspense
                            key={`${activeTab}-${lazyRetryTick}`}
                            fallback={<TabLoadingFallback />}
                          >
                            {activeTab === 'timeline' && (
                              <TimelineTab
                                onSelectImage={openLightbox}
                                onJumpToMap={handleJumpToMapLandmark}
                                onJumpToCompare={handleJumpToCompare}
                                focusedItemId={focusedItemId}
                                focusRequestNonce={focusRequestNonce}
                                initialQuery={sectionQuery}
                                onQueryChange={handleSectionQueryChange}
                                selectedEra={timelineEra}
                                onEraChange={handleTimelineEraChange}
                                onClearFocus={handleClearFocus}
                                onReturnToSearch={handleReturnToSearch}
                              />
                            )}
                            {activeTab === 'gallery' && (
                              <GalleryView
                                category={galleryCategory}
                                onCategoryChange={handleGalleryCategoryChange}
                                onSelectImage={openLightbox}
                                onJumpToMap={handleJumpToMapLandmark}
                                initialQuery={sectionQuery}
                                onQueryChange={handleSectionQueryChange}
                                focusRequestNonce={focusRequestNonce}
                                comparePairId={galleryComparePairId}
                                onComparePairChange={handleGalleryCompareChange}
                                compareMode={galleryCompareMode}
                                onCompareModeChange={handleGalleryCompareModeChange}
                                compareBeforeIndex={galleryCompareBeforeIdx}
                                onCompareBeforeIndexChange={handleGalleryCompareBeforeIndexChange}
                                compareAfterIndex={galleryCompareAfterIdx}
                                onCompareAfterIndexChange={handleGalleryCompareAfterIndexChange}
                                viewMode={galleryViewMode}
                                onViewModeChange={handleGalleryViewModeChange}
                                onSwitchViewMode={handleSwitchGalleryViewMode}
                                sortOrder={gallerySort}
                                onSortOrderChange={handleGallerySortChange}
                                licenceTier={galleryLicence}
                                onLicenceTierChange={handleGalleryLicenceChange}
                                geoOnly={galleryGeoOnly}
                                onGeoOnlyChange={handleGalleryGeoOnlyChange}
                                savedOnly={gallerySaved}
                                onSavedOnlyChange={handleGallerySavedOnlyChange}
                                eraFacet={galleryEra}
                                onEraFacetChange={handleGalleryEraChange}
                                decade={galleryDecade}
                                onDecadeChange={handleGalleryDecadeChange}
                                source={gallerySource}
                                onSourceChange={handleGallerySourceChange}
                                onResetFilters={handleResetGalleryFilters}
                              />
                            )}
                          </Suspense>
                        </TabErrorBoundary>
                      )}
                    </div>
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
                            onJumpToGallery={handleJumpToGallery}
                            onJumpToCompare={handleJumpToCompare}
                            onOpenStory={openStoryReader}
                            focusedItemId={activeTab === 'map' ? focusedItemId : null}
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
                          />
                        </Suspense>
                      </TabErrorBoundary>
                    </div>
                  )}
                </div>
              )}
            </main>

            {/* Editorial Footer Landmark */}
            <footer className="border-t border-border-hairline bg-white mt-4 pb-20 md:pb-0">
              <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-ink-secondary">
                <p>
                  Verified local history from Stoke-on-Trent City Archives, Staffordshire Past
                  Track, The National Archives, NLS Historic Maps &amp; Geograph UK.
                </p>
                {/* biome-ignore lint/a11y/useValidAnchor: in-page landmark link prevents hash overwrite while preserving semantic anchor navigation */}
                <a
                  href="#top"
                  onClick={handleBackToTop}
                  className="print-hidden inline-flex items-center min-h-[24px] py-0.5 font-semibold text-blue-brick hover:text-potteries-brick underline shrink-0"
                >
                  Back to top ↑
                </a>
              </div>
            </footer>

            {/* Thumb-Friendly Mobile Bottom Navigation Bar (< md) */}
            <nav
              ref={mobileBottomNavRef}
              aria-label="Mobile navigation"
              className="print-hidden md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-border-hairline shadow-[0_-2px_10px_rgba(30,28,26,0.06)] pb-[env(safe-area-inset-bottom)]"
            >
              <div className="grid grid-cols-5 max-w-lg mx-auto">
                {PRIMARY_TABS.map(({ id, mobileLabel, fullTitle, icon: Icon }) => {
                  const active = activePrimaryNav === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      title={fullTitle}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => handleSelectTab(id)}
                      className={`flex flex-col items-center justify-center gap-0.5 py-2 px-1 min-h-[58px] text-[11px] font-semibold transition-colors cursor-pointer relative ${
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

            {/* Persistent Audio Tour Mini-Player (shown when playing/paused outside StoryReaderModal) */}
            {!isPrinting && !storyReaderState && (
              <AudioTourMiniPlayer onOpenStory={openStoryReader} />
            )}

            {/* Full-Screen Illustrated Story Reader Modal */}
            {storyReaderState && (
              <TabErrorBoundary
                resetKey={storyReaderState.storyId}
                title="Could not open this story"
                retryLabel="Retry story"
                onRetry={() => handleRetryLazy(storyReaderLazy)}
                onClose={closeStoryReader}
              >
                <Suspense
                  key={`story-${lazyRetryTick}`}
                  fallback={
                    <ModalLoadingFallback label="Loading story…" onClose={closeStoryReader} />
                  }
                >
                  <StoryReaderModal
                    storyId={storyReaderState.storyId}
                    storyIds={storyReaderState.storyIds}
                    onNavigateId={navigateStoryReaderId}
                    onClose={closeStoryReader}
                    onShowOnMap={handleJumpToMapLandmark}
                    onSelectImage={openLightbox}
                    isLightboxOpen={Boolean(lightboxState)}
                  />
                </Suspense>
              </TabErrorBoundary>
            )}

            {/* Slide-over Saved Collection Drawer (lazy-loaded on demand) */}
            {collectionDrawerOpen && (
              <TabErrorBoundary
                resetKey={`saved-collection-${sharedColParam ?? 'local'}`}
                title="Could not open saved collection"
                retryLabel="Retry saved collection"
                onRetry={() => handleRetryLazy(savedCollectionDrawerLazy)}
                onClose={() => setCollectionDrawerOpen(false)}
              >
                <Suspense
                  key={`saved-collection-${lazyRetryTick}`}
                  fallback={
                    <ModalLoadingFallback
                      label="Loading saved collection…"
                      onClose={handleCloseCollectionDrawer}
                    />
                  }
                >
                  <SavedCollectionDrawer
                    open={collectionDrawerOpen}
                    onClose={handleCloseCollectionDrawer}
                    sharedColParam={sharedColParam}
                    onDismissSharedPreview={handleDismissSharedCollectionPreview}
                    onInvalidSharedCol={handleInvalidSharedCol}
                    onJumpToPlate={handleJumpToSavedPlate}
                    onJumpToComparison={handleJumpToCompare}
                    onJumpToSource={handleJumpToSavedSource}
                  />
                </Suspense>
              </TabErrorBoundary>
            )}

            {/* Accessible Native-Dialog Lightbox Modal (lazy-loaded on demand) */}
            {lightboxState && (
              <TabErrorBoundary
                resetKey={lightboxState.item.file}
                title="Could not open this archival plate"
                retryLabel="Retry plate"
                onRetry={() => handleRetryLazy(lightboxLazy)}
                onClose={closeLightbox}
              >
                <Suspense
                  key={`lightbox-${lazyRetryTick}`}
                  fallback={
                    <ModalLoadingFallback label="Loading archival plate…" onClose={closeLightbox} />
                  }
                >
                  <LightboxModal
                    item={lightboxState.item}
                    items={lightboxState.items}
                    onNavigate={navigateLightbox}
                    onClose={closeLightbox}
                    onViewOnMap={handleLightboxViewOnMap}
                    onCompare={handleLightboxCompare}
                  />
                </Suspense>
              </TabErrorBoundary>
            )}
          </div>
        </PrintModeContext>
      </SourceNavigationContext>
    </AudioTourProvider>
  );
}
