import {
  ArrowRight,
  BookOpen,
  Compass,
  ExternalLink,
  Film,
  Footprints,
  Map as MapIcon,
  X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import exploreMediaJson from '../data/exploreMedia.json';
import {
  ENRICHED_LOCAL_STORIES,
  type EnrichedLocalStory,
  WALKING_ADVENTURES,
  type WalkingAdventureId,
} from '../data/localStories';
import { HERO_GALLERY_ITEM, VIDEOS } from '../data/overviewData';
import type { ImageVariant } from '../data/types';
import type { TabId } from '../utils/hashState';
import type { WalkingProximityBand } from '../utils/walkingDistance';
import { ResponsivePicture } from './ResponsivePicture';

interface ExploreMediaEntry {
  file: string;
  alt: string;
  variant: ImageVariant;
}

const EXPLORE_MEDIA = exploreMediaJson as Record<string, ExploreMediaEntry>;

type ProximityFilter = 'all' | WalkingProximityBand;

interface ExploreTabProps {
  onSelectTab: (tab: TabId) => void;
  onStartGuidedWalk: () => void;
  onJumpToMapLandmark: (landmarkId: string) => void;
  onOpenStory: (story: EnrichedLocalStory, storyList: readonly EnrichedLocalStory[]) => void;
}

const PROXIMITY_FILTERS: { id: ProximityFilter; label: string }[] = [
  { id: 'all', label: 'All walks' },
  { id: 'doorstep', label: 'Under 5 min' },
  { id: 'short', label: '5–10 min' },
  { id: 'adventure', label: '10+ min' },
];

export default function ExploreTab({ onSelectTab, onOpenStory }: ExploreTabProps) {
  const [selectedAdventure, setSelectedAdventure] = useState<WalkingAdventureId | null>(null);
  const [proximityFilter, setProximityFilter] = useState<ProximityFilter>('all');
  const [showAllFilms, setShowAllFilms] = useState(false);

  const featuredStory = ENRICHED_LOCAL_STORIES[0];
  const heroPhoto = EXPLORE_MEDIA[featuredStory.heroImageFile] ?? HERO_GALLERY_ITEM;

  const adventureCounts = useMemo(() => {
    const counts = new Map<WalkingAdventureId, number>();
    for (const story of ENRICHED_LOCAL_STORIES) {
      counts.set(story.adventureId, (counts.get(story.adventureId) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredStories = useMemo(() => {
    return ENRICHED_LOCAL_STORIES.filter((story) => {
      if (selectedAdventure && story.adventureId !== selectedAdventure) return false;
      if (proximityFilter !== 'all' && story.walk.band !== proximityFilter) return false;
      return true;
    });
  }, [selectedAdventure, proximityFilter]);

  const activeAdventureObj = selectedAdventure
    ? (WALKING_ADVENTURES.find((a) => a.id === selectedAdventure) ?? null)
    : null;

  const visibleFilms = showAllFilms ? VIDEOS : VIDEOS.slice(0, 4);

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Full-Bleed Immersive Museum-Guide Hero */}
      <section
        aria-label="Featured local history story walk"
        className="-mx-3.5 sm:mx-0 sm:rounded-3xl overflow-hidden relative bg-[#161412] shadow-md"
      >
        <div className="relative min-h-[420px] sm:min-h-[460px] lg:min-h-[500px] flex flex-col justify-end">
          <ResponsivePicture
            file={heroPhoto.file}
            alt={heroPhoto.alt}
            variant={heroPhoto.variant}
            mode="display"
            sizes="(min-width: 1200px) 1152px, 100vw"
            width={heroPhoto.variant?.width ?? 1280}
            height={heroPhoto.variant?.height ?? 850}
            decoding="sync"
            fetchPriority="high"
            pictureClassName="absolute inset-0 block w-full h-full"
            className="w-full h-full object-cover object-center"
          />

          {/* Rich Editorial Dark Gradient Scrim */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-linear-to-t from-[#141210] via-[#141210]/60 to-[#141210]/20"
          />

          <div className="relative z-10 p-5 sm:p-8 lg:p-10 max-w-2xl space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold backdrop-blur-sm border border-white/20">
                <Footprints className="w-3.5 h-3.5 text-[#F4D39E]" aria-hidden="true" />
                <span>{ENRICHED_LOCAL_STORIES.length} real stories on foot</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-[#9E3B2E] text-white text-xs font-semibold shadow-xs">
                {featuredStory.walk.shortLabel}
              </span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-white leading-[1.12] tracking-tight">
              Walks Through Time in Bucknall &amp; Hanley
            </h2>

            <p className="text-sm sm:text-base text-[#EAE4DA] leading-relaxed max-w-xl">
              Steam trains behind the gardens, a canal bridge that lifts into the air, medieval
              monks, glowing steel furnaces, and wartime secrets—all real stories within walking
              distance.
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenStory(featuredStory, ENRICHED_LOCAL_STORIES)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-2xl bg-[#9E3B2E] text-white hover:bg-[#B54638] text-sm font-semibold transition-colors cursor-pointer shadow-sm"
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Start a Story Walk</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectTab('map')}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 min-h-[48px] rounded-2xl bg-white/15 text-white border border-white/30 hover:bg-white/25 backdrop-blur-sm text-sm font-semibold transition-colors cursor-pointer"
              >
                <MapIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Open Time Travel Map</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Curated "Walking Adventures" Strip */}
      <section aria-labelledby="walking-adventures-heading" className="space-y-3.5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9E3B2E]">
              Choose a theme
            </p>
            <h2
              id="walking-adventures-heading"
              className="text-2xl sm:text-[1.7rem] font-bold text-[#1E1C1A] leading-tight"
            >
              Walking Adventures
            </h2>
          </div>
          {selectedAdventure && (
            <button
              type="button"
              onClick={() => setSelectedAdventure(null)}
              className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full bg-[#EFEAE0] text-[#1E1C1A] hover:bg-[#DFD8CC] text-xs font-semibold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All adventures</span>
            </button>
          )}
        </div>

        <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3.5 -mx-3.5 px-3.5 pb-1 md:mx-0 md:px-0 md:grid md:grid-cols-3 md:overflow-visible">
          {WALKING_ADVENTURES.map((adventure) => {
            const active = selectedAdventure === adventure.id;
            const photo = EXPLORE_MEDIA[adventure.heroImageFile];
            const count = adventureCounts.get(adventure.id) ?? 0;

            return (
              <button
                key={adventure.id}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  setSelectedAdventure((prev) => (prev === adventure.id ? null : adventure.id))
                }
                className={`snap-start shrink-0 w-[80vw] max-w-[300px] md:w-auto md:max-w-none text-left rounded-2xl overflow-hidden relative min-h-[176px] flex flex-col justify-end p-4 transition-all cursor-pointer group ${
                  active
                    ? 'ring-3 ring-[#9E3B2E] ring-offset-2 ring-offset-[#F7F4EE] shadow-md'
                    : 'shadow-xs hover:shadow-md'
                }`}
              >
                {photo && (
                  <ResponsivePicture
                    file={photo.file}
                    alt=""
                    variant={photo.variant}
                    mode="thumbnail"
                    sizes="(min-width: 768px) 380px, 80vw"
                    width={photo.variant?.width ?? 640}
                    height={photo.variant?.height ?? 420}
                    loading="lazy"
                    decoding="async"
                    pictureClassName="absolute inset-0 block w-full h-full"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transform-none"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-t from-black/85 via-black/45 to-black/15"
                />

                <div className="relative z-10 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold text-white shadow-xs"
                      style={{ backgroundColor: adventure.accentColor }}
                    >
                      <Compass className="w-3 h-3" aria-hidden="true" />
                      <span>{adventure.durationLabel}</span>
                    </span>
                    <span className="text-[11px] font-semibold text-white/90">{count} stories</span>
                  </div>
                  <h3 className="text-lg font-bold text-white leading-snug">{adventure.title}</h3>
                  <p className="text-xs text-white/85 leading-relaxed">{adventure.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Photo-Forward Local Stories Feed */}
      <section aria-labelledby="local-stories-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2
              id="local-stories-heading"
              className="text-2xl sm:text-[1.7rem] font-bold text-[#1E1C1A] leading-tight"
            >
              {activeAdventureObj ? activeAdventureObj.title : 'Stories Around Every Corner'}
            </h2>
            <p className="text-sm text-[#57524C] mt-0.5">
              {activeAdventureObj
                ? activeAdventureObj.description
                : 'Tap any story to read aloud, zoom into old photos, and see what to spot today.'}
            </p>
          </div>

          {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
          <div
            className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 pb-0.5 shrink-0"
            role="group"
            aria-label="Filter stories by walking time"
          >
            {PROXIMITY_FILTERS.map((filter) => {
              const active = proximityFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setProximityFilter(filter.id)}
                  className={`shrink-0 px-3.5 py-2 min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1E1C1A] text-white border-[#1E1C1A]'
                      : 'bg-white text-[#1E1C1A] border-[#D6CEC2] hover:bg-[#EFEAE0]'
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredStories.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#E5DEC9] p-8 text-center space-y-3">
            <p className="text-sm text-[#57524C]">
              No stories match that combination of adventure and walking time.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedAdventure(null);
                setProximityFilter('all');
              }}
              className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#9E3B2E] text-white text-sm font-semibold cursor-pointer hover:bg-[#7F2E24]"
            >
              Show all {ENRICHED_LOCAL_STORIES.length} stories
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredStories.map((story) => {
              const photo = EXPLORE_MEDIA[story.heroImageFile];
              return (
                <article
                  key={story.id}
                  className="bg-white rounded-2xl border border-[#E6DFD3] overflow-hidden shadow-xs hover:shadow-md hover:border-[#C8BEB0] transition-all flex flex-col group"
                >
                  <button
                    type="button"
                    onClick={() => onOpenStory(story, filteredStories)}
                    className="text-left flex-1 flex flex-col cursor-pointer focus-visible:outline-[#2B3A4A] focus-visible:outline-offset-[-2px]"
                  >
                    {photo && (
                      <div className="relative w-full aspect-[16/10] bg-[#1E1C1A] overflow-hidden">
                        <ResponsivePicture
                          file={photo.file}
                          alt={photo.alt}
                          variant={photo.variant}
                          mode="thumbnail"
                          sizes="(min-width: 1024px) 380px, (min-width: 640px) 48vw, 96vw"
                          width={photo.variant?.width ?? 640}
                          height={photo.variant?.height ?? 400}
                          loading="lazy"
                          decoding="async"
                          pictureClassName="block w-full h-full"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transform-none"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-black/70 to-transparent"
                        />
                        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 text-white text-xs font-semibold backdrop-blur-xs">
                          <Footprints className="w-3.5 h-3.5 text-[#F4D39E]" aria-hidden="true" />
                          <span>{story.walk.shortLabel}</span>
                        </span>
                        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-white/90 text-[#1E1C1A] text-[11px] font-semibold">
                          {story.era}
                        </span>
                      </div>
                    )}

                    <div className="p-4 sm:p-5 flex-1 flex flex-col gap-2">
                      <h3 className="text-xl font-bold text-[#1E1C1A] leading-snug group-hover:text-[#9E3B2E] transition-colors">
                        {story.title}
                      </h3>
                      <p className="text-sm text-[#57524C] leading-relaxed line-clamp-2">
                        {story.hook}
                      </p>
                      <div className="mt-auto pt-3 flex items-center justify-between text-xs font-semibold text-[#9E3B2E]">
                        <span>Read story</span>
                        <ArrowRight
                          className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Curated Archival & Local Films Strip */}
      <section
        aria-labelledby="explore-films-heading"
        className="bg-white rounded-3xl border border-[#E6DFD3] p-5 sm:p-6 space-y-4 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[#9E3B2E]/10 text-[#9E3B2E]">
              <Film className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="explore-films-heading"
                className="text-xl font-bold text-[#1E1C1A] leading-tight"
              >
                Watch Local &amp; Archive Films
              </h2>
              <p className="text-xs text-[#57524C]">
                Vintage Potteries newsreels and local walking tours ({VIDEOS.length} films)
              </p>
            </div>
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {visibleFilms.map((video) => (
            <li
              key={video.url}
              className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E6DFD3] hover:border-[#C8BEB0] transition-colors flex flex-col justify-between gap-2"
            >
              <div className="space-y-1">
                <a
                  href={video.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-semibold text-[#1E1C1A] hover:text-[#9E3B2E] inline-flex items-start gap-1.5 leading-snug"
                >
                  <span>{video.title}</span>
                  <ExternalLink
                    className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#9E3B2E]"
                    aria-hidden="true"
                  />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
                <p className="text-xs font-medium text-[#9E3B2E]">{video.channel}</p>
                <p className="text-xs sm:text-sm text-[#57524C] leading-relaxed">
                  {video.description}
                </p>
              </div>
            </li>
          ))}
        </ul>

        {VIDEOS.length > 4 && (
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={() => setShowAllFilms((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-full bg-[#FAF8F4] text-[#1E1C1A] border border-control-border hover:bg-[#EFEAE0] text-xs font-semibold cursor-pointer"
            >
              <span>{showAllFilms ? 'Show fewer films' : `Show all ${VIDEOS.length} films`}</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
