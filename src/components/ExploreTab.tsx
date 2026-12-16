import {
  ArrowRight,
  BookOpen,
  ChevronDown,
  Clock,
  Compass,
  ExternalLink,
  Film,
  Footprints,
  Home,
  Image as ImageIcon,
  Map as MapIcon,
  MapPin,
  Navigation,
  Sparkles,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { GALLERY_ITEMS } from '../data/galleryData';
import { GUIDED_TOUR_STOPS, MAP_LANDMARKS, type MapLandmark } from '../data/mapData';
import { GALLERY_COUNT, HERO_GALLERY_ITEM, VIDEOS } from '../data/overviewData';
import { SOURCES } from '../data/sources';
import type { GalleryItem } from '../data/types';
import type { HouseSubTabId, TabId } from '../utils/hashState';
import {
  getWalkingDistanceFromHome,
  type WalkingDistanceInfo,
  type WalkingProximityBand,
} from '../utils/walkingDistance';
import { CitationList } from './CitationList';
import { ResponsivePicture } from './ResponsivePicture';

type ExploreTheme =
  | 'All'
  | 'Trains & Canals'
  | 'Parks & River'
  | 'Coal & Industry'
  | 'Wartime & Heritage'
  | 'Our Street';

type ProximityFilter = 'all' | WalkingProximityBand;

interface EnrichedLandmark {
  landmark: MapLandmark;
  walk: WalkingDistanceInfo;
  theme: Exclude<ExploreTheme, 'All'>;
  galleryItem: GalleryItem | null;
}

interface ExploreTabProps {
  onSelectTab: (tab: TabId) => void;
  onStartGuidedWalk: () => void;
  onJumpToMapLandmark: (landmarkId: string) => void;
  onSelectImage: (item: GalleryItem, items?: GalleryItem[]) => void;
}

const GALLERY_BY_FILE = new Map<string, GalleryItem>(
  GALLERY_ITEMS.map((item) => [item.file, item])
);

const PROXIMITY_FILTERS: { id: ProximityFilter; label: string }[] = [
  { id: 'all', label: 'All Walks' },
  { id: 'doorstep', label: 'Under 5 min' },
  { id: 'short', label: '5–10 min' },
  { id: 'adventure', label: '10+ min' },
];

const THEME_FILTERS: ExploreTheme[] = [
  'All',
  'Trains & Canals',
  'Parks & River',
  'Coal & Industry',
  'Wartime & Heritage',
  'Our Street',
];

function classifyLandmarkTheme(landmark: MapLandmark): Exclude<ExploreTheme, 'All'> {
  const hay =
    `${landmark.id} ${landmark.title} ${landmark.category} ${landmark.summary}`.toLowerCase();
  if (
    landmark.category === 'Terrace & Architecture' ||
    landmark.isTarget ||
    hay.includes('trent terrace') ||
    hay.includes('holdcroft')
  ) {
    return 'Our Street';
  }
  if (
    landmark.category === 'Geology & Mining' ||
    hay.includes('colliery') ||
    hay.includes('foundry') ||
    hay.includes('flint mill') ||
    hay.includes('mining') ||
    hay.includes('garage')
  ) {
    return 'Coal & Industry';
  }
  if (
    hay.includes('station') ||
    hay.includes('railway') ||
    hay.includes('canal') ||
    hay.includes('lift bridge') ||
    hay.includes('bus') ||
    hay.includes('junction')
  ) {
    return 'Trains & Canals';
  }
  if (
    hay.includes('bomb') ||
    hay.includes('gas') ||
    hay.includes('saw mills') ||
    hay.includes('hulton abbey') ||
    hay.includes('abbey lane')
  ) {
    return 'Wartime & Heritage';
  }
  return 'Parks & River';
}

const INITIAL_VISIBLE_COUNT = 12;

export default function ExploreTab({
  onSelectTab,
  onStartGuidedWalk,
  onJumpToMapLandmark,
  onSelectImage,
}: ExploreTabProps) {
  const [proximityFilter, setProximityFilter] = useState<ProximityFilter>('all');
  const [themeFilter, setThemeFilter] = useState<ExploreTheme>('All');
  const [showAllPlaces, setShowAllPlaces] = useState(false);
  const [showAllFilms, setShowAllFilms] = useState(false);

  const heroLandmark = useMemo(
    () => MAP_LANDMARKS.find((l) => l.id === 'bucknall-northwood-station') ?? MAP_LANDMARKS[0],
    []
  );
  const heroPhoto = GALLERY_BY_FILE.get(heroLandmark.imageFile) ?? HERO_GALLERY_ITEM;
  const heroWalk = useMemo(
    () => getWalkingDistanceFromHome(heroLandmark.lat, heroLandmark.lon),
    [heroLandmark]
  );

  const enrichedLandmarks = useMemo<EnrichedLandmark[]>(() => {
    return MAP_LANDMARKS.map((landmark) => ({
      landmark,
      walk: getWalkingDistanceFromHome(landmark.lat, landmark.lon),
      theme: classifyLandmarkTheme(landmark),
      galleryItem: GALLERY_BY_FILE.get(landmark.imageFile) ?? null,
    })).sort((a, b) => {
      // Show core landmarks and closer places first
      if (a.landmark.isCoreLandmark !== b.landmark.isCoreLandmark) {
        return a.landmark.isCoreLandmark ? -1 : 1;
      }
      return a.walk.meters - b.walk.meters;
    });
  }, []);

  const filteredLandmarks = useMemo(() => {
    return enrichedLandmarks.filter((entry) => {
      if (proximityFilter !== 'all' && entry.walk.band !== proximityFilter) return false;
      if (themeFilter !== 'All' && entry.theme !== themeFilter) return false;
      return true;
    });
  }, [enrichedLandmarks, proximityFilter, themeFilter]);

  const visibleLandmarks = showAllPlaces
    ? filteredLandmarks
    : filteredLandmarks.slice(0, INITIAL_VISIBLE_COUNT);

  const visibleGalleryContext = useMemo(
    () =>
      filteredLandmarks
        .map((e) => e.galleryItem)
        .filter((item): item is GalleryItem => Boolean(item)),
    [filteredLandmarks]
  );

  const visibleFilms = showAllFilms ? VIDEOS : VIDEOS.slice(0, 4);

  const houseShortcuts: { id: HouseSubTabId; label: string; detail: string }[] = [
    { id: 'overview', label: 'Overview & Audit', detail: 'Key facts & geology' },
    { id: 'terrace', label: '41-Bay Terrace', detail: 'Interactive diagram' },
    { id: 'residents', label: 'Residents', detail: '1911–1946 neighbours' },
    { id: 'prices', label: 'Sold Prices & EPCs', detail: '1995–2026 ledger' },
    { id: 'checklist', label: 'Research Checklist', detail: 'Archive next steps' },
  ];

  return (
    <div className="space-y-7 sm:space-y-9">
      {/* Photo-Forward Local History Hero */}
      <section className="bg-white rounded-2xl border border-[#DFD8CC] overflow-hidden shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 bg-[#1E1C1A] relative flex flex-col">
            <button
              type="button"
              onClick={() => onSelectImage(heroPhoto, GALLERY_ITEMS)}
              aria-label={`Inspect historic photograph: ${heroPhoto.caption}`}
              className="w-full relative group cursor-pointer focus-visible:outline-[#F7F4EE] focus-visible:outline-offset-[-3px]"
            >
              <ResponsivePicture
                file={heroPhoto.file}
                alt={heroPhoto.alt}
                variant={heroPhoto.variant}
                mode="responsive"
                sizes="(min-width: 1024px) 680px, 100vw"
                width={heroPhoto.variant?.width ?? 1280}
                height={heroPhoto.variant?.height ?? 850}
                decoding="sync"
                fetchPriority="high"
                pictureClassName="block w-full"
                className="w-full h-[220px] sm:h-[310px] lg:h-[360px] object-cover group-hover:opacity-95 transition-opacity"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#1E1C1A]/85 text-[#F7F4EE] text-xs font-mono-ref backdrop-blur-xs">
                <Footprints className="w-3.5 h-3.5 text-[#DFD8CC]" aria-hidden="true" />
                <span>{heroWalk.label} from home</span>
              </span>
            </button>
            <div className="px-4 py-2.5 bg-[#1E1C1A] text-[#DFD8CC] text-xs border-t border-white/10 flex items-center justify-between gap-2">
              <span className="truncate">
                <strong className="text-white">{heroLandmark.shortTitle}</strong> (
                {heroLandmark.era})
              </span>
              <span className="font-mono-ref text-[11px] shrink-0 text-[#EFEAE0]/80">
                Tap photo to zoom
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col justify-center gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#9E3B2E]/10 text-[#9E3B2E]">
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Bucknall · Leek Road · Hanley</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#1E1C1A] leading-tight">
                Local History Within Walking Distance
              </h2>
              <p className="text-sm sm:text-base text-[#57524C] leading-relaxed">
                Explore steam railways, coal pits, canal lift bridges, medieval abbey ruins, and
                historic photographs—all within an easy walk of <strong>962 Leek Road</strong>.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
              <button
                type="button"
                onClick={onStartGuidedWalk}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#9E3B2E] text-white hover:bg-[#7F2E24] text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer shadow-xs"
              >
                <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Start Guided Walk ({GUIDED_TOUR_STOPS.length} Stops)</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('map')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                <MapIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Open Historic Map</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Explore Destination Tiles */}
      <section aria-label="Quick ways to explore" className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onSelectTab('map')}
          className="text-left p-4 rounded-xl bg-white border border-control-border hover:border-[#9E3B2E] hover:bg-[#F7F4EE]/60 transition-colors cursor-pointer space-y-1.5 min-h-[88px]"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#2B3A4A]/10 text-[#2B3A4A]">
            <MapIcon className="w-5 h-5" aria-hidden="true" />
          </span>
          <p className="text-sm sm:text-base font-bold text-[#1E1C1A] leading-snug">Historic Map</p>
          <p className="text-xs text-[#57524C]">{MAP_LANDMARKS.length} places &amp; 1888 OS fade</p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('gallery')}
          className="text-left p-4 rounded-xl bg-white border border-control-border hover:border-[#9E3B2E] hover:bg-[#F7F4EE]/60 transition-colors cursor-pointer space-y-1.5 min-h-[88px]"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#9E3B2E]/10 text-[#9E3B2E]">
            <ImageIcon className="w-5 h-5" aria-hidden="true" />
          </span>
          <p className="text-sm sm:text-base font-bold text-[#1E1C1A] leading-snug">Old Pictures</p>
          <p className="text-xs text-[#57524C]">{GALLERY_COUNT} verified photos &amp; maps</p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('timeline')}
          className="text-left p-4 rounded-xl bg-white border border-control-border hover:border-[#9E3B2E] hover:bg-[#F7F4EE]/60 transition-colors cursor-pointer space-y-1.5 min-h-[88px]"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#B08434]/15 text-[#7C5A1E]">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </span>
          <p className="text-sm sm:text-base font-bold text-[#1E1C1A] leading-snug">Timeline</p>
          <p className="text-xs text-[#57524C]">Stories from 1066 to 2026</p>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('overview')}
          className="text-left p-4 rounded-xl bg-white border border-control-border hover:border-[#9E3B2E] hover:bg-[#F7F4EE]/60 transition-colors cursor-pointer space-y-1.5 min-h-[88px]"
        >
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#9E3B2E]/10 text-[#9E3B2E]">
            <Home className="w-5 h-5" aria-hidden="true" />
          </span>
          <p className="text-sm sm:text-base font-bold text-[#1E1C1A] leading-snug">Our House</p>
          <p className="text-xs text-[#57524C]">962 Leek Road &amp; 41 bays</p>
        </button>
      </section>

      {/* Places Within Walking Distance Showcase */}
      <section aria-labelledby="walking-places-heading" className="space-y-4">
        <div className="bg-white rounded-2xl border border-[#DFD8CC] p-4 sm:p-5 space-y-3.5 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-[#9E3B2E] mb-1">
                <Footprints className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Measured from 962 Leek Road</span>
              </div>
              <h2
                id="walking-places-heading"
                className="text-xl sm:text-2xl font-bold text-[#1E1C1A]"
              >
                Places Within Walking Distance
              </h2>
            </div>
            <p className="text-xs font-mono-ref text-[#57524C]" role="status" aria-live="polite">
              Showing {visibleLandmarks.length} of {filteredLandmarks.length} places
            </p>
          </div>

          {/* Walking Time Pills */}
          <div className="space-y-2">
            {/* biome-ignore lint/a11y/useSemanticElements: horizontally scrollable flex pill group uses ARIA group instead of fieldset */}
            <div
              className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5"
              role="group"
              aria-label="Filter places by walking time"
            >
              {PROXIMITY_FILTERS.map((filter) => {
                const active = proximityFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setProximityFilter(filter.id);
                      setShowAllPlaces(false);
                    }}
                    className={`shrink-0 px-3.5 py-2 min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                        : 'bg-[#F7F4EE] text-[#1E1C1A] border-control-border hover:bg-[#EFEAE0]'
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            {/* Theme Pills */}
            {/* biome-ignore lint/a11y/useSemanticElements: horizontally scrollable flex pill group uses ARIA group instead of fieldset */}
            <div
              className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5"
              role="group"
              aria-label="Filter places by theme"
            >
              {THEME_FILTERS.map((theme) => {
                const active = themeFilter === theme;
                return (
                  <button
                    key={theme}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setThemeFilter(theme);
                      setShowAllPlaces(false);
                    }}
                    className={`shrink-0 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                        : 'bg-[#EFEAE0]/80 text-[#57524C] border-control-border hover:bg-[#DFD8CC] hover:text-[#1E1C1A]'
                    }`}
                  >
                    {theme}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {filteredLandmarks.length === 0 ? (
          <div className="bg-white rounded-xl border border-control-border p-6 text-center space-y-3">
            <p className="text-sm text-[#57524C]">No mapped places match both filters right now.</p>
            <button
              type="button"
              onClick={() => {
                setProximityFilter('all');
                setThemeFilter('All');
              }}
              className="px-4 py-2 min-h-[44px] rounded-lg bg-[#9E3B2E] text-white text-sm font-semibold cursor-pointer hover:bg-[#7F2E24]"
            >
              Show all places
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleLandmarks.map(({ landmark, walk, theme, galleryItem }) => (
                <article
                  key={landmark.id}
                  className="bg-white rounded-2xl border border-[#DFD8CC] overflow-hidden shadow-xs flex flex-col hover:border-[#8C8377] transition-colors"
                >
                  {galleryItem && (
                    <button
                      type="button"
                      onClick={() => onSelectImage(galleryItem, visibleGalleryContext)}
                      aria-label={`View full photo of ${landmark.shortTitle}`}
                      className="block w-full relative bg-[#EFEAE0] group cursor-pointer focus-visible:outline-[#2B3A4A] focus-visible:outline-offset-[-2px]"
                    >
                      <ResponsivePicture
                        file={galleryItem.file}
                        alt={galleryItem.alt}
                        variant={galleryItem.variant}
                        mode="responsive"
                        sizes="(min-width: 1024px) 360px, (min-width: 640px) 48vw, 96vw"
                        width={galleryItem.variant?.width ?? 640}
                        height={galleryItem.variant?.height ?? 420}
                        loading="lazy"
                        decoding="async"
                        pictureClassName="block w-full"
                        className="w-full h-48 sm:h-52 object-cover group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transform-none"
                      />
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#1E1C1A]/85 text-[#F7F4EE] text-xs font-mono-ref shadow-xs">
                        <Footprints className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{walk.label}</span>
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-white/90 text-[#2B3A4A] text-[11px] font-mono-ref font-semibold">
                        {landmark.era}
                      </span>
                    </button>
                  )}

                  <div className="p-4 flex-1 flex flex-col gap-3">
                    <div className="space-y-1.5">
                      <span className="inline-block text-[11px] font-mono-ref uppercase tracking-wider px-2 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A]">
                        {theme}
                      </span>
                      <h3 className="text-lg font-bold text-[#1E1C1A] leading-snug">
                        {landmark.shortTitle}
                      </h3>
                      <p className="text-sm text-[#57524C] leading-relaxed">{landmark.summary}</p>
                    </div>

                    <div className="mt-auto pt-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onJumpToMapLandmark(landmark.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[#2B3A4A] text-white hover:bg-[#1E1C1A] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>See on Map</span>
                      </button>
                      {galleryItem && (
                        <button
                          type="button"
                          onClick={() => onSelectImage(galleryItem, visibleGalleryContext)}
                          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[#F7F4EE] text-[#1E1C1A] border border-control-border hover:bg-[#EFEAE0] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Zoom</span>
                        </button>
                      )}
                    </div>

                    {/* Tidy Collapsible Sources & Archival Metadata */}
                    <details className="pt-2 border-t border-[#DFD8CC]/80 text-xs">
                      <summary className="list-none flex items-center justify-between gap-2 text-[#57524C] hover:text-[#1E1C1A] font-mono-ref cursor-pointer py-1">
                        <span>Sources &amp; Grid Ref ({landmark.gridRef})</span>
                        <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      </summary>
                      <div className="pt-2 space-y-1.5">
                        <CitationList sourceIds={landmark.sourceIds} sources={SOURCES} compact />
                      </div>
                    </details>
                  </div>
                </article>
              ))}
            </div>

            {filteredLandmarks.length > INITIAL_VISIBLE_COUNT && (
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllPlaces((prev) => !prev)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-full bg-white text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] text-sm font-semibold cursor-pointer shadow-xs"
                >
                  <span>
                    {showAllPlaces
                      ? 'Show fewer places'
                      : `Show all ${filteredLandmarks.length} walking-distance places`}
                  </span>
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Dedicated "Our House: 962 Leek Road" Feature Banner */}
      <section
        aria-labelledby="our-house-callout-heading"
        className="bg-white rounded-2xl border border-[#DFD8CC] overflow-hidden shadow-xs"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-5 bg-[#2B3A4A] flex flex-col justify-center p-3">
            <button
              type="button"
              onClick={() => onSelectImage(HERO_GALLERY_ITEM, GALLERY_ITEMS)}
              aria-label={`Inspect facade photograph of 962 Leek Road: ${HERO_GALLERY_ITEM.caption}`}
              className="w-full cursor-pointer group rounded-lg overflow-hidden focus-visible:outline-[#F7F4EE]"
            >
              <ResponsivePicture
                file={HERO_GALLERY_ITEM.file}
                alt={HERO_GALLERY_ITEM.alt}
                variant={HERO_GALLERY_ITEM.variant}
                mode="responsive"
                sizes="(min-width: 1024px) 460px, 96vw"
                width={HERO_GALLERY_ITEM.variant?.width ?? 1280}
                height={HERO_GALLERY_ITEM.variant?.height ?? 712}
                loading="lazy"
                decoding="async"
                pictureClassName="block w-full"
                className="w-full h-auto object-contain rounded-lg group-hover:opacity-95 transition-opacity"
              />
            </button>
          </div>

          <div className="lg:col-span-7 p-5 sm:p-6 space-y-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#9E3B2E]/10 text-[#9E3B2E]">
                <Home className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Dedicated House Research</span>
              </span>
              <h2
                id="our-house-callout-heading"
                className="text-xl sm:text-2xl font-bold text-[#1E1C1A]"
              >
                Our House: 962 Leek Road (formerly Trent Terrace)
              </h2>
              <p className="text-sm text-[#57524C] leading-relaxed">
                Dive into the full house-history dossier: the 41-bay Edwardian terrace diagram,
                confirmed 1911–1946 neighbours, 31-year HM Land Registry sold prices, EPC records,
                and the offline archive checklist.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {houseShortcuts.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className="text-left px-3.5 py-2.5 min-h-[48px] rounded-xl bg-[#F7F4EE] border border-control-border hover:border-[#9E3B2E] hover:bg-[#EFEAE0] transition-colors cursor-pointer flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#1E1C1A] truncate">{item.label}</p>
                    <p className="text-[11px] text-[#57524C] truncate">{item.detail}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-[#9E3B2E] shrink-0" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Curated Archival & Local Films Strip */}
      <section
        aria-labelledby="explore-films-heading"
        className="bg-white rounded-2xl border border-[#DFD8CC] p-5 sm:p-6 space-y-4 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[#9E3B2E]">
            <Film className="w-5 h-5 shrink-0" aria-hidden="true" />
            <h2 id="explore-films-heading" className="text-xl font-bold text-[#1E1C1A]">
              Watch Local &amp; Archival Films ({VIDEOS.length})
            </h2>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-mono-ref text-[#57524C]">
            <Sparkles className="w-3.5 h-3.5 text-[#B08434]" aria-hidden="true" />
            <span>MACE / BFI &amp; Local Walkthroughs</span>
          </span>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleFilms.map((video) => (
            <li
              key={video.url}
              className="p-3.5 rounded-xl bg-[#F7F4EE] border border-[#DFD8CC] flex flex-col justify-between gap-2"
            >
              <div className="space-y-1">
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-[#2B3A4A] hover:text-[#9E3B2E] inline-flex items-start gap-1.5 leading-snug"
                >
                  <span>{video.title}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
                <p className="text-xs font-mono-ref text-[#9E3B2E]">{video.channel}</p>
                <p className="text-xs sm:text-sm text-[#57524C] leading-relaxed">
                  {video.description}
                </p>
              </div>
              <details className="text-xs pt-1 border-t border-[#DFD8CC]/70">
                <summary className="text-[#57524C] hover:text-[#1E1C1A] font-mono-ref cursor-pointer">
                  Source attribution
                </summary>
                <div className="pt-1.5">
                  <CitationList sourceIds={video.sourceIds} sources={SOURCES} compact />
                </div>
              </details>
            </li>
          ))}
        </ul>

        {VIDEOS.length > 4 && (
          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowAllFilms((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-full bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                {showAllFilms
                  ? 'Show fewer films'
                  : `Show all ${VIDEOS.length} archival & local films`}
              </span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
