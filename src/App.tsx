import {
  Archive,
  BookOpen,
  Building2,
  Clock,
  Compass,
  Home,
  Image as ImageIcon,
  Map as MapIcon,
  Printer,
  Search,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibleTabList } from './components/AccessibleTabList';
import { ArchiveSearch } from './components/ArchiveSearch';
import ExploreTab from './components/ExploreTab';
import { HorizontalScrollStrip } from './components/HorizontalScrollStrip';
import { PrintModeContext } from './components/PrintModeContext';
import { TabErrorBoundary } from './components/TabErrorBoundary';
import {
  getStorySummariesForAdventure,
  getStorySummaryById,
  LOCAL_STORY_SUMMARIES,
  type WalkingAdventureId,
} from './data/localStoriesIndex';
import { GALLERY_COUNT } from './data/overviewData';
import type { GalleryCategory, GalleryItem } from './data/types';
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
import { createRetryableLazy } from './utils/retryableLazy';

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
const loadChecklistTab = () => import('./components/ChecklistTab');

export const PRINT_TAB_LOADERS = [
  loadOverviewTab,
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
const overviewLazy = createRetryableLazy(loadOverviewTab);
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
        story: null,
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
  const [selectedExploreAdventure, setSelectedExploreAdventure] =
    useState<WalkingAdventureId | null>(null);
  const [autoStartMapTour, setAutoStartMapTour] = useState(false);
  const [activeMapTrailId, setActiveMapTrailId] = useState<WalkingAdventureId | null>(null);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchFocusTrigger, setSearchFocusTrigger] = useState(0);
  const [isDesktopViewport, setIsDesktopViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return true;
    return window.matchMedia('(min-width: 768px)').matches;
  });
  const [lightboxState, setLightboxState] = useState<{
    item: GalleryItem;
    items?: GalleryItem[];
  } | null>(null);
  const [storyReaderState, setStoryReaderState] = useState<{
    storyId: string;
    storyIds: readonly string[];
  } | null>(() => resolveStoryIdsForHash(initialUrlState.story));
  const [isPrinting, setIsPrinting] = useState(false);
  const [isPreparingPrint, setIsPreparingPrint] = useState(false);
  const [lazyRetryTick, setLazyRetryTick] = useState(0);

  const handleRetryLazy = useCallback((handle: { retry: () => void }) => {
    handle.retry();
    setLazyRetryTick((n) => n + 1);
  }, []);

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
  const ChecklistTab = checklistLazy.getComponent();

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

  const activePrimaryNav = getPrimaryNavId(activeTab);
  const activeHouseSubTab = getHouseSubTab(activeTab);
  const showingHouse = isHouseTab(activeTab);
  const activePrimaryTabObj =
    PRIMARY_TABS.find((t) => t.id === activePrimaryNav) ?? PRIMARY_TABS[0];

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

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

  // Ensure Ctrl+K / Cmd+K expands mobile search only when focus is not in an editable field
  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target?.isContentEditable
        ) {
          return;
        }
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

  const resolveDeepLinkImage = useCallback((imgFile: string | null) => {
    const requestId = ++deepLinkRequestRef.current;
    if (!imgFile) {
      setLightboxState(null);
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

  const resolveDeepLinkStory = useCallback((storyId: string | null | undefined) => {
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
      resolveDeepLinkStory(parsed.story);
      resolveDeepLinkImage(parsed.img);
    };

    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, [resolveDeepLinkImage, resolveDeepLinkStory]);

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
        story: storyReaderState?.storyId ?? null,
        item: null,
        q: null,
        bay: resolvedTab === 'terrace' ? selectedBay : null,
      });
    },
    [galleryCategory, lastHouseSubTab, lightboxState, storyReaderState, selectedBay, pushUrlHash]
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
        story: storyReaderState?.storyId ?? null,
        item: focusedItemId,
        q: trimmed,
        bay: activeTab === 'terrace' ? selectedBay : null,
      });
    },
    [
      activeTab,
      galleryCategory,
      lightboxState,
      storyReaderState,
      focusedItemId,
      selectedBay,
      replaceUrlHash,
    ]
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
        const trailIds = getStorySummariesForAdventure(hit.story.adventureId).map((s) => s.id);
        setActiveTab('explore');
        setFocusedItemId(null);
        setSectionQuery(null);
        setStoryReaderState({
          storyId: hit.story.id,
          storyIds: trailIds.length > 0 ? trailIds : [hit.story.id],
        });
        pushUrlHash({
          tab: 'explore',
          cat: galleryCategory,
          img: null,
          story: hit.story.id,
          item: null,
          q: null,
        });
        return;
      }

      if (hit.adventureId) {
        setActiveTab('explore');
        setSelectedExploreAdventure(hit.adventureId);
        setFocusedItemId(null);
        setSectionQuery(null);
        setFocusRequestNonce((n) => n + 1);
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

      const targetItemId = hit.focusTargetId ?? hit.id;
      setActiveTab(hit.tab);
      setFocusedItemId(targetItemId);
      setFocusRequestNonce((n) => n + 1);
      setSectionQuery(null);
      pushUrlHash({
        tab: hit.tab,
        cat: galleryCategory,
        img: null,
        item: targetItemId,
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
    setSearchFocusTrigger((n) => n + 1);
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
        story: storyReaderState?.storyId ?? null,
        item: focusedItemId,
        q: sectionQuery,
        map: nextMap,
      });
    },
    [
      activeTab,
      galleryCategory,
      lightboxState,
      storyReaderState,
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
        story: storyReaderState?.storyId ?? null,
        item: focusedItemId,
        q: sectionQuery,
      });
    },
    [activeTab, galleryCategory, storyReaderState, focusedItemId, sectionQuery, pushUrlHash]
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
        story: storyReaderState?.storyId ?? null,
        item: focusedItemId,
        q: sectionQuery,
      });
    },
    [activeTab, galleryCategory, storyReaderState, focusedItemId, sectionQuery, pushUrlHash]
  );

  const closeLightbox = useCallback(() => {
    deepLinkRequestRef.current += 1;
    setLightboxState(null);
    pushUrlHash({
      tab: activeTab,
      cat: galleryCategory,
      img: null,
      story: storyReaderState?.storyId ?? null,
      item: focusedItemId,
      q: sectionQuery,
    });
  }, [activeTab, galleryCategory, storyReaderState, focusedItemId, sectionQuery, pushUrlHash]);

  const openStoryReader = useCallback(
    (storyOrId: string | { id: string }, listOrIds: readonly (string | { id: string })[]) => {
      const storyId = typeof storyOrId === 'string' ? storyOrId : storyOrId.id;
      const storyIds = listOrIds.map((entry) => (typeof entry === 'string' ? entry : entry.id));
      setStoryReaderState({
        storyId,
        storyIds: storyIds.length > 0 ? storyIds : [storyId],
      });
      pushUrlHash({
        tab: activeTab,
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
        story: storyId,
        item: focusedItemId,
        q: sectionQuery,
      });
    },
    [activeTab, galleryCategory, lightboxState, focusedItemId, sectionQuery, pushUrlHash]
  );

  const navigateStoryReaderId = useCallback(
    (storyId: string) => {
      setStoryReaderState((prev) =>
        prev ? { ...prev, storyId } : { storyId, storyIds: [storyId] }
      );
      replaceUrlHash({
        tab: activeTab,
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
        story: storyId,
        item: focusedItemId,
        q: sectionQuery,
      });
    },
    [activeTab, galleryCategory, lightboxState, focusedItemId, sectionQuery, replaceUrlHash]
  );

  const closeStoryReader = useCallback(() => {
    setStoryReaderState(null);
    pushUrlHash({
      tab: activeTab,
      cat: galleryCategory,
      img: lightboxState?.item.file ?? null,
      story: null,
      item: focusedItemId,
      q: sectionQuery,
    });
  }, [activeTab, galleryCategory, lightboxState, focusedItemId, sectionQuery, pushUrlHash]);

  const renderActiveHouseSubTabContent = () => (
    <TabErrorBoundary
      resetKey={activeTab}
      onRetry={() => {
        if (activeTab === 'overview' || activeTab === 'house') handleRetryLazy(overviewLazy);
        else if (activeTab === 'terrace') handleRetryLazy(terraceLazy);
        else if (activeTab === 'residents') handleRetryLazy(residentsLazy);
        else if (activeTab === 'prices') handleRetryLazy(pricesLazy);
        else if (activeTab === 'checklist') handleRetryLazy(checklistLazy);
      }}
    >
      <Suspense key={`${activeTab}-${lazyRetryTick}`} fallback={<TabLoadingFallback />}>
        {(activeTab === 'overview' || activeTab === 'house') && (
          <OverviewTab
            onSelectImage={openLightbox}
            focusedItemId={focusedItemId}
            focusRequestNonce={focusRequestNonce}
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
        <header className="relative z-40 border-b border-[#E6DFD3] bg-white/95 backdrop-blur-sm">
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
                      ? 'bg-[#9E3B2E] text-white shadow-xs'
                      : 'bg-[#F7F4EE]/85 text-[#57524C] border border-control-border hover:bg-[#EFEAE0] hover:text-[#1E1C1A]'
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
          {isPrinting ? (
            <div className="space-y-8">
              <div className="print-section">
                <TabErrorBoundary
                  resetKey="print-overview"
                  onRetry={() => handleRetryLazy(overviewLazy)}
                >
                  <Suspense
                    key={`print-overview-${lazyRetryTick}`}
                    fallback={<TabLoadingFallback />}
                  >
                    <OverviewTab onSelectImage={openLightbox} isPrinting />
                  </Suspense>
                </TabErrorBoundary>
              </div>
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
              aria-labelledby={isDesktopViewport ? `tab-${activePrimaryNav}` : undefined}
              aria-label={isDesktopViewport ? undefined : activePrimaryTabObj.label}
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

                  <HorizontalScrollStrip
                    activeKey={activeHouseSubTab}
                    surfaceColor="#FFFFFF"
                    nudgeLabel="Our House sections"
                  >
                    <AccessibleTabList
                      items={HOUSE_SUB_TABS}
                      activeId={activeHouseSubTab}
                      onSelect={handleSelectTab}
                      ariaLabel="Our House sections"
                      idPrefix="house-tab-"
                      panelIdPrefix="house-panel-"
                      tabRefs={houseSubTabRefs}
                      className="flex flex-nowrap sm:flex-wrap gap-1.5 pb-0.5 w-max sm:w-auto"
                      getTabClassName={(active) =>
                        `inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2B3A4A] text-white shadow-xs'
                            : 'bg-[#F7F4EE] text-[#57524C] border border-control-border hover:bg-[#EFEAE0] hover:text-[#1E1C1A]'
                        }`
                      }
                      renderTabContent={(item) => {
                        const fullItem = HOUSE_SUB_TABS.find((t) => t.id === item.id);
                        const Icon = fullItem?.icon ?? BookOpen;
                        return (
                          <>
                            <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{item.label}</span>
                          </>
                        );
                      }}
                    />
                  </HorizontalScrollStrip>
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
                      initialQuery={sectionQuery}
                      onQueryChange={handleSectionQueryChange}
                      focusRequestNonce={focusRequestNonce}
                      initialAdventureId={selectedExploreAdventure}
                    />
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
                            sortOrder={gallerySort}
                            onSortOrderChange={handleGallerySortChange}
                            licenceTier={galleryLicence}
                            onLicenceTierChange={handleGalleryLicenceChange}
                            geoOnly={galleryGeoOnly}
                            onGeoOnlyChange={handleGalleryGeoOnlyChange}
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
          ref={mobileBottomNavRef}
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
            resetKey={storyReaderState.storyId}
            title="Could not open this story"
            retryLabel="Retry story"
            onRetry={() => handleRetryLazy(storyReaderLazy)}
            onClose={closeStoryReader}
          >
            <Suspense key={`story-${lazyRetryTick}`} fallback={null}>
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
