import { lazy, Suspense, useCallback, useState } from 'react';
import {
  Archive,
  BookOpen,
  Building2,
  Clock,
  ExternalLink,
  Film,
  Image as ImageIcon,
  MapPin,
  Pickaxe,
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
import type { GalleryItem } from './data/types';
import { CitationList } from './components/CitationList';
import { LightboxModal } from './components/LightboxModal';
import { ResponsivePicture } from './components/ResponsivePicture';
import { TabErrorBoundary } from './components/TabErrorBoundary';

const TimelineTab = lazy(() => import('./components/TimelineTab'));
const TerraceTab = lazy(() => import('./components/TerraceTab'));
const ResidentsTab = lazy(() => import('./components/ResidentsTab'));
const PricesTab = lazy(() => import('./components/PricesTab'));
const GalleryView = lazy(() => import('./components/GalleryView'));
const ChecklistTab = lazy(() => import('./components/ChecklistTab'));

type TabId = 'overview' | 'timeline' | 'terrace' | 'residents' | 'prices' | 'gallery' | 'checklist';

const TABS: { id: TabId; label: string; icon: typeof BookOpen }[] = [
  { id: 'overview', label: 'Overview & Audit', icon: BookOpen },
  { id: 'timeline', label: 'Timeline (1066–2026)', icon: Clock },
  { id: 'terrace', label: 'Terrace & Architecture', icon: Building2 },
  { id: 'residents', label: 'Residents', icon: Users },
  { id: 'prices', label: 'Sold Prices', icon: TrendingUp },
  { id: 'gallery', label: `Archive Gallery (${GALLERY_COUNT})`, icon: ImageIcon },
  { id: 'checklist', label: 'Archive Checklist', icon: Archive },
];

const HERO_SIZES = '(min-width: 1024px) 672px, 100vw';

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
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [lightboxState, setLightboxState] = useState<{
    item: GalleryItem;
    items?: GalleryItem[];
  } | null>(null);

  const openLightbox = useCallback((item: GalleryItem, items?: GalleryItem[]) => {
    setLightboxState({ item, items });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightboxState(null);
  }, []);

  const handleOpenHeroLightbox = useCallback(() => {
    setLightboxState({ item: HERO_GALLERY_ITEM });
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F4EE] text-[#1E1C1A]">
      {/* Top Heritage Header */}
      <header className="border-b border-[#DFD8CC] bg-[#FFFFFF]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 text-xs font-mono-ref uppercase tracking-wider text-[#9E3B2E]">
                <MapPin className="w-3.5 h-3.5" />
                <span>Bucknall / Hanley · Stoke-on-Trent · ST1 6AT</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1C1A]">
                962 Leek Road <span className="font-normal italic text-[#57524C]">(formerly Trent Terrace)</span>
              </h1>
            </div>
            <div className="flex items-center gap-2 text-xs font-mono-ref">
              <span className="px-2.5 py-1 rounded-full bg-[#EFEAE0] text-[#2B3A4A] border border-[#DFD8CC]">
                OS Sheet XII.14
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#9E3B2E]/10 text-[#9E3B2E] border border-[#9E3B2E]/25">
                {GALLERY_COUNT} Verified Images
              </span>
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto pb-2 -mb-px" aria-label="Archive sections">
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#9E3B2E] text-white'
                      : 'text-[#57524C] hover:bg-[#EFEAE0] hover:text-[#1E1C1A]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* OVERVIEW TAB (synchronously loaded in entry chunk) */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white rounded-xl border border-[#DFD8CC] overflow-hidden shadow-xs">
              <div className="lg:col-span-7 relative bg-[#2B3A4A]">
                <ResponsivePicture
                  file={HERO_GALLERY_ITEM.file}
                  alt="Facade of 966, 964 and 962 Leek Road with 962 plaque visible"
                  variant={HERO_GALLERY_ITEM.variant}
                  mode="responsive"
                  sizes={HERO_SIZES}
                  width={HERO_GALLERY_ITEM.variant?.width ?? 1280}
                  height={HERO_GALLERY_ITEM.variant?.height ?? 712}
                  decoding="sync"
                  fetchPriority="high"
                  pictureClassName="block w-full h-full"
                  className="w-full h-full min-h-[280px] object-cover cursor-pointer"
                  onClick={handleOpenHeroLightbox}
                />
                <div className="absolute bottom-3 left-3 right-3 bg-[#1E1C1A]/80 text-white text-xs px-3 py-2 rounded-lg backdrop-blur-xs">
                  Verified facade photograph showing 966, 964 and <strong>962 Leek Road</strong> (number plaque visible at right edge). Click to inspect full resolution &amp; provenance.
                </div>
              </div>
              <div className="lg:col-span-5 p-6 flex flex-col justify-between gap-5">
                <div>
                  <span className="inline-block text-xs font-mono-ref uppercase tracking-wider px-2.5 py-1 rounded bg-[#9E3B2E]/10 text-[#9E3B2E] mb-3">
                    Deep Historical Edition · Dec 2026
                  </span>
                  <h2 className="text-2xl font-bold mb-2">Executive Headline</h2>
                  <p className="text-sm text-[#57524C] leading-relaxed">
                    The starting premise that <strong>962 Leek Road</strong> carried 900s numbering in the 1939 Register has been <strong>disproven</strong>. Stoke-on-Trent street-renaming schedules and {RESIDENT_SUMMARY.count} confirmed 1911–1946 resident records confirm the terrace was known as <strong>Trent Terrace</strong> (low mixed odd/even numbers spanning Nos. {RESIDENT_SUMMARY.minNo}–{RESIDENT_SUMMARY.maxNo}) until the <strong>early 1950s</strong>.
                  </p>
                </div>

                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[#DFD8CC]">
                  {KEY_FACTS.map((f) => (
                    <div key={f.label} className="bg-[#F7F4EE] rounded-lg p-2.5 border border-[#DFD8CC]/70 space-y-1.5">
                      <dt className="text-[11px] uppercase tracking-wider text-[#57524C]">{f.label}</dt>
                      <dd className="text-xs font-semibold text-[#1E1C1A]">{f.value}</dd>
                      <div>
                        <CitationList sourceIds={f.sourceIds} compact />
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            {/* Research Audit Table */}
            <section className="bg-white rounded-xl border border-[#DFD8CC] p-6">
              <h2 className="text-xl font-bold mb-4">Research Audit: Original Brief vs Verified Reality</h2>
              <div className="space-y-3">
                {AUDIT_CORRECTIONS.map((row) => (
                  <div
                    key={row.premise}
                    className="p-4 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] grid grid-cols-1 md:grid-cols-12 gap-3"
                  >
                    <div className="md:col-span-4">
                      <span className="inline-block text-[11px] font-mono-ref uppercase px-2 py-0.5 rounded bg-[#9E3B2E] text-white mb-1.5">
                        {row.verdict}
                      </span>
                      <p className="text-sm font-semibold">{row.premise}</p>
                    </div>
                    <div className="md:col-span-8 space-y-2">
                      <p className="text-sm text-[#57524C] leading-relaxed">{row.reality}</p>
                      <CitationList sourceIds={row.sourceIds} compact />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Ground, Geology, Environment & Videos */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#2B3A4A]">
                  <Pickaxe className="w-5 h-5" />
                  <h2 className="text-xl font-bold">Geology, Mining &amp; Environmental Context</h2>
                </div>
                <p className="text-sm text-[#57524C] leading-relaxed">
                  <strong>Bedrock:</strong> Pennine Middle Coal Measures (mudstone, siltstone, sandstone, 309.5–318 Ma) beneath Devensian glaciofluvial sand &amp; gravel and nearby River Trent alluvium (BGS).
                </p>
                <p className="text-sm text-[#57524C] leading-relaxed">
                  <strong>Mining Remediation Authority (2026):</strong> No recorded mine entry at No. 962, but dense shafts lie east and west (Hanley &amp; Bucknall Colliery) and the terrace sits in a narrow gap between bands of probable shallow workings. A <strong>CON29M</strong> search is recommended before purchase or remortgage.
                </p>
                <p className="text-sm text-[#57524C] leading-relaxed">
                  <strong>Flood &amp; Planning References:</strong> Inside/adjacent to Environment Agency Flood Warning Area <strong>033FWF3TRENT03</strong> (<em>River Trent at Abbey Hulton and Bucknall</em>); nearby land off Leek Road is logged as Brownfield Land Register Site <strong>0363</strong> (0.31 ha).
                </p>
                <div className="pt-2 border-t border-[#DFD8CC]">
                  <CitationList
                    sourceIds={['bgs_geology', 'coal_authority_2026', 'ea_flood_warning', 'brownfield_0363']}
                    compact
                  />
                </div>
              </section>

              <section className="bg-white rounded-xl border border-[#DFD8CC] p-6 space-y-3">
                <div className="flex items-center gap-2 text-[#9E3B2E]">
                  <Film className="w-5 h-5" />
                  <h2 className="text-xl font-bold">Archival &amp; Local Films</h2>
                </div>
                <ul className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {VIDEOS.map((v) => (
                    <li key={v.url} className="p-3 rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] space-y-1">
                      <a
                        href={v.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-semibold text-[#2B3A4A] hover:text-[#9E3B2E] inline-flex items-center gap-1"
                      >
                        {v.title}
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                      <p className="text-[11px] font-mono-ref text-[#9E3B2E]">{v.channel}</p>
                      <p className="text-xs text-[#57524C]">{v.description}</p>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        )}

        {/* LAZY-LOADED NON-DEFAULT TABS */}
        {activeTab !== 'overview' && (
          <TabErrorBoundary resetKey={activeTab}>
            <Suspense fallback={<TabLoadingFallback />}>
              {activeTab === 'timeline' && <TimelineTab />}
              {activeTab === 'terrace' && <TerraceTab />}
              {activeTab === 'residents' && <ResidentsTab />}
              {activeTab === 'prices' && <PricesTab />}
              {activeTab === 'gallery' && <GalleryView onSelectImage={openLightbox} />}
              {activeTab === 'checklist' && <ChecklistTab />}
            </Suspense>
          </TabErrorBoundary>
        )}
      </main>

      {/* Isolated Memoized Lightbox Modal */}
      <LightboxModal
        item={lightboxState?.item ?? null}
        items={lightboxState?.items}
        onClose={closeLightbox}
      />
    </div>
  );
}
