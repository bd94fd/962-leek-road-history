import {
  Archive,
  BookOpen,
  Building2,
  Clock,
  Compass,
  ExternalLink,
  Film,
  Home,
  Image as ImageIcon,
  Map as MapIcon,
  Pickaxe,
  Printer,
  Search,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import {
  type KeyboardEvent as ReactKeyboardEvent,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ArchiveSearch } from './components/ArchiveSearch';
import { CitationList, PrintModeContext } from './components/CitationList';
import { EvidencePills } from './components/EvidencePills';
import ExploreTab from './components/ExploreTab';
import { ResponsivePicture } from './components/ResponsivePicture';
import { TabErrorBoundary } from './components/TabErrorBoundary';
import type { EnrichedLocalStory, WalkingAdventureId } from './data/localStories';
import {
  AUDIT_CORRECTIONS,
  GALLERY_COUNT,
  HERO_GALLERY_ITEM,
  KEY_FACTS,
  RESIDENT_SUMMARY,
  VIDEOS,
} from './data/overviewData';
import { OVERVIEW_EVIDENCE_STUBS, type OverviewEvidenceStub } from './data/overviewEvidence';
import type { GalleryCategory, GalleryItem } from './data/types';
import { useRecordFocusHandoff } from './hooks/useRecordFocusHandoff';
import type { ArchiveSearchHit } from './utils/archiveSearch';
import {
  type ArchiveUrlState,
  buildHashState,
  getHouseSubTab,
  getPrimaryNavId,
  type HashGallerySort,
  type HashLicenceTier,
  type HashTimelineEra,
  type HouseSubTabId,
  isHouseTab,
  isLandmarkHash,
  type MapUrlParams,
  type PrimaryNavId,
  parseHashState,
  type TabId,
} from './utils/hashState';
import { prefersReducedMotion } from './utils/motion';
import {
  getOverviewAuditId,
  getOverviewContextId,
  getOverviewFactId,
  getOverviewVideoId,
} from './utils/recordIds';
import { createRetryableLazy } from './utils/retryableLazy';

const loadLightboxModal = () => import('./components/LightboxModal');
const loadStoryReaderModal = () => import('./components/StoryReaderModal');
const loadTimelineTab = () => import('./components/TimelineTab');
const loadTerraceTab = () => import('./components/TerraceTab');
const loadResidentsTab = () => import('./components/ResidentsTab');
const loadPricesTab = () => import('./components/PricesTab');
const loadGalleryView = () => import('./components/GalleryView');
const loadHistoricMapTab = () => import('./components/HistoricMapTab');
const loadHistoricMapPrintSummary = () => import('./components/HistoricMapPrintSummary');
const loadChecklistTab = () => import('./components/ChecklistTab');

export const PRINT_TAB_LOADERS = [
  loadTimelineTab,
  loadTerraceTab,
  loadResidentsTab,
  loadPricesTab,
  loadGalleryView,
  loadHistoricMapPrintSummary,
  loadChecklistTab,
] as const;

const lightboxLazy = createRetryableLazy(loadLightboxModal);
const storyReaderLazy = createRetryableLazy(loadStoryReaderModal);
const timelineLazy = createRetryableLazy(loadTimelineTab);
const terraceLazy = createRetryableLazy(loadTerraceTab);
const residentsLazy = createRetryableLazy(loadResidentsTab);
const pricesLazy = createRetryableLazy(loadPricesTab);
const galleryLazy = createRetryableLazy(loadGalleryView);
const historicMapLazy = createRetryableLazy(loadHistoricMapTab);
const historicMapPrintLazy = createRetryableLazy(loadHistoricMapPrintSummary);
const checklistLazy = createRetryableLazy(loadChecklistTab);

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
    fullTitle: 'Timeline (1066–2026)',
    icon: Clock,
  },
  {
    id: 'house',
    label: 'Our House',
    mobileLabel: 'House',
    fullTitle: 'Our House — 962 Leek Road / Trent Terrace',
    icon: Home,
  },
];

const HOUSE_SUB_TABS: {
  id: HouseSubTabId;
  label: string;
  fullTitle: string;
  icon: typeof BookOpen;
}[] = [
  { id: 'overview', label: 'Overview & Audit', fullTitle: 'Overview & Audit', icon: BookOpen },
  {
    id: 'terrace',
    label: 'Terrace (41 Bays)',
    fullTitle: 'Terrace & Architecture',
    icon: Building2,
  },
  { id: 'residents', label: 'Residents', fullTitle: 'Residents', icon: Users },
  { id: 'prices', label: 'Sold Prices', fullTitle: 'Sold Prices (1995–2026)', icon: TrendingUp },
  { id: 'checklist', label: 'Checklist', fullTitle: 'Archive Checklist', icon: Archive },
];

const TAB_TITLES: Record<TabId, string> = {
  explore: 'Explore Local History Within Walking Distance',
  map: 'Interactive Historic Map',
  gallery: `Archive Pictures (${GALLERY_COUNT} Images)`,
  timeline: 'Timeline (1066–2026)',
  house: 'Our House — Overview & Audit',
  overview: 'Our House — Overview & Audit',
  terrace: 'Our House — Terrace & Architecture',
  residents: 'Our House — Residents',
  prices: 'Our House — Sold Prices (1995–2026)',
  checklist: 'Our House — Archive Checklist',
};

const HERO_SIZES = '(min-width: 1024px) 672px, 100vw';

const AUDIT_EVIDENCE_KEYS = ['audit_numbering', 'audit_os_sheet', 'audit_terrace_bays'] as const;

function TabLoadingFallback() {
  return (
    <div
      data-testid="tab-loading-fallback"
      role="status"
      aria-live="polite"
      className="print-hidden bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-4 animate-pulse motion-reduce:animate-none"
    >
      <div className="h-6 w-64 rounded bg-[#EFEAE0]" />
      <div className="h-4 w-full max-w-2xl rounded bg-[#EFEAE0]/80" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
        <div className="h-32 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC]/70" />
        <div className="h-32 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC]/70" />
        <div className="h-32 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC]/70" />
      </div>
      <span className="sr-only">Loading archive section…</span>
    </div>
  );
}

export default function App() {
  const initialUrlState = useMemo<ArchiveUrlState>(() => {
    if (typeof window === 'undefined') {
      return {
        tab: 'explore' as TabId,
        cat: 'All' as const,
        img: null,
        item: null,
        q: null,
        bay: null,
        era: 'All' as const,
        compare: null,
        sort: 'archive' as const,
        lic: 'All' as const,
        geo: false,
        map: {},
      };
    }
    return parseHashState(window.location.hash);
  }, []);

  const [activeTab, setActiveTab] = useState<TabId>(initialUrlState.tab);
  const [hasNavigatedTab, setHasNavigatedTab] = useState(false);
  const [hasVisitedMap, setHasVisitedMap] = useState(initialUrlState.tab === 'map');
  const [lastHouseSubTab, setLastHouseSubTab] = useState<HouseSubTabId>(() =>
    getHouseSubTab(initialUrlState.tab)
  );
  const [galleryCategory, setGalleryCategory] = useState<'All' | GalleryCategory>(
    initialUrlState.cat
  );
  const [galleryComparePairId, setGalleryComparePairId] = useState<string | null>(
    initialUrlState.compare ?? null
  );
  const [gallerySort, setGallerySort] = useState<HashGallerySort>(
    initialUrlState.sort ?? 'archive'
  );
  const [galleryLicence, setGalleryLicence] = useState<HashLicenceTier>(
    initialUrlState.lic ?? 'All'
  );
  const [galleryGeoOnly, setGalleryGeoOnly] = useState<boolean>(Boolean(initialUrlState.geo));
  const [timelineEra, setTimelineEra] = useState<HashTimelineEra>(initialUrlState.era ?? 'All');
  const [mapParams, setMapParams] = useState<MapUrlParams>(initialUrlState.map ?? {});
  const [selectedBay, setSelectedBay] = useState<string>(initialUrlState.bay ?? '962');
  const [focusedItemId, setFocusedItemId] = useState<string | null>(initialUrlState.item ?? null);
  const [focusRequestNonce, setFocusRequestNonce] = useState(0);
  const [sectionQuery, setSectionQuery] = useState<string | null>(initialUrlState.q ?? null);
  const [autoStartMapTour, setAutoStartMapTour] = useState(false);
  const [activeMapTrailId, setActiveMapTrailId] = useState<WalkingAdventureId | null>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [lightboxState, setLightboxState] = useState<{
    item: GalleryItem;
    items?: GalleryItem[];
  } | null>(null);
  const [storyReaderState, setStoryReaderState] = useState<{
    story: EnrichedLocalStory;
    stories: readonly EnrichedLocalStory[];
  } | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [isPreparingPrint, setIsPreparingPrint] = useState(false);
  const [isFilmsAtBottom, setIsFilmsAtBottom] = useState(false);
  const [evidenceLoadError, setEvidenceLoadError] = useState<{
    message: string;
    retry: () => void;
  } | null>(null);
  const [lazyRetryTick, setLazyRetryTick] = useState(0);

  const handleRetryLazy = useCallback((handle: { retry: () => void }) => {
    handle.retry();
    setLazyRetryTick((n) => n + 1);
  }, []);

  const LightboxModal = lightboxLazy.getComponent();
  const StoryReaderModal = storyReaderLazy.getComponent();
  const TimelineTab = timelineLazy.getComponent();
  const TerraceTab = terraceLazy.getComponent();
  const ResidentsTab = residentsLazy.getComponent();
  const PricesTab = pricesLazy.getComponent();
  const GalleryView = galleryLazy.getComponent();
  const HistoricMapTab = historicMapLazy.getComponent();
  const HistoricMapPrintSummary = historicMapPrintLazy.getComponent();
  const ChecklistTab = checklistLazy.getComponent();

  const isMountedRef = useRef(true);
  const topRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const overviewContainerRef = useRef<HTMLDivElement | null>(null);
  const stickyNavRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const primaryTabRefs = useRef<Partial<Record<PrimaryNavId, HTMLButtonElement | null>>>({});
  const houseSubTabRefs = useRef<Partial<Record<HouseSubTabId, HTMLButtonElement | null>>>({});
  const deepLinkRequestRef = useRef(0);

  const activePrimaryNav = getPrimaryNavId(activeTab);
  const activeHouseSubTab = getHouseSubTab(activeTab);
  const showingHouse = isHouseTab(activeTab);
  const isOverviewVisible = !isPrinting && (activeTab === 'overview' || activeTab === 'house');

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef: overviewContainerRef,
    isVisible: isOverviewVisible,
    disabled: isPrinting,
  });

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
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

  // Ensure Ctrl+K / Cmd+K also expands the mobile search bar if collapsed
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        setMobileSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const resolveDeepLinkImage = useCallback((imgFile: string | null) => {
    const requestId = ++deepLinkRequestRef.current;
    if (!imgFile) {
      setLightboxState(null);
      return;
    }
    if (imgFile === HERO_GALLERY_ITEM.file) {
      setLightboxState({ item: HERO_GALLERY_ITEM });
      return;
    }
    import('./data/galleryData')
      .then(({ GALLERY_BY_FILE, GALLERY_ITEMS }) => {
        if (deepLinkRequestRef.current !== requestId) return;
        const found = GALLERY_BY_FILE.get(imgFile);
        setLightboxState(found ? { item: found, items: GALLERY_ITEMS } : null);
      })
      .catch(() => {
        if (deepLinkRequestRef.current !== requestId) return;
        setLightboxState(null);
      });
  }, []);

  // Resolve initial #img=... deep link asynchronously without hoisting GALLERY_ITEMS into entry chunk
  useEffect(() => {
    if (initialUrlState.img) {
      resolveDeepLinkImage(initialUrlState.img);
    }
  }, [initialUrlState.img, resolveDeepLinkImage]);

  const pushUrlHash = useCallback((next: ArchiveUrlState) => {
    if (typeof window === 'undefined') return;
    const nextHash = buildHashState(next);
    if (window.location.hash === nextHash) return;
    const targetUrl = nextHash || `${window.location.pathname}${window.location.search}`;
    window.history.pushState(null, '', targetUrl);
  }, []);

  const replaceUrlHash = useCallback((next: ArchiveUrlState) => {
    if (typeof window === 'undefined') return;
    const nextHash = buildHashState(next);
    if (window.location.hash === nextHash) return;
    const targetUrl = nextHash || `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, '', targetUrl);
  }, []);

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
      const parsed = parseHashState(window.location.hash);
      setHasNavigatedTab(true);
      setActiveTab(parsed.tab);
      setGalleryCategory(parsed.cat);
      setGalleryComparePairId(parsed.compare ?? null);
      setGallerySort(parsed.sort ?? 'archive');
      setGalleryLicence(parsed.lic ?? 'All');
      setGalleryGeoOnly(Boolean(parsed.geo));
      setTimelineEra(parsed.era ?? 'All');
      setMapParams(parsed.map ?? {});
      setSelectedBay(parsed.bay ?? '962');
      setFocusedItemId(parsed.item ?? null);
      setSectionQuery(parsed.q ?? null);
      setAutoStartMapTour(false);
      setStoryReaderState(null);
      resolveDeepLinkImage(parsed.img);
    };

    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, [resolveDeepLinkImage]);

  // Print dossier mode hooks (beforeprint/afterprint + matchMedia('print'))
  useEffect(() => {
    const handleBeforePrint = () => setIsPrinting(true);
    const handleAfterPrint = () => {
      setIsPrinting(false);
      setIsPreparingPrint(false);
    };
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);

    const mql = typeof window.matchMedia === 'function' ? window.matchMedia('print') : null;
    const handleMediaChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsPrinting(true);
      } else {
        setIsPrinting(false);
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

  // Pre-warm print dossier chunks during browser idle time (skipping Data Saver connections)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (nav.connection?.saveData) return;

    let cancelled = false;
    const warmPrintChunks = () => {
      if (cancelled) return;
      for (const loader of PRINT_TAB_LOADERS) {
        loader().catch(() => {});
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      const idleId = window.requestIdleCallback(warmPrintChunks, { timeout: 4000 });
      return () => {
        cancelled = true;
        window.cancelIdleCallback?.(idleId);
      };
    }

    const timerId = window.setTimeout(warmPrintChunks, 2500);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, []);

  const waitForPrintSectionsReady = useCallback(
    () =>
      new Promise<void>((resolve) => {
        const deadline = Date.now() + 3000;
        const check = () => {
          if (!isMountedRef.current) {
            resolve();
            return;
          }
          const sections = document.querySelectorAll('.print-section').length;
          const fallbacks = document.querySelectorAll(
            '[data-testid="tab-loading-fallback"]'
          ).length;
          if ((sections >= 8 && fallbacks === 0) || Date.now() >= deadline) {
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
      }),
    []
  );

  const handlePrintDossier = useCallback(async () => {
    if (isPreparingPrint) return;
    setIsPreparingPrint(true);
    try {
      await Promise.allSettled(PRINT_TAB_LOADERS.map((loader) => loader()));
      if (!isMountedRef.current) return;
      setIsPrinting(true);
      await waitForPrintSectionsReady();
      if (!isMountedRef.current) return;
      try {
        window.print();
      } catch {
        setIsPrinting(false);
      }
    } catch {
      if (isMountedRef.current) {
        setIsPrinting(false);
      }
    } finally {
      if (isMountedRef.current) {
        setIsPreparingPrint(false);
      }
    }
  }, [isPreparingPrint, waitForPrintSectionsReady]);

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
      const resolvedTab: TabId = tab === 'house' ? lastHouseSubTab : tab;
      setHasNavigatedTab(true);
      setActiveTab(resolvedTab);
      setFocusedItemId(null);
      setSectionQuery(null);
      setAutoStartMapTour(false);
      pushUrlHash({
        tab: resolvedTab,
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
        item: null,
        q: null,
        bay: resolvedTab === 'terrace' ? selectedBay : null,
      });
    },
    [galleryCategory, lastHouseSubTab, lightboxState, selectedBay, pushUrlHash]
  );

  const handleSelectTerraceBay = useCallback(
    (house: string) => {
      setSelectedBay(house);
      pushUrlHash({
        tab: 'terrace',
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
        item: focusedItemId,
        q: sectionQuery,
        bay: house,
      });
    },
    [galleryCategory, lightboxState, focusedItemId, sectionQuery, pushUrlHash]
  );

  const handleNavigateFromTerrace = useCallback(
    (target: { tab: TabId; item?: string | null; q?: string | null }) => {
      const nextItem = target.item ?? null;
      const nextQ = target.q?.trim() || null;
      setHasNavigatedTab(true);
      setActiveTab(target.tab);
      setFocusedItemId(nextItem);
      setFocusRequestNonce((n) => n + 1);
      setSectionQuery(nextQ);
      setAutoStartMapTour(false);
      pushUrlHash({
        tab: target.tab,
        cat: galleryCategory,
        img: null,
        item: nextItem,
        q: nextQ,
        bay: target.tab === 'terrace' ? selectedBay : null,
      });
    },
    [galleryCategory, selectedBay, pushUrlHash]
  );

  const handleSectionQueryChange = useCallback(
    (query: string) => {
      const trimmed = query.trim() || null;
      setSectionQuery(trimmed);
      replaceUrlHash({
        tab: activeTab,
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
        item: focusedItemId,
        q: trimmed,
        bay: activeTab === 'terrace' ? selectedBay : null,
      });
    },
    [activeTab, galleryCategory, lightboxState, focusedItemId, selectedBay, replaceUrlHash]
  );

  const handleStartGuidedWalk = useCallback(() => {
    setHasNavigatedTab(true);
    setActiveTab('map');
    setFocusedItemId(null);
    setSectionQuery(null);
    setActiveMapTrailId(null);
    setAutoStartMapTour(true);
    pushUrlHash({
      tab: 'map',
      cat: galleryCategory,
      img: null,
      item: null,
      q: null,
    });
  }, [galleryCategory, pushUrlHash]);

  const handleWalkTrailOnMap = useCallback(
    (trailId: WalkingAdventureId) => {
      setHasNavigatedTab(true);
      setActiveTab('map');
      setFocusedItemId(null);
      setSectionQuery(null);
      setAutoStartMapTour(false);
      setActiveMapTrailId(trailId);
      pushUrlHash({
        tab: 'map',
        cat: galleryCategory,
        img: null,
        item: null,
        q: null,
      });
    },
    [galleryCategory, pushUrlHash]
  );

  const handleJumpToMapLandmark = useCallback(
    (landmarkId: string) => {
      setHasNavigatedTab(true);
      setActiveTab('map');
      setFocusedItemId(landmarkId);
      setFocusRequestNonce((n) => n + 1);
      setSectionQuery(null);
      setAutoStartMapTour(false);
      setActiveMapTrailId(null);
      pushUrlHash({
        tab: 'map',
        cat: galleryCategory,
        img: null,
        item: landmarkId,
        q: null,
      });
    },
    [galleryCategory, pushUrlHash]
  );

  const handleSelectSearchHit = useCallback(
    (hit: ArchiveSearchHit) => {
      setHasNavigatedTab(true);
      setMobileSearchOpen(false);
      setAutoStartMapTour(false);

      if (hit.section === 'Stories' && hit.story) {
        setActiveTab('explore');
        setFocusedItemId(null);
        setSectionQuery(null);
        setStoryReaderState({ story: hit.story, stories: [hit.story] });
        pushUrlHash({
          tab: 'explore',
          cat: galleryCategory,
          img: null,
          item: null,
          q: null,
        });
        return;
      }

      if (hit.section === 'Guided Tours' && hit.tourId) {
        const nextMap: MapUrlParams = {
          ...mapParams,
          tour: hit.tourId,
          tourStep: hit.tourStep ?? 0,
        };
        setActiveTab('map');
        setMapParams(nextMap);
        setFocusedItemId(null);
        setSectionQuery(null);
        setActiveMapTrailId(null);
        pushUrlHash({
          tab: 'map',
          cat: galleryCategory,
          img: null,
          item: null,
          q: null,
          map: nextMap,
        });
        return;
      }

      const bayFromHit =
        hit.tab === 'terrace' && hit.id.startsWith('terrace-bay-')
          ? hit.id.slice('terrace-bay-'.length)
          : null;
      if (bayFromHit) {
        setSelectedBay(bayFromHit);
      }

      setActiveTab(hit.tab);
      setFocusedItemId(hit.id);
      setFocusRequestNonce((n) => n + 1);
      setSectionQuery(null);
      pushUrlHash({
        tab: hit.tab,
        cat: galleryCategory,
        img: null,
        item: hit.id,
        q: null,
        bay: bayFromHit ?? (hit.tab === 'terrace' ? selectedBay : null),
      });
    },
    [galleryCategory, mapParams, selectedBay, pushUrlHash]
  );

  const handleViewAllInSection = useCallback(
    (tab: TabId, query: string) => {
      const trimmed = query.trim() || null;
      setHasNavigatedTab(true);
      setActiveTab(tab);
      setFocusedItemId(null);
      setFocusRequestNonce((n) => n + 1);
      setSectionQuery(trimmed);
      setAutoStartMapTour(false);
      setMobileSearchOpen(false);
      pushUrlHash({
        tab,
        cat: galleryCategory,
        img: null,
        item: null,
        q: trimmed,
        bay: tab === 'terrace' ? selectedBay : null,
      });
    },
    [galleryCategory, selectedBay, pushUrlHash]
  );

  const handleClearFocus = useCallback(() => {
    setFocusedItemId(null);
    pushUrlHash({
      tab: activeTab,
      cat: galleryCategory,
      img: lightboxState?.item.file ?? null,
      item: null,
      q: sectionQuery,
      bay: activeTab === 'terrace' ? selectedBay : null,
    });
  }, [activeTab, galleryCategory, lightboxState, sectionQuery, selectedBay, pushUrlHash]);

  const handleReturnToSearch = useCallback(() => {
    setMobileSearchOpen(true);
    const focusSearch = () => {
      const el = document.getElementById('global-archive-search') as HTMLInputElement | null;
      if (el) {
        el.focus();
        el.select?.();
      }
    };
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(focusSearch);
    } else {
      focusSearch();
    }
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
      setGalleryCategory(cat);
      pushUrlHash({
        tab: activeTab,
        cat,
        img: lightboxState?.item.file ?? null,
        item: focusedItemId,
        q: sectionQuery,
        compare: galleryComparePairId,
        sort: gallerySort,
        lic: galleryLicence,
        geo: galleryGeoOnly,
      });
    },
    [
      activeTab,
      lightboxState,
      focusedItemId,
      sectionQuery,
      galleryComparePairId,
      gallerySort,
      galleryLicence,
      galleryGeoOnly,
      pushUrlHash,
    ]
  );

  const handleGalleryCompareChange = useCallback(
    (pairId: string | null) => {
      setGalleryComparePairId(pairId);
      pushUrlHash({
        tab: activeTab,
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
        item: focusedItemId,
        q: sectionQuery,
        compare: pairId,
        sort: gallerySort,
        lic: galleryLicence,
        geo: galleryGeoOnly,
      });
    },
    [
      activeTab,
      galleryCategory,
      lightboxState,
      focusedItemId,
      sectionQuery,
      gallerySort,
      galleryLicence,
      galleryGeoOnly,
      pushUrlHash,
    ]
  );

  const handleGallerySortChange = useCallback(
    (sort: HashGallerySort) => {
      setGallerySort(sort);
      replaceUrlHash({
        tab: activeTab,
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
        item: focusedItemId,
        q: sectionQuery,
        compare: galleryComparePairId,
        sort,
        lic: galleryLicence,
        geo: galleryGeoOnly,
      });
    },
    [
      activeTab,
      galleryCategory,
      lightboxState,
      focusedItemId,
      sectionQuery,
      galleryComparePairId,
      galleryLicence,
      galleryGeoOnly,
      replaceUrlHash,
    ]
  );

  const handleGalleryLicenceChange = useCallback(
    (lic: HashLicenceTier) => {
      setGalleryLicence(lic);
      replaceUrlHash({
        tab: activeTab,
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
        item: focusedItemId,
        q: sectionQuery,
        compare: galleryComparePairId,
        sort: gallerySort,
        lic,
        geo: galleryGeoOnly,
      });
    },
    [
      activeTab,
      galleryCategory,
      lightboxState,
      focusedItemId,
      sectionQuery,
      galleryComparePairId,
      gallerySort,
      galleryGeoOnly,
      replaceUrlHash,
    ]
  );

  const handleGalleryGeoOnlyChange = useCallback(
    (geo: boolean) => {
      setGalleryGeoOnly(geo);
      replaceUrlHash({
        tab: activeTab,
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
        item: focusedItemId,
        q: sectionQuery,
        compare: galleryComparePairId,
        sort: gallerySort,
        lic: galleryLicence,
        geo,
      });
    },
    [
      activeTab,
      galleryCategory,
      lightboxState,
      focusedItemId,
      sectionQuery,
      galleryComparePairId,
      gallerySort,
      galleryLicence,
      replaceUrlHash,
    ]
  );

  const handleTimelineEraChange = useCallback(
    (era: HashTimelineEra) => {
      setTimelineEra(era);
      replaceUrlHash({
        tab: activeTab,
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
        item: focusedItemId,
        q: sectionQuery,
        era,
      });
    },
    [activeTab, galleryCategory, lightboxState, focusedItemId, sectionQuery, replaceUrlHash]
  );

  const handleMapStateChange = useCallback(
    (nextMap: MapUrlParams, replace = true) => {
      setMapParams(nextMap);
      if (activeTab !== 'map') return;
      const syncFn = replace ? replaceUrlHash : pushUrlHash;
      syncFn({
        tab: 'map',
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
        item: focusedItemId,
        q: sectionQuery,
        map: nextMap,
      });
    },
    [
      activeTab,
      galleryCategory,
      lightboxState,
      focusedItemId,
      sectionQuery,
      pushUrlHash,
      replaceUrlHash,
    ]
  );

  const handleInspectHouseFromPrices = useCallback(
    (houseLabel: string) => {
      setHasNavigatedTab(true);
      setSelectedBay(houseLabel);
      setActiveTab('terrace');
      setFocusedItemId(null);
      setSectionQuery(null);
      pushUrlHash({
        tab: 'terrace',
        cat: galleryCategory,
        img: null,
        item: null,
        q: null,
        bay: houseLabel,
      });
    },
    [galleryCategory, pushUrlHash]
  );

  const openLightbox = useCallback(
    (item: GalleryItem, items?: GalleryItem[]) => {
      deepLinkRequestRef.current += 1;
      setLightboxState({ item, items });
      pushUrlHash({
        tab: activeTab,
        cat: galleryCategory,
        img: item.file,
        item: focusedItemId,
        q: sectionQuery,
      });
    },
    [activeTab, galleryCategory, focusedItemId, sectionQuery, pushUrlHash]
  );

  const openOverviewEvidence = useCallback(
    (stub: OverviewEvidenceStub, stubs?: OverviewEvidenceStub[]) => {
      const requestId = ++deepLinkRequestRef.current;
      const groupFiles = stubs ? stubs.map((entry) => entry.file) : [stub.file];
      setEvidenceLoadError(null);
      import('./data/galleryData')
        .then(({ GALLERY_BY_FILE, GALLERY_ITEMS }) => {
          if (deepLinkRequestRef.current !== requestId) return;
          const target = GALLERY_BY_FILE.get(stub.file);
          if (!target) return;
          const groupItems = groupFiles
            .map((file) => GALLERY_BY_FILE.get(file))
            .filter((entry): entry is GalleryItem => Boolean(entry));
          openLightbox(target, groupItems.length > 0 ? groupItems : GALLERY_ITEMS);
        })
        .catch(() => {
          if (deepLinkRequestRef.current !== requestId || !isMountedRef.current) return;
          setEvidenceLoadError({
            message: `Could not load archival plate "${stub.caption}". Check your connection and try again.`,
            retry: () => openOverviewEvidence(stub, stubs),
          });
        });
    },
    [openLightbox]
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
      setLightboxState((prev) => (prev ? { ...prev, item } : { item }));
      pushUrlHash({
        tab: activeTab,
        cat: galleryCategory,
        img: item.file,
        item: focusedItemId,
        q: sectionQuery,
      });
    },
    [activeTab, galleryCategory, focusedItemId, sectionQuery, pushUrlHash]
  );

  const closeLightbox = useCallback(() => {
    deepLinkRequestRef.current += 1;
    setLightboxState(null);
    pushUrlHash({
      tab: activeTab,
      cat: galleryCategory,
      img: null,
      item: focusedItemId,
      q: sectionQuery,
    });
  }, [activeTab, galleryCategory, focusedItemId, sectionQuery, pushUrlHash]);

  const openStoryReader = useCallback(
    (story: EnrichedLocalStory, stories: readonly EnrichedLocalStory[]) => {
      setStoryReaderState({ story, stories });
    },
    []
  );

  const navigateStoryReader = useCallback((story: EnrichedLocalStory) => {
    setStoryReaderState((prev) => (prev ? { ...prev, story } : { story, stories: [story] }));
  }, []);

  const closeStoryReader = useCallback(() => {
    setStoryReaderState(null);
  }, []);

  const handleOpenHeroLightbox = useCallback(() => {
    openLightbox(HERO_GALLERY_ITEM);
  }, [openLightbox]);

  const handlePrimaryTabKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      let nextIndex: number | null = null;
      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % PRIMARY_TABS.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + PRIMARY_TABS.length) % PRIMARY_TABS.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = PRIMARY_TABS.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        const nextPrimary = PRIMARY_TABS[nextIndex].id;
        handleSelectTab(nextPrimary);
        primaryTabRefs.current[nextPrimary]?.focus();
      }
    },
    [handleSelectTab]
  );

  const handleHouseSubTabKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      let nextIndex: number | null = null;
      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % HOUSE_SUB_TABS.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + HOUSE_SUB_TABS.length) % HOUSE_SUB_TABS.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = HOUSE_SUB_TABS.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        const nextSub = HOUSE_SUB_TABS[nextIndex].id;
        handleSelectTab(nextSub);
        houseSubTabRefs.current[nextSub]?.focus();
      }
    },
    [handleSelectTab]
  );

  const isOverviewRecordFocused = Boolean(focusedItemId?.startsWith('overview-'));

  const renderOverviewContent = () => (
    <div ref={overviewContainerRef} className="space-y-8">
      {evidenceLoadError && (
        <div
          role="alert"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-[#FDF3E7] border border-[#9E3B2E]/40 text-xs text-[#1E1C1A]"
        >
          <span>{evidenceLoadError.message}</span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={evidenceLoadError.retry}
              className="font-semibold text-[#9E3B2E] hover:underline cursor-pointer"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => setEvidenceLoadError(null)}
              className="font-semibold text-[#57524C] hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {isOverviewRecordFocused && (
        <div
          role="status"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-lg bg-[#9E3B2E]/10 border border-[#9E3B2E]/35 text-xs text-[#1E1C1A]"
        >
          <span>Showing matched overview record from archive search.</span>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleReturnToSearch}
              className="font-semibold text-[#2B3A4A] hover:underline cursor-pointer"
            >
              Return to search
            </button>
            <button
              type="button"
              onClick={handleClearFocus}
              className="font-semibold text-[#9E3B2E] hover:underline cursor-pointer"
            >
              Dismiss highlight
            </button>
          </div>
        </div>
      )}

      <section className="bg-white rounded-xl border border-[#DFD8CC] overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-7 bg-[#2B3A4A] flex flex-col">
            <button
              type="button"
              onClick={handleOpenHeroLightbox}
              aria-label={`Inspect full-resolution facade photograph: ${HERO_GALLERY_ITEM.caption}`}
              className="w-full flex items-center justify-center p-2 sm:p-3 cursor-pointer group focus-visible:outline-[#F7F4EE] focus-visible:outline-offset-[-3px]"
            >
              <ResponsivePicture
                file={HERO_GALLERY_ITEM.file}
                alt={HERO_GALLERY_ITEM.alt}
                variant={HERO_GALLERY_ITEM.variant}
                mode="responsive"
                sizes={HERO_SIZES}
                width={HERO_GALLERY_ITEM.variant?.width ?? 1280}
                height={HERO_GALLERY_ITEM.variant?.height ?? 712}
                decoding="sync"
                fetchPriority="high"
                pictureClassName="block w-full"
                className="w-full h-auto object-contain rounded-lg group-hover:opacity-95 transition-opacity"
              />
            </button>
            <div className="bg-[#1E1C1A] text-[#F7F4EE] text-xs px-4 py-2.5 border-t border-white/10">
              Verified facade photograph showing 966, 964 and <strong>962 Leek Road</strong> (number
              plaque visible at right edge). Select to inspect full resolution &amp; provenance.
            </div>
          </div>

          <div className="lg:col-span-5 p-6 flex flex-col justify-center gap-3">
            <div>
              <span className="inline-block text-xs font-mono-ref uppercase tracking-wider px-2.5 py-1 rounded bg-[#9E3B2E]/10 text-[#9E3B2E] mb-3">
                Deep Historical Edition · Dec 2026
              </span>
              <h2 className="text-2xl font-bold mb-2">Executive Headline</h2>
              <p className="prose-measure text-[#57524C]">
                The starting premise that <strong>962 Leek Road</strong> carried 900s numbering in
                the 1939 Register has been <strong>disproven</strong>. Stoke-on-Trent
                street-renaming schedules and {RESIDENT_SUMMARY.count} confirmed{' '}
                {RESIDENT_SUMMARY.minYear}–{RESIDENT_SUMMARY.maxYear} resident records confirm the
                terrace was known as <strong>Trent Terrace</strong> (low mixed odd/even numbers
                spanning Nos. {RESIDENT_SUMMARY.minNo}–{RESIDENT_SUMMARY.maxNo}) until the{' '}
                <strong>early 1950s</strong>.
              </p>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-5 sm:p-6 border-t border-[#DFD8CC]">
          {KEY_FACTS.map((f) => {
            const recordId = getOverviewFactId(f.label);
            const isFocused = focusedItemId === recordId;
            return (
              <div
                key={f.label}
                data-record-id={recordId}
                tabIndex={-1}
                className={`scroll-target-record rounded-lg p-3 border space-y-1.5 min-w-0 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                  isFocused
                    ? 'bg-[#FFFBF4] border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                    : 'bg-[#F7F4EE] border-[#DFD8CC]/70'
                }`}
              >
                <dt className="text-xs uppercase tracking-wider text-[#57524C]">{f.label}</dt>
                <dd className="text-copy-value font-semibold text-[#1E1C1A]">{f.value}</dd>
                <dd className="min-w-0">
                  <CitationList sourceIds={f.sourceIds} compact />
                </dd>
              </div>
            );
          })}
        </dl>
      </section>

      {/* Research Audit Table */}
      <section className="bg-white rounded-xl border border-[#DFD8CC] p-6">
        <h2 className="text-xl font-bold mb-4">
          Research Audit: Original Brief vs Verified Reality
        </h2>
        <div className="space-y-3">
          {AUDIT_CORRECTIONS.map((row, idx) => {
            const evidenceKey = AUDIT_EVIDENCE_KEYS[idx];
            const evidenceItems = evidenceKey ? OVERVIEW_EVIDENCE_STUBS[evidenceKey] : [];
            const recordId = getOverviewAuditId(row.premise);
            const isFocused = focusedItemId === recordId;
            return (
              <div
                key={row.premise}
                data-record-id={recordId}
                tabIndex={-1}
                className={`scroll-target-record p-4 rounded-lg border grid grid-cols-1 md:grid-cols-12 gap-3 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                  isFocused
                    ? 'bg-[#FFFBF4] border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                    : 'bg-[#F7F4EE] border-[#DFD8CC]'
                }`}
              >
                <div className="md:col-span-4">
                  <span className="inline-block text-xs font-mono-ref uppercase px-2 py-0.5 rounded bg-[#9E3B2E] text-white mb-1.5">
                    {row.verdict}
                  </span>
                  <p className="text-base font-semibold">{row.premise}</p>
                </div>
                <div className="md:col-span-8 space-y-2">
                  <p className="prose-measure text-[#57524C]">{row.reality}</p>
                  <CitationList sourceIds={row.sourceIds} compact />
                  {evidenceItems.length > 0 && (
                    <EvidencePills items={evidenceItems} onSelectImage={openOverviewEvidence} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Ground, Geology, Environment & Videos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-1">
        <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#2B3A4A]">
            <Pickaxe className="w-5 h-5" aria-hidden="true" />
            <h2 className="text-xl font-bold">Geology, Mining &amp; Environmental Context</h2>
          </div>
          <p
            data-record-id={getOverviewContextId('bedrock')}
            tabIndex={-1}
            className={`scroll-target-record prose-measure text-[#57524C] rounded-lg transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
              focusedItemId === getOverviewContextId('bedrock')
                ? 'p-2.5 bg-[#FFFBF4] border border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                : ''
            }`}
          >
            <strong>Bedrock:</strong> Pennine Middle Coal Measures (mudstone, siltstone, sandstone,
            309.5–318 Ma) beneath Devensian glaciofluvial sand &amp; gravel and nearby River Trent
            alluvium (BGS).
          </p>
          <p
            data-record-id={getOverviewContextId('mining')}
            tabIndex={-1}
            className={`scroll-target-record prose-measure text-[#57524C] rounded-lg transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
              focusedItemId === getOverviewContextId('mining')
                ? 'p-2.5 bg-[#FFFBF4] border border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                : ''
            }`}
          >
            <strong>Mining Remediation Authority (2026):</strong> No recorded mine entry at No. 962,
            but dense shafts lie east and west (Hanley &amp; Bucknall Colliery) and the terrace sits
            in a narrow gap between bands of probable shallow workings. A <strong>CON29M</strong>{' '}
            search is recommended before purchase or remortgage.
          </p>
          <p
            data-record-id={getOverviewContextId('flood-planning')}
            tabIndex={-1}
            className={`scroll-target-record prose-measure text-[#57524C] rounded-lg transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
              focusedItemId === getOverviewContextId('flood-planning')
                ? 'p-2.5 bg-[#FFFBF4] border border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                : ''
            }`}
          >
            <strong>Flood &amp; Planning References:</strong> Inside/adjacent to Environment Agency
            Flood Warning Area <strong>033FWF3TRENT03</strong> (
            <em>River Trent at Abbey Hulton and Bucknall</em>); nearby land off Leek Road (0.31 ha)
            is logged on the Brownfield Land Register as ref <strong>61283</strong> (
            <code>2022-04-01</code>, <code>not-permissioned</code>, <em>Permission Expired</em>),
            superseding earlier site <strong>0363</strong>.
          </p>
          <div className="pt-2 border-t border-[#DFD8CC] space-y-2">
            <CitationList
              sourceIds={[
                'bgs_geology',
                'coal_authority_2026',
                'ea_flood_warning',
                'brownfield_61283',
                'brownfield_0363',
              ]}
              compact
            />
            <EvidencePills
              items={OVERVIEW_EVIDENCE_STUBS.geology_mining}
              onSelectImage={openOverviewEvidence}
            />
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 flex flex-col gap-3 print:break-inside-auto">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#9E3B2E]">
              <Film className="w-5 h-5" aria-hidden="true" />
              <h2 className="text-xl font-bold">Archival &amp; Local Films</h2>
            </div>
            <span className="text-xs font-mono-ref text-[#57524C] shrink-0">
              {VIDEOS.length} films
            </span>
          </div>
          <div className="relative flex-1 min-h-0">
            <ul
              // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable film list must be keyboard focusable
              tabIndex={0}
              aria-label="Archival and local films list"
              onScroll={(event) => {
                const el = event.currentTarget;
                const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 12;
                setIsFilmsAtBottom(atBottom);
              }}
              className="space-y-2.5 max-h-[380px] lg:max-h-[420px] overflow-y-auto pr-1.5 pb-6 print:static print:max-h-none print:overflow-visible print:pr-0 print:pb-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A]"
            >
              {VIDEOS.map((v) => {
                const recordId = getOverviewVideoId(v.url);
                const isFocused = focusedItemId === recordId;
                return (
                  <li
                    key={v.url}
                    data-record-id={recordId}
                    tabIndex={-1}
                    className={`scroll-target-record print:break-inside-avoid p-3 rounded-lg border space-y-1 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
                      isFocused
                        ? 'bg-[#FFFBF4] border-[#9E3B2E] ring-2 ring-[#9E3B2E]/30'
                        : 'bg-[#F7F4EE] border-[#DFD8CC]'
                    }`}
                  >
                    <a
                      href={v.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative min-h-[24px] py-0.5 text-copy-value font-semibold text-[#2B3A4A] hover:text-[#9E3B2E] inline-flex items-center gap-1"
                    >
                      <span>{v.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="sr-only"> (opens in new tab)</span>
                    </a>
                    <p className="text-copy-meta font-mono-ref text-[#9E3B2E]">{v.channel}</p>
                    <p className="text-copy-secondary text-[#57524C]">{v.description}</p>
                    <div className="pt-1">
                      <CitationList sourceIds={v.sourceIds} compact />
                    </div>
                  </li>
                );
              })}
            </ul>
            {!isFilmsAtBottom && (
              <div
                aria-hidden="true"
                className="print-hidden pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white via-white/85 to-transparent flex items-end justify-center pb-1"
              >
                <span className="text-[11px] font-mono-ref text-[#57524C] bg-white/90 px-2 py-0.5 rounded-full border border-[#DFD8CC]">
                  Scroll for more films ↓
                </span>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );

  return (
    <PrintModeContext value={isPrinting}>
      <div
        id="top"
        ref={topRef}
        tabIndex={-1}
        className="min-h-screen bg-[#F7F4EE] text-[#1E1C1A] flex flex-col overflow-x-clip focus:outline-none"
      >
        {/* Skip to Main Content Link */}
        {/* biome-ignore lint/a11y/useValidAnchor: in-page landmark link prevents hash overwrite while preserving semantic anchor navigation */}
        <a
          href="#main-content"
          onClick={handleSkipToMain}
          className="print-hidden sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[#2B3A4A] focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
        >
          Skip to main content
        </a>

        {/* Sleek Editorial Masthead */}
        <header className="border-b border-[#E6DFD3] bg-white/95 backdrop-blur-sm">
          <div className="max-w-[1200px] mx-auto px-3.5 sm:px-6 lg:px-8 py-2.5 sm:py-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[#9E3B2E] truncate">
                  Local History on Foot · Stoke-on-Trent
                </p>
                <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-[#1E1C1A] leading-tight truncate">
                  Bucknall &amp; the Caldon Canal
                </h1>
              </div>

              {/* Mobile Compact Search Trigger */}
              <div className="flex items-center gap-1.5 shrink-0 md:order-3">
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen((prev) => !prev)}
                  aria-expanded={mobileSearchOpen}
                  aria-label={mobileSearchOpen ? 'Hide archive search' : 'Open archive search'}
                  className="md:hidden print-hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-[#F7F4EE] text-[#1E1C1A] border border-control-border hover:bg-[#EFEAE0] transition-colors cursor-pointer"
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
              <div
                role="tablist"
                aria-label="Archive sections"
                className="flex items-center gap-2 w-max md:w-full"
              >
                {PRIMARY_TABS.map(({ id, label, fullTitle, icon: Icon }, index) => {
                  const active = activePrimaryNav === id;
                  return (
                    <button
                      key={id}
                      ref={(el) => {
                        primaryTabRefs.current[id] = el;
                      }}
                      id={`tab-${id}`}
                      role="tab"
                      type="button"
                      title={fullTitle}
                      aria-selected={active}
                      aria-controls={`panel-${id}`}
                      tabIndex={active ? 0 : -1}
                      onClick={() => handleSelectTab(id)}
                      onKeyDown={(e) => handlePrimaryTabKeyDown(e, index)}
                      className={`inline-flex items-center gap-2 shrink-0 min-h-[44px] px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#9E3B2E] text-white shadow-xs'
                          : 'bg-[#F7F4EE]/85 text-[#57524C] border border-control-border hover:bg-[#EFEAE0] hover:text-[#1E1C1A]'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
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
          {isPrinting ? (
            <div className="space-y-8">
              <div className="print-section">{renderOverviewContent()}</div>
              <div className="print-section">
                <TabErrorBoundary
                  resetKey="print-timeline"
                  onRetry={() => handleRetryLazy(timelineLazy)}
                >
                  <Suspense
                    key={`print-timeline-${lazyRetryTick}`}
                    fallback={<TabLoadingFallback />}
                  >
                    <TimelineTab onSelectImage={openLightbox} />
                  </Suspense>
                </TabErrorBoundary>
              </div>
              <div className="print-section">
                <TabErrorBoundary
                  resetKey="print-terrace"
                  onRetry={() => handleRetryLazy(terraceLazy)}
                >
                  <Suspense
                    key={`print-terrace-${lazyRetryTick}`}
                    fallback={<TabLoadingFallback />}
                  >
                    <TerraceTab onSelectImage={openLightbox} />
                  </Suspense>
                </TabErrorBoundary>
              </div>
              <div className="print-section">
                <TabErrorBoundary
                  resetKey="print-residents"
                  onRetry={() => handleRetryLazy(residentsLazy)}
                >
                  <Suspense
                    key={`print-residents-${lazyRetryTick}`}
                    fallback={<TabLoadingFallback />}
                  >
                    <ResidentsTab onSelectImage={openLightbox} />
                  </Suspense>
                </TabErrorBoundary>
              </div>
              <div className="print-section">
                <TabErrorBoundary
                  resetKey="print-prices"
                  onRetry={() => handleRetryLazy(pricesLazy)}
                >
                  <Suspense key={`print-prices-${lazyRetryTick}`} fallback={<TabLoadingFallback />}>
                    <PricesTab />
                  </Suspense>
                </TabErrorBoundary>
              </div>
              <div className="print-section">
                <TabErrorBoundary
                  resetKey="print-gallery"
                  onRetry={() => handleRetryLazy(galleryLazy)}
                >
                  <Suspense
                    key={`print-gallery-${lazyRetryTick}`}
                    fallback={<TabLoadingFallback />}
                  >
                    <GalleryView
                      category={galleryCategory}
                      onCategoryChange={handleGalleryCategoryChange}
                      onSelectImage={openLightbox}
                    />
                  </Suspense>
                </TabErrorBoundary>
              </div>
              <div className="print-section">
                <TabErrorBoundary
                  resetKey="print-map"
                  onRetry={() => handleRetryLazy(historicMapPrintLazy)}
                >
                  <Suspense key={`print-map-${lazyRetryTick}`} fallback={<TabLoadingFallback />}>
                    <HistoricMapPrintSummary />
                  </Suspense>
                </TabErrorBoundary>
              </div>
              <div className="print-section">
                <TabErrorBoundary
                  resetKey="print-checklist"
                  onRetry={() => handleRetryLazy(checklistLazy)}
                >
                  <Suspense
                    key={`print-checklist-${lazyRetryTick}`}
                    fallback={<TabLoadingFallback />}
                  >
                    <ChecklistTab />
                  </Suspense>
                </TabErrorBoundary>
              </div>
            </div>
          ) : (
            <div
              role="tabpanel"
              id={`panel-${activePrimaryNav}`}
              aria-labelledby={`tab-${activePrimaryNav}`}
              className="space-y-5"
            >
              {/* Dedicated Our House Sub-Navigation Bar (kept mounted across sub-tab switches) */}
              {showingHouse && (
                <section
                  aria-label="Our House section navigation"
                  className="print-hidden bg-white rounded-2xl border border-[#DFD8CC] p-3.5 sm:p-4 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#9E3B2E]/10 text-[#9E3B2E] shrink-0">
                        <Home className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1E1C1A] leading-tight">
                          Our House: 962 Leek Road (formerly Trent Terrace)
                        </p>
                        <p className="text-xs text-[#57524C]">
                          ST1 6AT · OS Sheet XII.14 · 41-bay terrace, residents, prices &amp;
                          checklist
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isPreparingPrint}
                      aria-busy={isPreparingPrint || undefined}
                      onClick={handlePrintDossier}
                      className="print-hidden shrink-0 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl text-xs font-sans font-semibold bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:bg-[#2B3A4A] hover:text-white transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
                    >
                      <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{isPreparingPrint ? 'Preparing…' : 'Print Dossier'}</span>
                    </button>
                  </div>

                  <div
                    role="tablist"
                    aria-label="Our House sections"
                    className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5"
                  >
                    {HOUSE_SUB_TABS.map(({ id, label, fullTitle, icon: Icon }, idx) => {
                      const active = activeHouseSubTab === id;
                      return (
                        <button
                          key={id}
                          ref={(el) => {
                            houseSubTabRefs.current[id] = el;
                          }}
                          id={`house-tab-${id}`}
                          role="tab"
                          type="button"
                          title={fullTitle}
                          aria-selected={active}
                          tabIndex={active ? 0 : -1}
                          onClick={() => handleSelectTab(id)}
                          onKeyDown={(e) => handleHouseSubTabKeyDown(e, idx)}
                          className={`inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#2B3A4A] text-white shadow-xs'
                              : 'bg-[#F7F4EE] text-[#57524C] border border-control-border hover:bg-[#EFEAE0] hover:text-[#1E1C1A]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {activeTab !== 'map' && (
                <div key={activeTab} className={hasNavigatedTab ? 'view-reveal' : undefined}>
                  {activeTab === 'explore' && (
                    <ExploreTab
                      onSelectTab={handleSelectTab}
                      onStartGuidedWalk={handleStartGuidedWalk}
                      onJumpToMapLandmark={handleJumpToMapLandmark}
                      onWalkTrailOnMap={handleWalkTrailOnMap}
                      onOpenStory={openStoryReader}
                    />
                  )}

                  {(activeTab === 'overview' || activeTab === 'house') && renderOverviewContent()}

                  {activeTab !== 'explore' && activeTab !== 'overview' && activeTab !== 'house' && (
                    <TabErrorBoundary
                      resetKey={activeTab}
                      onRetry={() => {
                        if (activeTab === 'timeline') handleRetryLazy(timelineLazy);
                        else if (activeTab === 'terrace') handleRetryLazy(terraceLazy);
                        else if (activeTab === 'residents') handleRetryLazy(residentsLazy);
                        else if (activeTab === 'prices') handleRetryLazy(pricesLazy);
                        else if (activeTab === 'gallery') handleRetryLazy(galleryLazy);
                        else if (activeTab === 'checklist') handleRetryLazy(checklistLazy);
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
                        {activeTab === 'terrace' && (
                          <TerraceTab
                            onSelectImage={openLightbox}
                            selectedHouse={selectedBay}
                            onSelectHouse={handleSelectTerraceBay}
                            focusedItemId={focusedItemId}
                            focusRequestNonce={focusRequestNonce}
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
                            sortOrder={gallerySort}
                            onSortOrderChange={handleGallerySortChange}
                            licenceTier={galleryLicence}
                            onLicenceTierChange={handleGalleryLicenceChange}
                            geoOnly={galleryGeoOnly}
                            onGeoOnlyChange={handleGalleryGeoOnlyChange}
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
                    activeTab === 'map' ? (hasNavigatedTab ? 'view-reveal' : undefined) : 'hidden'
                  }
                  aria-hidden={activeTab !== 'map' || undefined}
                >
                  <TabErrorBoundary resetKey="map" onRetry={() => handleRetryLazy(historicMapLazy)}>
                    <Suspense key={`map-${lazyRetryTick}`} fallback={<TabLoadingFallback />}>
                      <HistoricMapTab
                        isActive={activeTab === 'map'}
                        onSelectImage={openLightbox}
                        onJumpToGallery={() => handleSelectTab('gallery')}
                        onOpenStory={openStoryReader}
                        focusedItemId={focusedItemId}
                        focusRequestNonce={focusRequestNonce}
                        initialQuery={sectionQuery}
                        onQueryChange={handleSectionQueryChange}
                        onClearFocus={handleClearFocus}
                        onReturnToSearch={handleReturnToSearch}
                        autoStartTour={autoStartMapTour}
                        activeTrailId={activeMapTrailId}
                        onSelectTrail={setActiveMapTrailId}
                        initialMapParams={mapParams}
                        onMapStateChange={handleMapStateChange}
                      />
                    </Suspense>
                  </TabErrorBoundary>
                </div>
              )}
            </div>
          )}
        </main>

        {/* Editorial Footer Landmark */}
        <footer className="border-t border-[#E6DFD3] bg-white mt-4 pb-20 md:pb-0">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#57524C]">
            <p>
              Verified local history from Stoke-on-Trent City Archives, Staffordshire Past Track,
              The National Archives, NLS Historic Maps &amp; Geograph UK.
            </p>
            {/* biome-ignore lint/a11y/useValidAnchor: in-page landmark link prevents hash overwrite while preserving semantic anchor navigation */}
            <a
              href="#top"
              onClick={handleBackToTop}
              className="print-hidden inline-flex items-center min-h-[24px] py-0.5 font-semibold text-[#2B3A4A] hover:text-[#9E3B2E] underline shrink-0"
            >
              Back to top ↑
            </a>
          </div>
        </footer>

        {/* Thumb-Friendly Mobile Bottom Navigation Bar (< md) */}
        <nav
          aria-label="Mobile navigation"
          className="print-hidden md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#DFD8CC] shadow-[0_-2px_10px_rgba(30,28,26,0.06)] pb-[env(safe-area-inset-bottom)]"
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
                    active ? 'text-[#9E3B2E]' : 'text-[#57524C] hover:text-[#1E1C1A]'
                  }`}
                >
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0 inset-x-3 h-0.5 rounded-full bg-[#9E3B2E]"
                    />
                  )}
                  <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-full">{mobileLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* Full-Screen Illustrated Story Reader Modal */}
        {storyReaderState && (
          <TabErrorBoundary
            resetKey={storyReaderState.story.id}
            title="Could not open this story"
            retryLabel="Retry story"
            onRetry={() => handleRetryLazy(storyReaderLazy)}
            onClose={closeStoryReader}
          >
            <Suspense key={`story-${lazyRetryTick}`} fallback={null}>
              <StoryReaderModal
                story={storyReaderState.story}
                stories={storyReaderState.stories}
                onNavigate={navigateStoryReader}
                onClose={closeStoryReader}
                onShowOnMap={handleJumpToMapLandmark}
                onSelectImage={openLightbox}
                isLightboxOpen={Boolean(lightboxState)}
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
            <Suspense key={`lightbox-${lazyRetryTick}`} fallback={null}>
              <LightboxModal
                item={lightboxState.item}
                items={lightboxState.items}
                onNavigate={navigateLightbox}
                onClose={closeLightbox}
              />
            </Suspense>
          </TabErrorBoundary>
        )}
      </div>
    </PrintModeContext>
  );
}
