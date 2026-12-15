import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import {
  Archive,
  BookOpen,
  Building2,
  Clock,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Map as MapIcon,
  MapPin,
  Pickaxe,
  Printer,
  TrendingUp,
  Users,
} from 'lucide-react';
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
import { ArchiveSearch } from './components/ArchiveSearch';
import { CitationList, PrintModeContext } from './components/CitationList';
import { EvidencePills } from './components/EvidencePills';
import { ResponsivePicture } from './components/ResponsivePicture';
import { TabErrorBoundary } from './components/TabErrorBoundary';
import { buildHashState, parseHashState, type TabId } from './utils/hashState';

const LightboxModal = lazy(() => import('./components/LightboxModal'));
const TimelineTab = lazy(() => import('./components/TimelineTab'));
const TerraceTab = lazy(() => import('./components/TerraceTab'));
const ResidentsTab = lazy(() => import('./components/ResidentsTab'));
const PricesTab = lazy(() => import('./components/PricesTab'));
const GalleryView = lazy(() => import('./components/GalleryView'));
const HistoricMapTab = lazy(() => import('./components/HistoricMapTab'));
const ChecklistTab = lazy(() => import('./components/ChecklistTab'));

const TABS: { id: TabId; label: string; fullTitle: string; icon: typeof BookOpen }[] = [
  { id: 'overview', label: 'Overview', fullTitle: 'Overview & Audit', icon: BookOpen },
  { id: 'timeline', label: 'Timeline', fullTitle: 'Timeline (1066–2026)', icon: Clock },
  { id: 'terrace', label: 'Terrace', fullTitle: 'Terrace & Architecture', icon: Building2 },
  { id: 'residents', label: 'Residents', fullTitle: 'Residents', icon: Users },
  { id: 'prices', label: 'Sold Prices', fullTitle: 'Sold Prices (1995–2026)', icon: TrendingUp },
  {
    id: 'gallery',
    label: `Gallery (${GALLERY_COUNT})`,
    fullTitle: `Archive Gallery (${GALLERY_COUNT} Images)`,
    icon: ImageIcon,
  },
  { id: 'map', label: 'Historic Map', fullTitle: 'Interactive Historic Map', icon: MapIcon },
  { id: 'checklist', label: 'Checklist', fullTitle: 'Archive Checklist', icon: Archive },
];

const HERO_SIZES = '(min-width: 1024px) 672px, 100vw';

const AUDIT_EVIDENCE_KEYS = ['audit_numbering', 'audit_os_sheet', 'audit_terrace_bays'] as const;

function TabLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-4 animate-pulse"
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
  const initialUrlState = useMemo(() => {
    if (typeof window === 'undefined') {
      return { tab: 'overview' as TabId, cat: 'All' as const, img: null };
    }
    return parseHashState(window.location.hash);
  }, []);

  const [activeTab, setActiveTab] = useState<TabId>(initialUrlState.tab);
  const [galleryCategory, setGalleryCategory] = useState<'All' | GalleryCategory>(
    initialUrlState.cat
  );
  const [lightboxState, setLightboxState] = useState<{
    item: GalleryItem;
    items?: GalleryItem[];
  } | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);

  const stickyNavRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const deepLinkRequestRef = useRef(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const resolveDeepLinkImage = useCallback((imgFile: string | null) => {
    const requestId = ++deepLinkRequestRef.current;
    if (!imgFile) {
      setLightboxState(null);
      return;
    }
    import('./data/galleryData')
      .then(({ GALLERY_ITEMS }) => {
        if (deepLinkRequestRef.current !== requestId) return;
        const found = GALLERY_ITEMS.find((entry) => entry.file === imgFile);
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

  const pushUrlHash = useCallback(
    (next: { tab: TabId; cat: 'All' | GalleryCategory; img: string | null }) => {
      if (typeof window === 'undefined') return;
      const nextHash = buildHashState(next);
      if (window.location.hash === nextHash) return;
      const targetUrl = nextHash || `${window.location.pathname}${window.location.search}`;
      window.history.pushState(null, '', targetUrl);
    },
    []
  );

  // Sync document title with active tab
  useEffect(() => {
    const activeTabMeta = TABS.find((t) => t.id === activeTab);
    if (activeTabMeta) {
      document.title = `962 Leek Road — ${activeTabMeta.fullTitle}`;
    }
  }, [activeTab]);

  // Listen to browser hashchange & popstate for back/forward and deep links
  useEffect(() => {
    const syncFromUrl = () => {
      const parsed = parseHashState(window.location.hash);
      setActiveTab(parsed.tab);
      setGalleryCategory(parsed.cat);
      resolveDeepLinkImage(parsed.img);
    };

    window.addEventListener('hashchange', syncFromUrl);
    window.addEventListener('popstate', syncFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncFromUrl);
      window.removeEventListener('popstate', syncFromUrl);
    };
  }, [resolveDeepLinkImage]);

  // Print dossier mode hooks
  useEffect(() => {
    const handleBeforePrint = () => setIsPrinting(true);
    const handleAfterPrint = () => setIsPrinting(false);
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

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

  // Horizontal scroll fade cues on sticky navigation bar
  const updateScrollFades = useCallback(() => {
    const el = navRef.current;
    if (!el) return;
    const overflow = el.scrollWidth > el.clientWidth + 1;
    setCanScrollLeft(overflow && el.scrollLeft > 4);
    setCanScrollRight(overflow && el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollFades();
    const el = navRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollFades, { passive: true });
    window.addEventListener('resize', updateScrollFades);
    return () => {
      el.removeEventListener('scroll', updateScrollFades);
      window.removeEventListener('resize', updateScrollFades);
    };
  }, [updateScrollFades]);

  // Center active tab smoothly when nav overflows on narrow viewports
  useEffect(() => {
    const navEl = navRef.current;
    const activeEl = tabRefs.current[activeTab];
    if (navEl && activeEl && navEl.scrollWidth > navEl.clientWidth + 1) {
      activeEl.scrollIntoView?.({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeTab]);

  const handleSelectTab = useCallback(
    (tab: TabId) => {
      setActiveTab(tab);
      pushUrlHash({
        tab,
        cat: galleryCategory,
        img: lightboxState?.item.file ?? null,
      });
    },
    [galleryCategory, lightboxState, pushUrlHash]
  );

  const handleGalleryCategoryChange = useCallback(
    (cat: 'All' | GalleryCategory) => {
      setGalleryCategory(cat);
      pushUrlHash({
        tab: activeTab,
        cat,
        img: lightboxState?.item.file ?? null,
      });
    },
    [activeTab, lightboxState, pushUrlHash]
  );

  const openLightbox = useCallback(
    (item: GalleryItem, items?: GalleryItem[]) => {
      deepLinkRequestRef.current += 1;
      setLightboxState({ item, items });
      pushUrlHash({
        tab: activeTab,
        cat: galleryCategory,
        img: item.file,
      });
    },
    [activeTab, galleryCategory, pushUrlHash]
  );

  const openOverviewEvidence = useCallback(
    (stub: OverviewEvidenceStub, stubs?: OverviewEvidenceStub[]) => {
      const requestId = ++deepLinkRequestRef.current;
      const groupFiles = stubs ? stubs.map((entry) => entry.file) : [stub.file];
      import('./data/galleryData')
        .then(({ GALLERY_ITEMS }) => {
          if (deepLinkRequestRef.current !== requestId) return;
          const byFile = new Map(GALLERY_ITEMS.map((entry) => [entry.file, entry]));
          const target = byFile.get(stub.file);
          if (!target) return;
          const groupItems = groupFiles
            .map((file) => byFile.get(file))
            .filter((entry): entry is GalleryItem => Boolean(entry));
          openLightbox(target, groupItems.length > 0 ? groupItems : GALLERY_ITEMS);
        })
        .catch(() => {
          // ignore load error
        });
    },
    [openLightbox]
  );

  const openSearchGalleryItem = useCallback(
    (item: GalleryItem) => {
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
      });
    },
    [activeTab, galleryCategory, pushUrlHash]
  );

  const closeLightbox = useCallback(() => {
    deepLinkRequestRef.current += 1;
    setLightboxState(null);
    pushUrlHash({
      tab: activeTab,
      cat: galleryCategory,
      img: null,
    });
  }, [activeTab, galleryCategory, pushUrlHash]);

  const handleOpenHeroLightbox = useCallback(() => {
    openLightbox(HERO_GALLERY_ITEM);
  }, [openLightbox]);

  const handleTabKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
      let nextIndex: number | null = null;
      if (event.key === 'ArrowRight') {
        nextIndex = (currentIndex + 1) % TABS.length;
      } else if (event.key === 'ArrowLeft') {
        nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
      } else if (event.key === 'Home') {
        nextIndex = 0;
      } else if (event.key === 'End') {
        nextIndex = TABS.length - 1;
      }

      if (nextIndex !== null) {
        event.preventDefault();
        const nextTab = TABS[nextIndex].id;
        handleSelectTab(nextTab);
        tabRefs.current[nextTab]?.focus();
      }
    },
    [handleSelectTab]
  );

  const renderOverviewContent = () => (
    <div className="space-y-8">
      <section className="grid grid-cols-1 lg:grid-cols-12 lg:items-start gap-6 bg-white rounded-xl border border-[#DFD8CC] overflow-hidden shadow-xs">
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
            Verified facade photograph showing 966, 964 and <strong>962 Leek Road</strong> (number plaque visible at right edge). Select to inspect full resolution &amp; provenance.
          </div>
        </div>

        <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-5">
          <div>
            <span className="inline-block text-xs font-mono-ref uppercase tracking-wider px-2.5 py-1 rounded bg-[#9E3B2E]/10 text-[#9E3B2E] mb-3">
              Deep Historical Edition · Dec 2026
            </span>
            <h2 className="text-2xl font-bold mb-2">Executive Headline</h2>
            <p className="prose-measure text-[#57524C]">
              The starting premise that <strong>962 Leek Road</strong> carried 900s numbering in the 1939 Register has been <strong>disproven</strong>. Stoke-on-Trent street-renaming schedules and {RESIDENT_SUMMARY.count} confirmed 1911–1946 resident records confirm the terrace was known as <strong>Trent Terrace</strong> (low mixed odd/even numbers spanning Nos. {RESIDENT_SUMMARY.minNo}–{RESIDENT_SUMMARY.maxNo}) until the <strong>early 1950s</strong>.
            </p>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#DFD8CC]">
            {KEY_FACTS.map((f) => (
              <div
                key={f.label}
                className="bg-[#F7F4EE] rounded-lg p-2.5 border border-[#DFD8CC]/70 space-y-1.5"
              >
                <dt className="text-xs uppercase tracking-wider text-[#57524C]">{f.label}</dt>
                <dd className="text-sm font-semibold text-[#1E1C1A]">{f.value}</dd>
                <dd>
                  <CitationList sourceIds={f.sourceIds} compact />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Research Audit Table */}
      <section className="bg-white rounded-xl border border-[#DFD8CC] p-6">
        <h2 className="text-xl font-bold mb-4">Research Audit: Original Brief vs Verified Reality</h2>
        <div className="space-y-3">
          {AUDIT_CORRECTIONS.map((row, idx) => {
            const evidenceKey = AUDIT_EVIDENCE_KEYS[idx];
            const evidenceItems = evidenceKey ? OVERVIEW_EVIDENCE_STUBS[evidenceKey] : [];
            return (
              <div
                key={row.premise}
                className="p-4 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] grid grid-cols-1 md:grid-cols-12 gap-3"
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#2B3A4A]">
            <Pickaxe className="w-5 h-5" aria-hidden="true" />
            <h2 className="text-xl font-bold">Geology, Mining &amp; Environmental Context</h2>
          </div>
          <p className="prose-measure text-[#57524C]">
            <strong>Bedrock:</strong> Pennine Middle Coal Measures (mudstone, siltstone, sandstone, 309.5–318 Ma) beneath Devensian glaciofluvial sand &amp; gravel and nearby River Trent alluvium (BGS).
          </p>
          <p className="prose-measure text-[#57524C]">
            <strong>Mining Remediation Authority (2026):</strong> No recorded mine entry at No. 962, but dense shafts lie east and west (Hanley &amp; Bucknall Colliery) and the terrace sits in a narrow gap between bands of probable shallow workings. A <strong>CON29M</strong> search is recommended before purchase or remortgage.
          </p>
          <p className="prose-measure text-[#57524C]">
            <strong>Flood &amp; Planning References:</strong> Inside/adjacent to Environment Agency Flood Warning Area <strong>033FWF3TRENT03</strong> (<em>River Trent at Abbey Hulton and Bucknall</em>); nearby land off Leek Road (0.31 ha) is logged on the Brownfield Land Register as ref <strong>61283</strong> (<code>2022-04-01</code>, <code>not-permissioned</code>, <em>Permission Expired</em>), superseding earlier site <strong>0363</strong>.
          </p>
          <div className="pt-2 border-t border-[#DFD8CC] space-y-2">
            <CitationList
              sourceIds={['bgs_geology', 'coal_authority_2026', 'ea_flood_warning', 'brownfield_61283', 'brownfield_0363']}
              compact
            />
            <EvidencePills
              items={OVERVIEW_EVIDENCE_STUBS.geology_mining}
              onSelectImage={openOverviewEvidence}
            />
          </div>
        </section>

        <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-3">
          <div className="flex items-center gap-2 text-[#9E3B2E]">
            <Film className="w-5 h-5" aria-hidden="true" />
            <h2 className="text-xl font-bold">Archival &amp; Local Films</h2>
          </div>
          <ul className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
            {VIDEOS.map((v) => (
              <li
                key={v.url}
                className="p-3 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] space-y-1"
              >
                <a
                  href={v.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-[#2B3A4A] hover:text-[#9E3B2E] inline-flex items-center gap-1"
                >
                  <span>{v.title}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
                <p className="text-xs font-mono-ref text-[#9E3B2E]">{v.channel}</p>
                <p className="text-sm text-[#57524C]">{v.description}</p>
                <div className="pt-1">
                  <CitationList sourceIds={v.sourceIds} compact />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );

  return (
    <PrintModeContext.Provider value={isPrinting}>
      <div id="top" className="min-h-screen bg-[#F7F4EE] text-[#1E1C1A] flex flex-col">
      {/* Skip to Main Content Link */}
      <a
        href="#main-content"
        className="print-hidden sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[#2B3A4A] focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Non-Sticky Editorial Masthead */}
      <header className="border-b border-[#DFD8CC] bg-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono-ref uppercase tracking-wider text-[#9E3B2E]">
                <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Bucknall / Hanley · Stoke-on-Trent · ST1 6AT</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1C1A]">
                962 Leek Road{' '}
                <span className="font-sans font-normal italic text-[#57524C]">
                  (formerly Trent Terrace)
                </span>
              </h1>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <ArchiveSearch
                onNavigateTab={handleSelectTab}
                onSelectGalleryItem={openSearchGalleryItem}
              />
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono-ref">
                <span className="px-2.5 py-1 rounded-full bg-[#EFEAE0] text-[#2B3A4A] border border-[#DFD8CC]">
                  OS Sheet XII.14
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#9E3B2E]/10 text-[#9E3B2E] border border-[#9E3B2E]/25">
                  {GALLERY_COUNT} Verified Images
                </span>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="print-hidden inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-[#F7F4EE] text-[#2B3A4A] border border-[#8C8377] hover:bg-[#2B3A4A] hover:text-white transition-colors cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Print Dossier</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Compact Sticky Navigation Bar */}
      <div
        ref={stickyNavRef}
        className="print-hidden sticky top-0 z-30 border-b border-surface-divider bg-white/95 backdrop-blur-md"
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
              className="flex items-center gap-1.5 w-max lg:w-full"
            >
              {TABS.map(({ id, label, fullTitle, icon: Icon }, index) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    ref={(el) => {
                      tabRefs.current[id] = el;
                    }}
                    id={`tab-${id}`}
                    role="tab"
                    type="button"
                    title={fullTitle}
                    aria-selected={active}
                    aria-controls={`panel-${id}`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => handleSelectTab(id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={`inline-flex items-center gap-1.5 shrink-0 min-h-[44px] px-3.5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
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

          {/* Conditional Horizontal Scroll Edge Fade Cues */}
          {canScrollLeft && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 bottom-0 w-10 bg-gradient-to-r from-white via-white/85 to-transparent"
            />
          )}
          {canScrollRight && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-0 top-0 bottom-0 w-10 bg-gradient-to-l from-white via-white/85 to-transparent"
            />
          )}
        </div>
      </div>

      {/* Main Content Landmark */}
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 focus:outline-none"
      >
        {isPrinting ? (
          <div className="space-y-8">
            <div className="print-section">{renderOverviewContent()}</div>
            <Suspense fallback={<TabLoadingFallback />}>
              <div className="print-section">
                <TimelineTab onSelectImage={openLightbox} />
              </div>
              <div className="print-section">
                <TerraceTab onSelectImage={openLightbox} />
              </div>
              <div className="print-section">
                <ResidentsTab onSelectImage={openLightbox} />
              </div>
              <div className="print-section">
                <PricesTab />
              </div>
              <div className="print-section">
                <GalleryView
                  category={galleryCategory}
                  onCategoryChange={handleGalleryCategoryChange}
                  onSelectImage={openLightbox}
                />
              </div>
              <div className="print-section">
                <HistoricMapTab
                  onSelectImage={openLightbox}
                  onJumpToGallery={() => handleSelectTab('gallery')}
                />
              </div>
              <div className="print-section">
                <ChecklistTab />
              </div>
            </Suspense>
          </div>
        ) : (
          <div
            role="tabpanel"
            id={`panel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
          >
            {activeTab === 'overview' && renderOverviewContent()}

            {activeTab !== 'overview' && (
              <TabErrorBoundary resetKey={activeTab}>
                <Suspense fallback={<TabLoadingFallback />}>
                  {activeTab === 'timeline' && <TimelineTab onSelectImage={openLightbox} />}
                  {activeTab === 'terrace' && <TerraceTab onSelectImage={openLightbox} />}
                  {activeTab === 'residents' && <ResidentsTab onSelectImage={openLightbox} />}
                  {activeTab === 'prices' && <PricesTab />}
                  {activeTab === 'gallery' && (
                    <GalleryView
                      category={galleryCategory}
                      onCategoryChange={handleGalleryCategoryChange}
                      onSelectImage={openLightbox}
                    />
                  )}
                  {activeTab === 'map' && (
                    <HistoricMapTab
                      onSelectImage={openLightbox}
                      onJumpToGallery={() => handleSelectTab('gallery')}
                    />
                  )}
                  {activeTab === 'checklist' && <ChecklistTab />}
                </Suspense>
              </TabErrorBoundary>
            )}
          </div>
        )}
      </main>

      {/* Archival Footer Landmark */}
      <footer className="border-t border-[#DFD8CC] bg-white mt-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#57524C]">
          <p className="font-mono-ref">
            Verified sources: Stoke-on-Trent City Archives · HM Land Registry · The National Archives · BGS · Mining Remediation Authority · OS Sheet XII.14 · ST1 6AT
          </p>
          <a
            href="#top"
            className="print-hidden font-mono-ref text-[#2B3A4A] hover:text-[#9E3B2E] underline shrink-0"
          >
            Back to top ↑
          </a>
        </div>
      </footer>

      {/* Accessible Native-Dialog Lightbox Modal (lazy-loaded on demand) */}
      {lightboxState && (
        <Suspense fallback={null}>
          <LightboxModal
            item={lightboxState.item}
            items={lightboxState.items}
            onNavigate={navigateLightbox}
            onClose={closeLightbox}
          />
        </Suspense>
      )}
      </div>
    </PrintModeContext.Provider>
  );
}
