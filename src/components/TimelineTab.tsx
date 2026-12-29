import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  Columns2,
  Footprints,
  Layers,
  LinkHorizontal,
  List,
  MapPin,
  X,
} from 'lucide-react';
import { memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { findComparisonIdsForLandmark, getComparisonPairLabel } from '../data/comparisonPairsIndex';
import { TIMELINE_EVIDENCE } from '../data/evidenceLinkFiles';
import { LANDMARK_INDEX_BY_ID, type LandmarkIndexEntry } from '../data/landmarkIndex';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import type { SourceId } from '../data/sources';
import { TIMELINE } from '../data/timelineData';
import { loadTimelineEraPlates, TIMELINE_CORE_PLATES_BY_FILE } from '../data/timelinePlatesShards';
import {
  resolveTimelineMapHandoff,
  TIMELINE_SPATIAL_LAYERS,
  type TimelineEraFilter,
} from '../data/timelineSpatialLayers';
import { type GalleryItem, TIMELINE_ERAS, type TimelineEvent } from '../data/types';
import { useCopyFeedback } from '../hooks/useCopyFeedback';
import { useCssHeightVar } from '../hooks/useCssHeightVar';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { useTabSearchQuerySync } from '../hooks/useTabSearchQuerySync';
import { buildArchivePermalink } from '../utils/citationFormat';
import { getExploreMediaEntry } from '../utils/exploreMedia';
import { buildHashState, type MapUrlParams } from '../utils/hashState';
import { hydrateImageVariant, type RawImageVariantEntry } from '../utils/imageVariantHydration';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { prefersReducedMotion } from '../utils/motion';
import { DISCLOSURE_REVEAL_CLASS } from '../utils/overlayPrimitives';
import { getTimelineRecordId } from '../utils/recordIds';
import { matchesTimelineQuery, normalizeQuery } from '../utils/searchPredicates';
import { getWalkingDistanceFromHome, type WalkingDistanceInfo } from '../utils/walkingDistance';
import { CitationList } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import {
  EraMapPlateNotices,
  EraMapPlateStage,
  shouldUseCompactDesktopPins,
} from './EraMapPlateStage';
import { EvidencePills } from './EvidencePills';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { PrintModeContext } from './PrintModeContext';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';
import { SearchMatchBanner } from './SearchMatchBanner';
import type { TabFocusQueryProps } from './tabFocusQueryProps';

const ERAS: readonly TimelineEraFilter[] = ['All', ...TIMELINE_ERAS];

interface StoryChapterMeta {
  era: Exclude<TimelineEraFilter, 'All'>;
  dateSpan: string;
  summary: string;
  coverFile: string;
  coverSource: string;
}

const STORY_CHAPTERS: readonly StoryChapterMeta[] = [
  {
    era: 'Victorian',
    dateSpan: '1837–1900',
    summary:
      'Trent Terrace is built along Leek Road, steam trains arrive on the Bucknall branch, and Finney Gardens & Bucknall Hospital open.',
    coverFile: 'commons_1962_bucknall_northwood_station.jpg',
    coverSource: 'Wikimedia Commons / Geograph',
  },
  {
    era: 'Georgian',
    dateSpan: '1714–1836',
    summary:
      'The Caldon Canal, Ivy House Lift Bridge, turnpike road, and water-powered flint mills reshape the Trent valley.',
    coverFile: 'commons_2018_ivy_house_lift_bridge_no11_5748194.jpg',
    coverSource: 'Wikimedia Commons / Geograph',
  },
  {
    era: 'Edwardian & WWI',
    dateSpan: '1901–1918',
    summary:
      'Early motor buses along Leek Road, bustling Bucknall streets, and the secret WWI chemical depot nearby.',
    coverFile: 'commons_2014_leek_road_a5009_abbey_hulton_4074856.jpg',
    coverSource: 'Wikimedia Commons / Geograph',
  },
  {
    era: 'Interwar & WWII',
    dateSpan: '1919–1945',
    summary:
      'Interwar aerial photographs of Trent Terrace, the May 1942 air raid on Bucknall, and wartime life on the corridor.',
    coverFile: 'pasttrack_1942_bomb_damage_heath_house_lane.png',
    coverSource: 'Staffordshire Past Track',
  },
  {
    era: 'Post-War',
    dateSpan: '1946–1979',
    summary:
      'Alderman Timmis receives the 1946 O.B.E., Trent Terrace is renumbered to 962 Leek Road in the early 1950s, and local steam closes.',
    coverFile: 'commons_1979_stoniers_bus_ivy_house_bridge_7449824.jpg',
    coverSource: 'Wikimedia Commons / Geograph',
  },
  {
    era: 'Modern',
    dateSpan: '1980–2026',
    summary:
      'Statutory canal and abbey listings, modern heritage walking routes, and today’s Leek Road corridor.',
    coverFile: 'commons_2011_cromer_road_bridge_northwood_2483507.jpg',
    coverSource: 'Wikimedia Commons / Geograph',
  },
  {
    era: 'Medieval',
    dateSpan: '1066–1485',
    summary:
      'Domesday Book Bucknall, Cistercian monks at Hulton Abbey, and early coal pits along the valley.',
    coverFile: 'commons_2017_hulton_abbey_5487625.jpg',
    coverSource: 'Wikimedia Commons / Geograph',
  },
  {
    era: 'Tudor & Stuart',
    dateSpan: '1485–1714',
    summary:
      'The Dissolution of Hulton Abbey, early Staffordshire estates, and village life before the canal age.',
    coverFile: 'commons_2020_st_mary_church_bucknall_6493201.jpg',
    coverSource: 'Wikimedia Commons / Geograph',
  },
  {
    era: 'Deep Time & Early',
    dateSpan: '318 Ma–1065',
    summary:
      'Carboniferous coal seams beneath Leek Road, River Trent gravels, Bronze Age & Roman Stoke, and Anglo-Saxon Bucknall.',
    coverFile: 'commons_2009_river_trent_bucknall_park_1501636.jpg',
    coverSource: 'Wikimedia Commons / Geograph',
  },
];

const ALL_LOCAL_STORY_IDS: readonly string[] = LOCAL_STORY_SUMMARIES.map((story) => story.id);
const STORIES_BY_LANDMARK_ID = (() => {
  const map = new Map<string, (typeof LOCAL_STORY_SUMMARIES)[number][]>();
  for (const story of LOCAL_STORY_SUMMARIES) {
    const existing = map.get(story.landmarkId);
    if (existing) {
      existing.push(story);
    } else {
      map.set(story.landmarkId, [story]);
    }
  }
  return map as ReadonlyMap<string, readonly (typeof LOCAL_STORY_SUMMARIES)[number][]>;
})();
const STORY_CHAPTER_BY_ERA = new Map<TimelineEraFilter, StoryChapterMeta>(
  STORY_CHAPTERS.map((chapter) => [chapter.era, chapter])
);

const LANDMARKS_BY_ID = LANDMARK_INDEX_BY_ID;

interface PrecomputedTimelineEventMeta {
  event: TimelineEvent;
  recordId: string;
  evidenceItems: GalleryItem[];
  leadPhoto: GalleryItem | null;
  useLeadMatte: boolean;
  landmark: LandmarkIndexEntry | null;
  walk: WalkingDistanceInfo | null;
  comparisonPairIds: readonly string[];
  stories: readonly (typeof LOCAL_STORY_SUMMARIES)[number][];
}

function buildTimelineMetaById(
  platesByFile: ReadonlyMap<string, GalleryItem>
): ReadonlyMap<string, PrecomputedTimelineEventMeta> {
  return new Map<string, PrecomputedTimelineEventMeta>(
    TIMELINE.map((ev) => {
      const evidenceFiles = TIMELINE_EVIDENCE[ev.id] ?? [];
      const evidenceItems: GalleryItem[] = [];
      for (const file of evidenceFiles) {
        const item = platesByFile.get(file);
        if (item) evidenceItems.push(item);
      }
      const leadPhoto = evidenceItems[0] ?? null;
      const useLeadMatte = leadPhoto ? shouldUseArchivalMatte(leadPhoto.variant, 4 / 3) : false;
      const landmark = ev.landmarkId ? (LANDMARKS_BY_ID.get(ev.landmarkId) ?? null) : null;
      const walk = landmark ? getWalkingDistanceFromHome(landmark.lat, landmark.lon) : null;
      const comparisonPairIds = landmark ? findComparisonIdsForLandmark(landmark.id) : [];
      const stories = ev.landmarkId ? (STORIES_BY_LANDMARK_ID.get(ev.landmarkId) ?? []) : [];
      return [
        ev.id,
        {
          event: ev,
          recordId: getTimelineRecordId(ev.id),
          evidenceItems,
          leadPhoto,
          useLeadMatte,
          landmark,
          walk,
          comparisonPairIds,
          stories,
        },
      ];
    })
  );
}

const INITIAL_TIMELINE_META_BY_ID = buildTimelineMetaById(TIMELINE_CORE_PLATES_BY_FILE);

let cachedFullTimelineMetaById: ReadonlyMap<string, PrecomputedTimelineEventMeta> | null = null;
let fullTimelineMetaPromise: Promise<ReadonlyMap<string, PrecomputedTimelineEventMeta>> | null =
  null;

type CompactTimelinePlateRecord = Omit<GalleryItem, 'variant'> & {
  v?: RawImageVariantEntry;
};

function loadFullTimelineMetaById(): Promise<ReadonlyMap<string, PrecomputedTimelineEventMeta>> {
  if (cachedFullTimelineMetaById) {
    return Promise.resolve(cachedFullTimelineMetaById);
  }
  if (!fullTimelineMetaPromise) {
    fullTimelineMetaPromise = import('../data/timelinePlatesIndex.json')
      .then((mod) => {
        const rawList = mod.default as readonly CompactTimelinePlateRecord[];
        const platesByFile = new Map<string, GalleryItem>();
        for (const raw of rawList) {
          const { v, ...rest } = raw;
          platesByFile.set(raw.file, {
            ...rest,
            ...(v ? { variant: hydrateImageVariant(raw.file, v) } : {}),
          });
        }
        cachedFullTimelineMetaById = buildTimelineMetaById(platesByFile);
        return cachedFullTimelineMetaById;
      })
      .catch(() => {
        fullTimelineMetaPromise = null;
        return INITIAL_TIMELINE_META_BY_ID;
      });
  }
  return fullTimelineMetaPromise;
}

interface TimelineCardBodyProps {
  meta: PrecomputedTimelineEventMeta;
  isFocused: boolean;
  isCompactRow: boolean;
  isExpandedFromCompact: boolean;
  isPrinting: boolean;
  onToggleCompactExpand: (eventId: string) => void;
  onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  onShowOnMap?: (landmarkId: string, eventEra: TimelineEraFilter) => void;
  onJumpToCompare?: (pairId: string) => void;
  onOpenStory?: (storyId: string, storyIds: readonly string[]) => void;
}

const TimelineCardBody = memo(function TimelineCardBody({
  meta,
  isFocused,
  isCompactRow,
  isExpandedFromCompact,
  isPrinting,
  onToggleCompactExpand,
  onSelectImage,
  onShowOnMap,
  onJumpToCompare,
  onOpenStory,
}: TimelineCardBodyProps) {
  const {
    event: ev,
    evidenceItems,
    leadPhoto,
    useLeadMatte,
    landmark,
    walk,
    comparisonPairIds,
    stories,
  } = meta;

  const showCompactToggle = (isCompactRow || isExpandedFromCompact) && !isFocused;
  const hasMultiplePairs = comparisonPairIds.length > 1;
  const { copied: copiedPermalink, copy: copyPermalink } = useCopyFeedback({
    successDurationMs: 2000,
  });

  const handleCopyPermalink = useCallback(async () => {
    const permalink = buildArchivePermalink(
      buildHashState({ tab: 'timeline', cat: 'All', img: null, item: meta.recordId })
    );
    await copyPermalink(permalink);
  }, [meta.recordId, copyPermalink]);

  return (
    <div
      className={
        isCompactRow ? 'flex items-start justify-between gap-3' : 'flex flex-col md:flex-row gap-4'
      }
    >
      {!isCompactRow && leadPhoto && (
        <div className="md:w-44 shrink-0">
          <button
            type="button"
            onClick={() => onSelectImage?.(leadPhoto, evidenceItems)}
            aria-label={`Inspect archival photograph: ${leadPhoto.caption}`}
            className={`aspect-[4/3] w-full rounded-lg overflow-hidden border border-control-border group cursor-pointer focus-visible:outline-blue-brick ${
              useLeadMatte
                ? 'flex items-center justify-center bg-surface-muted/70 p-1.5'
                : 'block bg-surface-muted'
            }`}
          >
            <ResponsivePicture
              file={leadPhoto.file}
              alt={leadPhoto.alt}
              variant={leadPhoto.variant}
              mode="thumbnail"
              sizes="(min-width: 768px) 176px, 92vw"
              width={leadPhoto.variant?.width ?? 480}
              height={leadPhoto.variant?.height ?? 320}
              loading={isPrinting ? 'eager' : 'lazy'}
              decoding="async"
              pictureClassName={
                useLeadMatte
                  ? 'flex items-center justify-center w-full h-full'
                  : 'block w-full h-full'
              }
              className={
                useLeadMatte
                  ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.01] transition-transform duration-200 motion-reduce:transform-none motion-reduce:transition-none'
                  : 'w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transform-none motion-reduce:transition-none'
              }
            />
          </button>
        </div>
      )}

      <div className={`min-w-0 flex-1 ${isCompactRow ? 'space-y-1' : 'space-y-2'}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`text-xs font-bold tabular-nums ${isCompactRow ? 'px-2' : 'px-2.5'} py-0.5 rounded-full bg-ink-primary text-scrim-espresso`}
            >
              {ev.year}
            </span>
            <span
              className={`text-xs font-medium tabular-nums ${isCompactRow ? 'px-2' : 'px-2.5'} py-0.5 rounded-full bg-surface-muted text-ink-secondary`}
            >
              {ev.era}
            </span>
            {walk && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${isCompactRow ? 'px-2' : 'px-2.5'} py-0.5 rounded-full bg-card-surface border border-border-hairline text-blue-brick`}
              >
                <Footprints className="w-3 h-3 text-potteries-brick shrink-0" aria-hidden="true" />
                <span>{walk.shortLabel}</span>
              </span>
            )}
          </div>
          {showCompactToggle && (
            <button
              type="button"
              aria-expanded={!isCompactRow}
              onClick={() => onToggleCompactExpand(ev.id)}
              className="print-hidden shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-lg bg-card-surface border border-control-border text-xs font-semibold text-blue-brick hover:bg-surface-muted transition-colors cursor-pointer"
            >
              <span>{isCompactRow ? 'Expand' : 'Collapse'}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
                  isCompactRow ? '' : 'rotate-180'
                }`}
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <h3
          className={
            isCompactRow
              ? 'text-base font-medium text-ink-primary leading-snug'
              : 'text-lg sm:text-xl font-medium text-ink-primary leading-snug'
          }
        >
          {ev.title}
        </h3>
        <p
          className={
            isCompactRow
              ? 'text-xs text-ink-secondary line-clamp-1'
              : 'prose-measure text-ink-secondary'
          }
        >
          {ev.detail}
        </p>

        {!isCompactRow && (
          <>
            <div className="print-hidden flex flex-wrap items-center gap-2 pt-1">
              {landmark && onShowOnMap && (
                <button
                  type="button"
                  onClick={() => onShowOnMap(landmark.id, ev.era)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[40px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Show on Map ({landmark.shortTitle})</span>
                </button>
              )}
              {stories.length > 0 && onOpenStory && (
                <button
                  type="button"
                  data-testid={`timeline-read-story-${ev.id}`}
                  title={`Read Story: ${stories[0].title}`}
                  onClick={() => onOpenStory(stories[0].id, ALL_LOCAL_STORY_IDS)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[40px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick/90 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Read Story</span>
                </button>
              )}
              {comparisonPairIds.length > 0 &&
                onJumpToCompare &&
                comparisonPairIds.map((pairId) => (
                  <button
                    key={pairId}
                    type="button"
                    onClick={() => onJumpToCompare(pairId)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[40px] rounded-xl bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {hasMultiplePairs
                        ? `Compare: ${getComparisonPairLabel(pairId)}`
                        : 'Compare Then & Now'}
                    </span>
                  </button>
                ))}
              <button
                type="button"
                data-testid={`timeline-copy-permalink-${ev.id}`}
                onClick={() => void handleCopyPermalink()}
                aria-label={
                  copiedPermalink
                    ? `Copied permalink for ${ev.title}`
                    : `Copy permalink for ${ev.title}`
                }
                className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] sm:min-h-[40px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  copiedPermalink
                    ? 'bg-[#2B593F] text-white border-[#2B593F]'
                    : 'bg-paper-bg text-blue-brick border-control-border hover:bg-surface-muted'
                }`}
              >
                {copiedPermalink ? (
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <LinkHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{copiedPermalink ? 'Link copied' : 'Copy link'}</span>
              </button>
              <span className="sr-only" role="status" aria-live="polite">
                {copiedPermalink ? `Permalink copied for ${ev.title}` : ''}
              </span>
            </div>

            {evidenceItems.length > 0 && (
              <EvidencePills items={evidenceItems} onSelectImage={onSelectImage} maxVisible={6} />
            )}

            <TimelineSourcesDisclosure sourceIds={ev.sourceIds} isPrinting={isPrinting} />
          </>
        )}
      </div>
    </div>
  );
});

interface TimelineCardProps extends TimelineCardBodyProps {
  isSynced: boolean;
  onActivateEvent: (eventId: string) => void;
}

const TimelineCard = memo(function TimelineCard({
  meta,
  isFocused,
  isSynced,
  isCompactRow,
  isExpandedFromCompact,
  isPrinting,
  onActivateEvent,
  onToggleCompactExpand,
  onSelectImage,
  onShowOnMap,
  onJumpToCompare,
  onOpenStory,
}: TimelineCardProps) {
  const handleActivate = useCallback(() => {
    onActivateEvent(meta.event.id);
  }, [onActivateEvent, meta.event.id]);

  return (
    /* biome-ignore lint/a11y/useKeyWithClickEvents: keyboard users sync era map via onFocus on tabIndex=-1 article and inner controls */
    <article
      data-record-id={meta.recordId}
      data-event-id={meta.event.id}
      tabIndex={-1}
      onMouseEnter={handleActivate}
      onFocus={handleActivate}
      onClick={handleActivate}
      className={`relative scroll-target-record rounded-xl border transition-colors ${
        isCompactRow ? 'px-3.5 py-2.5 sm:px-4 sm:py-3' : 'p-4 sm:p-5'
      } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
        isFocused
          ? 'bg-potteries-brick/10 border-potteries-brick ring-2 ring-potteries-brick'
          : isSynced
            ? 'bg-paper-bg border-potteries-brick/60'
            : 'bg-paper-bg/60 border-border-hairline'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute -left-[25px] sm:-left-[33px] ${
          isCompactRow ? 'top-3.5' : 'top-5'
        } w-3.5 h-3.5 rounded-full bg-potteries-brick ring-4 ring-white`}
      />
      <TimelineCardBody
        meta={meta}
        isFocused={isFocused}
        isCompactRow={isCompactRow}
        isExpandedFromCompact={isExpandedFromCompact}
        isPrinting={isPrinting}
        onToggleCompactExpand={onToggleCompactExpand}
        onSelectImage={onSelectImage}
        onShowOnMap={onShowOnMap}
        onJumpToCompare={onJumpToCompare}
        onOpenStory={onOpenStory}
      />
    </article>
  );
});

const DENSE_LEGEND_THRESHOLD = 8;
const COMPACT_LEGEND_VISIBLE_COUNT = 6;
const MAX_LAYER_CLAUSE_CHARS = 38;

function trimClauseAtWordBoundary(clause: string, maxChars: number): string {
  const normalized = clause.trim().replace(/[,;:\s]+$/, '');
  if (normalized.length <= maxChars) return normalized;
  const sliced = normalized.slice(0, maxChars);
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace >= 12 ? sliced.slice(0, lastSpace) : sliced).replace(/[,;:\s]+$/, '');
}

function formatEraMapLayerLabel(file: string, item?: GalleryItem): string {
  const dateLabel = item?.date?.trim() || file;
  const sheetMatch = file.match(/staffs_(\d{3}_[ns][ew])/i);
  if (sheetMatch) {
    return `${dateLabel} · OS 6-in Map`;
  }
  if (/osm_corridor_overview/i.test(file)) {
    return `${dateLabel} · Modern Street Overview`;
  }
  if (/osm_terrace_blocks_zoom/i.test(file)) {
    return `${dateLabel} · Terrace Footprint Zoom`;
  }
  if (/bfa_.*coverage/i.test(file) || /britain from above.*coverage/i.test(item?.caption ?? '')) {
    return `${dateLabel} · Britain from Above Coverage`;
  }
  const epwMatch = file.match(/(epw\d+)/i);
  if (epwMatch) {
    const placeHint = trimClauseAtWordBoundary(
      (item?.caption ?? '')
        .replace(/^.*?—\s*/, '')
        .split(/[.,(]/)[0]
        .trim(),
      28
    );
    return placeHint ? `${dateLabel} · Aerial (${placeHint})` : `${dateLabel} · Aerial View`;
  }
  if (!item?.caption) return dateLabel;
  // Derive concise descriptor from caption by stripping leading date/year/decade and trailing qualifiers
  const stripped = item.caption
    .replace(/^\s*(?:circa\s+|c\.\s*)?\d{4}s?(?:[–-]\d{2,4}s?)?\s*/i, '')
    .replace(
      /^(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\s*/i,
      ''
    )
    .replace(/^[-–—:·,\s]+/, '');
  const primaryClause = stripped
    .split(/[—–(]/)[0]
    .replace(/\s+(?:showing|centred on|centered on|illustrating|directly behind|from\s+.+)$/i, '')
    .trim();
  const conciseClause = trimClauseAtWordBoundary(primaryClause, MAX_LAYER_CLAUSE_CHARS);
  const formattedClause = conciseClause
    ? `${conciseClause[0].toUpperCase()}${conciseClause.slice(1)}`
    : '';
  return formattedClause ? `${dateLabel} · ${formattedClause}` : dateLabel;
}

function TimelineSourcesDisclosure({
  sourceIds,
  isPrinting,
}: {
  sourceIds: SourceId[];
  isPrinting: boolean;
}) {
  const [hasOpened, setHasOpened] = useState(false);
  return (
    <details
      open={isPrinting || undefined}
      onToggle={(event) => {
        if (event.currentTarget.open && !hasOpened) {
          setHasOpened(true);
        }
      }}
      className="group pt-2 border-t border-border-hairline/80 text-xs"
    >
      <summary className="list-none inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] text-ink-secondary hover:text-ink-primary font-medium cursor-pointer py-1.5">
        <span>Sources ({sourceIds.length})</span>
        <ChevronDown
          className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>
      {(isPrinting || hasOpened) && (
        <div className="pt-2">
          <CitationList sourceIds={sourceIds} compact />
        </div>
      )}
    </details>
  );
}

interface TimelineTabProps extends TabFocusQueryProps {
  onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  onJumpToMap?: (landmarkId: string, mapOverrides?: Partial<MapUrlParams>) => void;
  onJumpToCompare?: (pairId: string) => void;
  onOpenStory?: (storyId: string, storyIds: readonly string[]) => void;
  selectedEra?: TimelineEraFilter;
  onEraChange?: (era: TimelineEraFilter) => void;
}

export default function TimelineTab({
  onSelectImage,
  onJumpToMap,
  onJumpToCompare,
  onOpenStory,
  focusedItemId,
  focusRequestNonce = 0,
  initialQuery,
  onQueryChange,
  selectedEra: controlledEra,
  onEraChange,
  onClearFocus,
  onReturnToSearch,
}: TimelineTabProps) {
  const isPrinting = useContext(PrintModeContext);
  const [internalEra, setInternalEra] = useState<TimelineEraFilter>('All');
  const [showFullChronology, setShowFullChronology] = useState(false);
  const selectedEra = controlledEra ?? internalEra;

  const setSelectedEra = useCallback(
    (next: TimelineEraFilter) => {
      setOverrideMapFile(null);
      if (onEraChange) {
        onEraChange(next);
      } else {
        setInternalEra(next);
      }
    },
    [onEraChange]
  );

  const { keyword, setKeyword, searchInputRef, handleKeywordChange } = useTabSearchQuerySync({
    initialQuery,
    focusRequestNonce,
    onQueryChange,
  });
  const [scanDensity, setScanDensity] = useState<'detailed' | 'compact'>('detailed');
  const [expandedCompactIds, setExpandedCompactIds] = useState<ReadonlySet<string>>(
    () => new Set()
  );
  const [activeEventId, setActiveEventId] = useState<string | null>(null);
  const [overrideMapFile, setOverrideMapFile] = useState<{
    era: TimelineEraFilter;
    file: string;
  } | null>(null);
  const [mobileEraMapOpen, setMobileEraMapOpen] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [railHasMoreBelow, setRailHasMoreBelow] = useState(false);
  const [inlineEraCardOutOfView, setInlineEraCardOutOfView] = useState(true);
  const eraAsideRef = useRef<HTMLElement | null>(null);
  const eraScrollBodyRef = useRef<HTMLDivElement | null>(null);
  const inlineShowMapBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileDrawerLauncherRef = useRef<HTMLButtonElement | null>(null);
  const mobileDrawerCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const lastHandledFocusKeyRef = useRef<string | null>(null);
  const lastManualActivateAtRef = useRef<number>(0);

  const focusedEvent = useMemo(
    () =>
      focusedItemId
        ? (TIMELINE.find((ev) => getTimelineRecordId(ev.id) === focusedItemId) ?? null)
        : null,
    [focusedItemId]
  );

  const eraCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('All', TIMELINE.length);
    for (const ev of TIMELINE) {
      counts.set(ev.era, (counts.get(ev.era) ?? 0) + 1);
    }
    return counts;
  }, []);

  const filteredEvents = useMemo(() => {
    const q = normalizeQuery(keyword);
    return TIMELINE.filter((ev) => {
      if (selectedEra !== 'All' && ev.era !== selectedEra) return false;
      return matchesTimelineQuery(ev, q);
    });
  }, [selectedEra, keyword]);

  const isFocusedVisible = useMemo(
    () =>
      Boolean(
        focusedItemId &&
          focusedEvent &&
          filteredEvents.some((ev) => getTimelineRecordId(ev.id) === focusedItemId)
      ),
    [focusedItemId, focusedEvent, filteredEvents]
  );

  // Auto-clear conflicting local filters once per incoming focusedItemId
  useEffect(() => {
    if (!focusedItemId || !focusedEvent || focusRequestNonce < 0) return;
    const focusKey = `${focusedItemId}:${focusRequestNonce}`;
    if (lastHandledFocusKeyRef.current === focusKey) return;
    lastHandledFocusKeyRef.current = focusKey;
    if (selectedEra !== 'All' && focusedEvent.era !== selectedEra) {
      setSelectedEra('All');
    }
    const q = normalizeQuery(keyword);
    if (q && !matchesTimelineQuery(focusedEvent, q)) {
      setKeyword('');
      onQueryChange?.('');
    }
  }, [
    focusedItemId,
    focusedEvent,
    focusRequestNonce,
    selectedEra,
    setSelectedEra,
    keyword,
    onQueryChange,
    setKeyword,
  ]);

  useRecordFocusHandoff({
    focusedItemId,
    focusRequestNonce,
    containerRef: listRef,
    isVisible: isFocusedVisible,
    disabled: isPrinting,
  });

  const hasFilters = selectedEra !== 'All' || keyword.trim().length > 0;
  const showChapterBrowser =
    !isPrinting &&
    !showFullChronology &&
    selectedEra === 'All' &&
    !keyword.trim() &&
    !focusedItemId;
  const hasVisibleEvents = filteredEvents.length > 0;

  // Scroll-spy in both full chronology and single-era Story Chapters so touch & scroll readers automatically sync the Era Map
  useEffect(() => {
    if (showChapterBrowser || isPrinting || filteredEvents.length === 0) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const container = listRef.current;
    if (!container) return;
    const cards = Array.from(container.querySelectorAll<HTMLElement>('[data-event-id]'));
    if (cards.length === 0) return;

    const visibleRatios = new Map<string, { ratio: number; top: number }>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.eventId;
          if (!id) continue;
          if (entry.isIntersecting) {
            visibleRatios.set(id, {
              ratio: entry.intersectionRatio,
              top: entry.boundingClientRect.top,
            });
          } else {
            visibleRatios.delete(id);
          }
        }
        // Preserve explicit click/focus/hover or recent deep-link priority
        if (Date.now() - lastManualActivateAtRef.current < 350) return;
        if (focusedItemId && isFocusedVisible && visibleRatios.has(focusedEvent?.id ?? '')) {
          return;
        }
        if (visibleRatios.size === 0) return;
        const readingBandY = (typeof window !== 'undefined' ? window.innerHeight : 800) * 0.22;
        let bestId: string | null = null;
        let bestScore = Number.POSITIVE_INFINITY;
        for (const [id, info] of visibleRatios.entries()) {
          const distance = Math.abs(info.top - readingBandY);
          if (distance < bestScore) {
            bestScore = distance;
            bestId = id;
          }
        }
        if (bestId) {
          setActiveEventId((prev) => (prev === bestId ? prev : bestId));
        }
      },
      {
        rootMargin: '-12% 0px -55% 0px',
        threshold: [0, 0.25, 0.5, 0.75, 1],
      }
    );

    for (const card of cards) {
      observer.observe(card);
    }
    return () => observer.disconnect();
  }, [
    showChapterBrowser,
    isPrinting,
    filteredEvents.length,
    focusedItemId,
    isFocusedVisible,
    focusedEvent,
  ]);

  // Synchronized spatial layer derived from active hovered/selected event or selected era
  const activeEvent: TimelineEvent | null = useMemo(() => {
    if (activeEventId) {
      return filteredEvents.find((e) => e.id === activeEventId) ?? null;
    }
    if (focusedEvent && isFocusedVisible) return focusedEvent;
    return null;
  }, [activeEventId, filteredEvents, focusedEvent, isFocusedVisible]);

  const effectiveSpatialEra: TimelineEraFilter =
    selectedEra !== 'All' ? selectedEra : (activeEvent?.era ?? 'All');
  const spatialLayer = TIMELINE_SPATIAL_LAYERS[effectiveSpatialEra];

  // Clear any stored plate override whenever the active spatial era leaves the override's era
  // so returning to an earlier era opens on its primary plate with calibrated landmark pins,
  // without scheduling extra post-commit renders when overrideMapFile is already null.
  if (overrideMapFile !== null && overrideMapFile.era !== effectiveSpatialEra) {
    setOverrideMapFile(null);
  }

  const [timelineMetaById, setTimelineMetaById] = useState<
    ReadonlyMap<string, PrecomputedTimelineEventMeta>
  >(() => cachedFullTimelineMetaById ?? INITIAL_TIMELINE_META_BY_ID);

  useEffect(() => {
    if (cachedFullTimelineMetaById) return;
    let active = true;
    void loadFullTimelineMetaById().then((resolved) => {
      if (active) {
        setTimelineMetaById(resolved);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const [eraPlatesByFile, setEraPlatesByFile] = useState<ReadonlyMap<string, GalleryItem>>(
    TIMELINE_CORE_PLATES_BY_FILE
  );

  useEffect(() => {
    if (effectiveSpatialEra === 'All') {
      setEraPlatesByFile(TIMELINE_CORE_PLATES_BY_FILE);
      return;
    }
    let active = true;
    void loadTimelineEraPlates(effectiveSpatialEra)
      .then((loaded) => {
        if (active) {
          setEraPlatesByFile(loaded);
        }
      })
      .catch(() => {
        // Non-fatal: core timeline plates remain usable
      });
    return () => {
      active = false;
    };
  }, [effectiveSpatialEra]);

  const validSpatialMapFiles = [spatialLayer.mapFile, ...spatialLayer.alternateMapFiles];
  const activeMapFile =
    overrideMapFile &&
    overrideMapFile.era === effectiveSpatialEra &&
    validSpatialMapFiles.includes(overrideMapFile.file)
      ? overrideMapFile.file
      : spatialLayer.mapFile;
  const activeMapItem =
    eraPlatesByFile.get(activeMapFile) ?? eraPlatesByFile.get(spatialLayer.mapFile);

  const spatialMapStateRef = useRef({ effectiveSpatialEra, activeMapFile });
  spatialMapStateRef.current = { effectiveSpatialEra, activeMapFile };

  const handleActivateEvent = useCallback((eventId: string) => {
    lastManualActivateAtRef.current = Date.now();
    setActiveEventId(eventId);
  }, []);

  const handleToggleCompactExpand = useCallback((eventId: string) => {
    setExpandedCompactIds((prev) => {
      const next = new Set(prev);
      if (next.has(eventId)) {
        next.delete(eventId);
      } else {
        next.add(eventId);
      }
      return next;
    });
  }, []);

  const handleCardShowOnMap = useCallback(
    (landmarkId: string, eventEra: TimelineEraFilter) => {
      if (!onJumpToMap) return;
      const { effectiveSpatialEra: currentEra, activeMapFile: currentFile } =
        spatialMapStateRef.current;
      onJumpToMap(
        landmarkId,
        resolveTimelineMapHandoff(eventEra, eventEra === currentEra ? currentFile : undefined)
      );
    },
    [onJumpToMap]
  );
  const eraStripItems = useMemo(() => {
    const resolved: GalleryItem[] = [];
    for (const file of TIMELINE_SPATIAL_LAYERS[effectiveSpatialEra].eraPlateFiles) {
      const item = eraPlatesByFile.get(file);
      if (item) resolved.push(item);
    }
    return resolved;
  }, [effectiveSpatialEra, eraPlatesByFile]);
  const activeMapHandoff = useMemo(
    () => resolveTimelineMapHandoff(effectiveSpatialEra, activeMapFile),
    [effectiveSpatialEra, activeMapFile]
  );
  const mapInspectLightboxItems = useMemo(() => {
    if (!activeMapItem) return eraStripItems;
    const seen = new Set<string>([activeMapItem.file]);
    const uniqueRest = eraStripItems.filter((entry) => {
      if (seen.has(entry.file)) return false;
      seen.add(entry.file);
      return true;
    });
    return [activeMapItem, ...uniqueRest];
  }, [activeMapItem, eraStripItems]);
  const highlightedLandmarkId = activeEvent?.landmarkId;
  const highlightedLandmark = highlightedLandmarkId
    ? (LANDMARKS_BY_ID.get(highlightedLandmarkId) ?? null)
    : null;
  const activePlatePins =
    activeMapFile === spatialLayer.mapFile
      ? spatialLayer.landmarks
      : (spatialLayer.pinsByMapFile?.[activeMapFile] ?? []);
  const isAlternatePlateWithoutPins =
    activeMapFile !== spatialLayer.mapFile && activePlatePins.length === 0;
  const isHighlightedLandmarkUnpinned =
    Boolean(highlightedLandmarkId) &&
    activePlatePins.length > 0 &&
    !activePlatePins.some((pin) => pin.landmarkId === highlightedLandmarkId);

  const [expandedLegendKey, setExpandedLegendKey] = useState<string | null>(null);
  const activeLegendKey = `${effectiveSpatialEra}:${activeMapFile}`;
  const isDenseLegend = activePlatePins.length > DENSE_LEGEND_THRESHOLD;
  const legendExpanded = isPrinting || !isDenseLegend || expandedLegendKey === activeLegendKey;

  const visibleLegendPins = useMemo(() => {
    const indexed = activePlatePins.map((pin, idx) => ({ pin, idx }));
    if (legendExpanded) return indexed;
    const base = indexed.slice(0, COMPACT_LEGEND_VISIBLE_COUNT);
    if (highlightedLandmarkId) {
      const highlightedIdx = indexed.findIndex(
        (entry) => entry.pin.landmarkId === highlightedLandmarkId
      );
      if (highlightedIdx >= COMPACT_LEGEND_VISIBLE_COUNT) {
        base[COMPACT_LEGEND_VISIBLE_COUNT - 1] = indexed[highlightedIdx];
      }
    }
    return base;
  }, [activePlatePins, highlightedLandmarkId, legendExpanded]);

  const hiddenLegendCount = Math.max(0, activePlatePins.length - visibleLegendPins.length);

  const mobileDrawerDialogRef = useRef<HTMLDivElement | null>(null);

  // Close mobile era map drawer; useFocusTrap restores focus to the launcher on unmount
  const closeMobileDrawer = useCallback(() => {
    setMobileDrawerOpen(false);
  }, []);

  const syncRailScrollCue = useCallback(() => {
    const el = eraScrollBodyRef.current;
    if (!el) {
      setRailHasMoreBelow(false);
      return;
    }
    const overflow = el.scrollHeight - el.clientHeight;
    if (overflow <= 6) {
      setRailHasMoreBelow(false);
      return;
    }
    setRailHasMoreBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 6);
  }, []);

  const handleScrollRailDown = useCallback(() => {
    const el = eraScrollBodyRef.current;
    if (!el) return;
    const step = Math.max(160, Math.round(el.clientHeight * 0.65));
    const behavior: ScrollBehavior = prefersReducedMotion() ? 'auto' : 'smooth';
    if (typeof el.scrollBy === 'function') {
      el.scrollBy({ top: step, behavior });
    } else {
      el.scrollTop += step;
    }
    syncRailScrollCue();
  }, [syncRailScrollCue]);

  useEffect(() => {
    if (showChapterBrowser || isPrinting || !hasVisibleEvents) {
      setRailHasMoreBelow(false);
      return undefined;
    }
    const el = eraScrollBodyRef.current;
    if (!el) {
      setRailHasMoreBelow(false);
      return undefined;
    }
    syncRailScrollCue();
    if (typeof ResizeObserver === 'function') {
      const observer = new ResizeObserver(syncRailScrollCue);
      observer.observe(el);
      return () => observer.disconnect();
    }
    return undefined;
  }, [showChapterBrowser, isPrinting, hasVisibleEvents, syncRailScrollCue]);

  useEffect(() => {
    void effectiveSpatialEra;
    void activeMapFile;
    void legendExpanded;
    syncRailScrollCue();
  }, [effectiveSpatialEra, activeMapFile, legendExpanded, syncRailScrollCue]);

  useEffect(() => {
    if (showChapterBrowser || isPrinting || !hasVisibleEvents) {
      setInlineEraCardOutOfView(false);
      return undefined;
    }
    const aside = eraAsideRef.current;
    if (!aside) {
      setInlineEraCardOutOfView(false);
      return undefined;
    }
    setInlineEraCardOutOfView(true);
    if (typeof IntersectionObserver === 'function') {
      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          setInlineEraCardOutOfView(!entry.isIntersecting);
        },
        { threshold: 0 }
      );
      observer.observe(aside);
      return () => {
        observer.disconnect();
        setInlineEraCardOutOfView(false);
      };
    }
    const handleScroll = () => {
      const rect = aside.getBoundingClientRect();
      if (rect.height === 0 && window.scrollY === 0) {
        setInlineEraCardOutOfView(true);
        return;
      }
      setInlineEraCardOutOfView(window.scrollY > 360);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      setInlineEraCardOutOfView(false);
    };
  }, [showChapterBrowser, isPrinting, hasVisibleEvents]);

  const isMobileDrawerActive = !isPrinting && mobileDrawerOpen && Boolean(activeMapItem);

  useFocusTrap({
    active: isMobileDrawerActive,
    containerRef: mobileDrawerDialogRef,
    returnFocusRef: mobileDrawerLauncherRef,
  });

  useEffect(() => {
    if (!isMobileDrawerActive) return;
    mobileDrawerCloseBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMobileDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMobileDrawerActive, closeMobileDrawer]);

  const activeChapterMeta =
    selectedEra !== 'All' ? (STORY_CHAPTER_BY_ERA.get(selectedEra) ?? null) : null;
  const matchingChapterStories = useMemo(() => {
    if (selectedEra === 'All') return LOCAL_STORY_SUMMARIES;
    return LOCAL_STORY_SUMMARIES.filter((story) => story.timelineEras.includes(selectedEra));
  }, [selectedEra]);
  const stickyEraBarRef = useRef<HTMLDivElement | null>(null);

  // Sync CSS custom property --sticky-subbar-height with sticky era bar height (WCAG 2.4.11)
  useCssHeightVar(stickyEraBarRef, '--sticky-subbar-height', {
    enabled: !isPrinting && !showChapterBrowser,
    zeroHeightBehavior: 'remove',
  });

  return (
    <section className="bg-card-surface rounded-2xl border border-border-hairline shadow-card p-4 sm:p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold mb-1">
            {showChapterBrowser
              ? 'Story Chapters by Era'
              : selectedEra !== 'All'
                ? `${selectedEra} Chapter`
                : 'Chronological History: Deep Time–2026'}
          </h2>
          <p className="prose-measure text-ink-secondary">
            {showChapterBrowser
              ? 'Explore Bucknall, Hanley, and 962 Leek Road one era at a time, or open the full archive chronology.'
              : activeChapterMeta
                ? `${activeChapterMeta.dateSpan} — ${activeChapterMeta.summary}`
                : 'From Carboniferous Coal Measures, Bronze Age and Roman Stoke, and Anglo-Saxon Bucknall through Domesday Book, Hulton Abbey coal pits, Victorian Finney Gardens, WWI, the 1942 air raid, Alderman Timmis’s 1946 O.B.E., and the early-1950s renumbering.'}
          </p>
        </div>

        {!isPrinting && (
          <div className="print-hidden flex flex-wrap items-center gap-2 shrink-0">
            {showChapterBrowser ? (
              <button
                type="button"
                data-testid="timeline-full-chronology-btn"
                onClick={() => setShowFullChronology(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
              >
                <List className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
                <span>Full Archive Chronology ({TIMELINE.length})</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="timeline-back-to-chapters-btn"
                onClick={() => {
                  setShowFullChronology(false);
                  setActiveEventId(null);
                  setSelectedEra('All');
                  handleKeywordChange('');
                  onClearFocus?.();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
                <span>All 9 Story Chapters</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Keyword Filter */}
      <div className="print-hidden pt-1">
        <SearchInput
          id="timeline-search"
          inputRef={searchInputRef}
          label="Filter timeline events by keyword"
          value={keyword}
          onChange={handleKeywordChange}
          placeholder="Filter timeline…"
          clearLabel="Clear timeline filter"
        />
      </div>

      {/* Default 9-Chapter Story Browser */}
      {showChapterBrowser ? (
        <div data-testid="timeline-story-chapters" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {STORY_CHAPTERS.map((chapter) => {
              const count = eraCounts.get(chapter.era) ?? 0;
              const curatedCover =
                TIMELINE_CORE_PLATES_BY_FILE.get(chapter.coverFile) ??
                getExploreMediaEntry(chapter.coverFile);
              const fallbackPlate =
                eraPlatesByFile.get(TIMELINE_SPATIAL_LAYERS[chapter.era].mapFile) ??
                TIMELINE_CORE_PLATES_BY_FILE.get(TIMELINE_SPATIAL_LAYERS[chapter.era].mapFile);
              const chapterPlate = curatedCover ?? fallbackPlate;
              const chapterPlateSource =
                (curatedCover && 'source' in curatedCover ? curatedCover.source : undefined) ??
                (curatedCover ? chapter.coverSource : fallbackPlate?.source);
              const useMatte = chapterPlate
                ? shouldUseArchivalMatte(chapterPlate.variant, 16 / 10)
                : false;

              return (
                <article
                  key={chapter.era}
                  data-testid={`timeline-chapter-card-${chapter.era}`}
                  className="relative bg-paper-bg/60 rounded-2xl border border-border-hairline overflow-hidden shadow-card hover:shadow-floating hover:border-control-border transition-[border-color,box-shadow] flex flex-col group has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-brick"
                >
                  {chapterPlate && (
                    <div
                      className={`relative aspect-[16/10] w-full overflow-hidden shrink-0 ${
                        useMatte
                          ? 'bg-surface-muted/80 p-2 flex items-center justify-center'
                          : 'bg-ink-primary'
                      }`}
                    >
                      <ResponsivePicture
                        file={chapterPlate.file}
                        alt={chapterPlate.alt}
                        variant={chapterPlate.variant}
                        mode="thumbnail"
                        sizes="(min-width: 1024px) 340px, (min-width: 640px) 46vw, 94vw"
                        width={chapterPlate.variant?.width ?? 480}
                        height={chapterPlate.variant?.height ?? 300}
                        loading="lazy"
                        decoding="async"
                        pictureClassName={
                          useMatte
                            ? 'flex items-center justify-center w-full h-full'
                            : 'block w-full h-full'
                        }
                        className={
                          useMatte
                            ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.02] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none'
                            : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300 motion-reduce:transform-none motion-reduce:transition-none'
                        }
                      />
                      <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-scrim-espresso/85 text-ink-primary text-xs font-mono-ref font-semibold">
                        {chapter.dateSpan}
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-scrim-espresso/85 text-ink-primary text-xs font-semibold tabular-nums shadow-card">
                        {count} {count === 1 ? 'entry' : 'entries'}
                      </span>
                    </div>
                  )}

                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <h3 className="text-lg font-semibold text-ink-primary leading-snug group-hover:text-potteries-brick transition-colors">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveEventId(null);
                          setSelectedEra(chapter.era);
                        }}
                        className="text-left cursor-pointer focus:outline-hidden after:content-[''] after:absolute after:inset-0"
                      >
                        {chapter.era}
                        <span className="sr-only">
                          {' '}
                          ({chapter.dateSpan}, {count} {count === 1 ? 'entry' : 'entries'})
                        </span>
                      </button>
                    </h3>
                    <p className="text-copy-secondary text-ink-secondary">{chapter.summary}</p>
                    {chapterPlateSource && (
                      <p className="text-copy-meta text-ink-secondary/90 mt-auto pt-1 truncate">
                        Photo: {chapterPlateSource}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        <>
          {/* Sticky Era Filter & Density Strip */}
          <div
            ref={stickyEraBarRef}
            data-testid="timeline-sticky-era-bar"
            className="print-hidden sticky top-0 md:top-[var(--sticky-nav-height,57px)] z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2.5 bg-paper-bg/95 backdrop-blur-sm border-y border-border-hairline space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                className="text-xs font-mono-ref text-ink-secondary"
                aria-live="polite"
                role="status"
              >
                Showing {filteredEvents.length} of {TIMELINE.length} chronological entries
              </span>
              {/* biome-ignore lint/a11y/useSemanticElements: segmented scan density toggle uses ARIA group */}
              <div
                role="group"
                aria-label="Timeline scan density"
                className="inline-flex items-center rounded-lg bg-paper-bg p-0.5 border border-control-border"
              >
                <button
                  type="button"
                  aria-pressed={scanDensity === 'detailed'}
                  onClick={() => setScanDensity('detailed')}
                  className={`px-3 py-1 min-h-[44px] sm:min-h-[36px] rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    scanDensity === 'detailed'
                      ? 'bg-blue-brick text-scrim-espresso shadow-card'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  Detailed
                </button>
                <button
                  type="button"
                  aria-pressed={scanDensity === 'compact'}
                  onClick={() => setScanDensity('compact')}
                  className={`px-3 py-1 min-h-[44px] sm:min-h-[36px] rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    scanDensity === 'compact'
                      ? 'bg-blue-brick text-scrim-espresso shadow-card'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  Compact
                </button>
              </div>
            </div>

            <HorizontalScrollStrip
              activeKey={selectedEra}
              alwaysScrollable
              surfaceColor="#FFFFFF"
              nudgeLabel="timeline eras"
              mobileControls="fade-only"
            >
              {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
              <div
                className="flex flex-nowrap gap-1.5 pb-0.5 w-max"
                role="group"
                aria-label="Filter timeline by era"
              >
                {ERAS.map((era) => {
                  const count = eraCounts.get(era) ?? 0;
                  const active = selectedEra === era;
                  return (
                    <button
                      key={era}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setActiveEventId(null);
                        if (era === 'All') {
                          setShowFullChronology(true);
                        }
                        setSelectedEra(era);
                      }}
                      className={`shrink-0 whitespace-nowrap px-3.5 py-2 min-h-[44px] sm:min-h-[40px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                        active
                          ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                          : 'bg-surface-muted text-ink-primary border-control-border hover:bg-border-hairline'
                      }`}
                    >
                      {era} ({count})
                    </button>
                  );
                })}
              </div>
            </HorizontalScrollStrip>
          </div>

          {/* Matching Local Stories Strip for Selected Era Chapter or All Eras */}
          {!isPrinting && matchingChapterStories.length > 0 && (
            <div
              data-testid="timeline-chapter-stories"
              className="print-hidden rounded-xl bg-paper-bg border border-border-hairline p-3.5 space-y-2"
            >
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-potteries-brick">
                <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {selectedEra === 'All'
                    ? `Local Stories across All Eras (${matchingChapterStories.length})`
                    : `Local Stories from the ${selectedEra} Era`}
                </span>
              </div>
              {selectedEra === 'All' ? (
                <HorizontalScrollStrip
                  alwaysScrollable
                  surfaceColor="#171614"
                  nudgeLabel="local stories"
                >
                  <div className="flex items-center gap-2 w-max">
                    {matchingChapterStories.map((story) =>
                      onOpenStory ? (
                        <button
                          key={story.id}
                          type="button"
                          onClick={() => onOpenStory(story.id, ALL_LOCAL_STORY_IDS)}
                          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-card-surface border border-control-border text-xs font-semibold text-ink-primary hover:border-potteries-brick hover:text-potteries-brick transition-colors cursor-pointer"
                        >
                          <span>{story.title}</span>
                          <span className="text-ink-secondary font-normal">
                            · {story.walk.shortLabel}
                          </span>
                        </button>
                      ) : (
                        <a
                          key={story.id}
                          href={`#tab=explore&q=${encodeURIComponent(story.title)}`}
                          className="shrink-0 inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-card-surface border border-control-border text-xs font-semibold text-ink-primary hover:border-potteries-brick hover:text-potteries-brick transition-colors"
                        >
                          <span>{story.title}</span>
                          <span className="text-ink-secondary font-normal">
                            · {story.walk.shortLabel}
                          </span>
                        </a>
                      )
                    )}
                  </div>
                </HorizontalScrollStrip>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {matchingChapterStories.map((story) =>
                    onOpenStory ? (
                      <button
                        key={story.id}
                        type="button"
                        onClick={() => onOpenStory(story.id, ALL_LOCAL_STORY_IDS)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-card-surface border border-control-border text-xs font-semibold text-ink-primary hover:border-potteries-brick hover:text-potteries-brick transition-colors cursor-pointer"
                      >
                        <span>{story.title}</span>
                        <span className="text-ink-secondary font-normal">
                          · {story.walk.shortLabel}
                        </span>
                      </button>
                    ) : (
                      <a
                        key={story.id}
                        href={`#tab=explore&q=${encodeURIComponent(story.title)}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-card-surface border border-control-border text-xs font-semibold text-ink-primary hover:border-potteries-brick hover:text-potteries-brick transition-colors"
                      >
                        <span>{story.title}</span>
                        <span className="text-ink-secondary font-normal">
                          · {story.walk.shortLabel}
                        </span>
                      </a>
                    )
                  )}
                </div>
              )}
            </div>
          )}

          {focusedEvent && (
            <SearchMatchBanner onReturnToSearch={onReturnToSearch} onClearFocus={onClearFocus}>
              Showing search match:{' '}
              <strong>
                {focusedEvent.year} — {focusedEvent.title}
              </strong>
            </SearchMatchBanner>
          )}

          {filteredEvents.length === 0 ? (
            <EmptyFilterState
              message="No timeline entries match the current era and keyword filter."
              resetLabel={hasFilters ? 'Reset timeline filters' : undefined}
              onReset={
                hasFilters
                  ? () => {
                      setSelectedEra('All');
                      handleKeywordChange('');
                    }
                  : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Chronological Feed (7 cols on desktop, appears below mobile Era Map Panel on < lg) */}
              <div
                ref={listRef}
                className="order-2 lg:order-1 lg:col-span-7 relative border-l-2 border-border-hairline ml-2 sm:ml-3 space-y-5 pl-4 sm:pl-6"
              >
                {filteredEvents.map((ev) => {
                  const meta = timelineMetaById.get(ev.id);
                  if (!meta) return null;
                  const isFocused = focusedItemId === meta.recordId;
                  const isSynced = activeEventId === ev.id;
                  const isCompactRow =
                    !isPrinting &&
                    scanDensity === 'compact' &&
                    !isFocused &&
                    !expandedCompactIds.has(ev.id);
                  const isExpandedFromCompact =
                    !isPrinting &&
                    scanDensity === 'compact' &&
                    (isFocused || expandedCompactIds.has(ev.id));

                  return (
                    <TimelineCard
                      key={ev.id}
                      meta={meta}
                      isFocused={isFocused}
                      isSynced={isSynced}
                      isCompactRow={isCompactRow}
                      isExpandedFromCompact={isExpandedFromCompact}
                      isPrinting={isPrinting}
                      onActivateEvent={handleActivateEvent}
                      onToggleCompactExpand={handleToggleCompactExpand}
                      onSelectImage={onSelectImage}
                      onShowOnMap={onJumpToMap ? handleCardShowOnMap : undefined}
                      onJumpToCompare={onJumpToCompare}
                      onOpenStory={onOpenStory}
                    />
                  );
                })}
              </div>

              {/* Synchronized Sticky Era Map Panel (surfaced above timeline cards on mobile, bounded sticky 5-col rail on desktop) */}
              <aside
                ref={eraAsideRef}
                aria-label="Synchronized Era Map Panel"
                className="print-hidden order-1 lg:order-2 lg:col-span-5 lg:sticky lg:top-[calc(var(--sticky-nav-height,57px)+var(--sticky-subbar-height,7.5rem)+1rem)] lg:max-h-[calc(100vh-var(--sticky-nav-height,57px)-var(--sticky-subbar-height,7.5rem)-2rem)] rounded-xl bg-paper-bg/60 border border-border-hairline flex flex-col overflow-hidden"
              >
                <div className="shrink-0 px-4 pt-3.5 pb-3 border-b border-border-hairline flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 bg-paper-bg/60">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1 text-xs font-mono-ref uppercase tracking-wider text-potteries-brick">
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Era Spatial Context · {spatialLayer.era}</span>
                    </span>
                    <h3 className="text-base font-medium text-ink-primary leading-snug mt-0.5">
                      {spatialLayer.heading}
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      ref={inlineShowMapBtnRef}
                      type="button"
                      aria-expanded={mobileEraMapOpen}
                      aria-controls="timeline-era-map-body"
                      onClick={() => setMobileEraMapOpen((prev) => !prev)}
                      className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] rounded-lg bg-card-surface border border-control-border text-ink-primary text-xs font-semibold hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      <span>{mobileEraMapOpen ? 'Hide map' : 'Show map'}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 motion-reduce:transition-none ${
                          mobileEraMapOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {onJumpToMap && (
                      <button
                        type="button"
                        onClick={() =>
                          onJumpToMap(
                            highlightedLandmarkId ??
                              spatialLayer.landmarks[0]?.landmarkId ??
                              '962-leek-road',
                            activeMapHandoff
                          )
                        }
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] lg:min-h-[32px] rounded-lg bg-[#1F4E5F] text-white text-xs font-semibold hover:bg-[#163B49] cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Full Map</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="relative lg:flex-1 lg:min-h-0 flex flex-col">
                  <div className="relative lg:flex-1 lg:min-h-0 flex flex-col">
                    {/* biome-ignore lint/a11y/useSemanticElements: scrollable region needs role="region" for keyboard scrollability */}
                    <div
                      ref={eraScrollBodyRef}
                      id="timeline-era-map-body"
                      role="region"
                      aria-label="Era spatial context map layers and plates"
                      // biome-ignore lint/a11y/noNoninteractiveTabindex: scrollable container must be keyboard-focusable so keyboard users can scroll hidden layers into view
                      tabIndex={0}
                      onScroll={syncRailScrollCue}
                      className={`${mobileEraMapOpen ? `block ${DISCLOSURE_REVEAL_CLASS}` : 'hidden lg:block'} px-4 pt-3 pb-3 lg:pb-8 lg:scroll-pb-8 space-y-3 lg:flex-1 lg:min-h-0 lg:overflow-y-auto spatial-scroll focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-brick`}
                    >
                      {/* Map Plate + Circular CSS Landmark Pins (scoped to active plate) */}
                      {activeMapItem && (
                        <>
                          <div className="relative space-y-2 lg:space-y-0">
                            <EraMapPlateStage
                              activeMapItem={activeMapItem}
                              activePlatePins={activePlatePins}
                              highlightedLandmarkId={highlightedLandmarkId}
                              activeMapHandoff={activeMapHandoff}
                              variant="panel"
                              onJumpToMap={onJumpToMap}
                            />

                            <button
                              type="button"
                              onClick={() =>
                                onSelectImage?.(activeMapItem, mapInspectLightboxItems)
                              }
                              className="w-full lg:w-auto lg:absolute lg:bottom-2 lg:right-2 px-2.5 py-1.5 min-h-[44px] lg:min-h-[32px] rounded bg-scrim-espresso/85 text-ink-primary text-xs font-mono-ref hover:bg-potteries-brick cursor-pointer"
                            >
                              Inspect map plate
                            </button>
                          </div>

                          {/* Interactive numbered legend strip (always on mobile <lg, and on desktop when dense pins collapse to numbered markers) */}
                          {activePlatePins.length > 0 && (
                            /* biome-ignore lint/a11y/useSemanticElements: landmark legend uses ARIA group */
                            <div
                              data-testid="timeline-mobile-pin-legend"
                              role="group"
                              aria-label="Era map landmarks"
                              className={`${
                                shouldUseCompactDesktopPins(activePlatePins)
                                  ? 'flex'
                                  : 'lg:hidden flex'
                              } flex-wrap items-center gap-1.5`}
                            >
                              {visibleLegendPins.map(({ pin, idx }) => {
                                const isActivePin = pin.landmarkId === highlightedLandmarkId;
                                return (
                                  <button
                                    key={`legend-${pin.landmarkId}`}
                                    type="button"
                                    onClick={() => onJumpToMap?.(pin.landmarkId, activeMapHandoff)}
                                    aria-label={`${idx + 1}. ${pin.label}`}
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[44px] lg:min-h-[32px] rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                                      isActivePin
                                        ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                                        : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                                    }`}
                                  >
                                    <span
                                      aria-hidden="true"
                                      className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full text-xs font-mono-ref font-semibold leading-none ${
                                        isActivePin
                                          ? 'bg-card-surface text-potteries-brick'
                                          : 'bg-[#1F4E5F] text-white'
                                      }`}
                                    >
                                      {idx + 1}
                                    </span>
                                    <span>{pin.label}</span>
                                  </button>
                                );
                              })}
                              {isDenseLegend && !isPrinting && (
                                <button
                                  type="button"
                                  data-testid="timeline-legend-expand-toggle"
                                  aria-expanded={legendExpanded}
                                  onClick={() =>
                                    setExpandedLegendKey((prev) =>
                                      prev === activeLegendKey ? null : activeLegendKey
                                    )
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] lg:min-h-[32px] rounded-full text-xs font-semibold border border-control-border bg-surface-muted text-blue-brick hover:bg-border-hairline cursor-pointer transition-colors"
                                >
                                  {legendExpanded
                                    ? 'Show fewer landmarks'
                                    : `+${hiddenLegendCount} more landmarks`}
                                </button>
                              )}
                            </div>
                          )}
                        </>
                      )}

                      <EraMapPlateNotices
                        isAlternatePlateWithoutPins={isAlternatePlateWithoutPins}
                        alternatePlateCoverageNotice={
                          spatialLayer.plateCoverageByFile?.[activeMapFile]?.notice ?? null
                        }
                        onReturnToPrimaryPlate={() => setOverrideMapFile(null)}
                        primaryMapLabel={spatialLayer.mapLabel}
                        isHighlightedLandmarkUnpinned={isHighlightedLandmarkUnpinned}
                        highlightedLandmark={highlightedLandmark}
                      />

                      {/* Map Layer Switcher */}
                      {spatialLayer.alternateMapFiles.length > 0 && (
                        <div className="space-y-1">
                          <span className="block text-xs font-mono-ref text-ink-secondary">
                            Map layer:
                          </span>
                          {/* biome-ignore lint/a11y/useSemanticElements: map layer selector uses ARIA group */}
                          <div
                            role="group"
                            aria-label="Era map layers"
                            className="flex flex-wrap items-stretch gap-1.5"
                          >
                            {[spatialLayer.mapFile, ...spatialLayer.alternateMapFiles].map(
                              (file) => {
                                const item = eraPlatesByFile.get(file);
                                const active = activeMapFile === file;
                                const buttonLabel = formatEraMapLayerLabel(file, item);
                                return (
                                  <button
                                    key={file}
                                    type="button"
                                    title={item?.caption ?? buttonLabel}
                                    aria-pressed={active}
                                    onClick={() =>
                                      setOverrideMapFile(
                                        file === spatialLayer.mapFile
                                          ? null
                                          : { era: effectiveSpatialEra, file }
                                      )
                                    }
                                    className={`max-w-full px-2.5 py-1.5 min-h-[44px] lg:min-h-[32px] rounded text-xs font-mono-ref leading-snug whitespace-normal border cursor-pointer transition-colors text-left ${
                                      active
                                        ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                                        : 'bg-card-surface text-blue-brick border-control-border hover:bg-surface-muted'
                                    }`}
                                  >
                                    <span className="line-clamp-2">{buttonLabel}</span>
                                  </button>
                                );
                              }
                            )}
                          </div>
                        </div>
                      )}

                      <p className="text-base text-ink-secondary leading-relaxed">
                        {spatialLayer.summary}
                      </p>

                      {/* Era Plate Strip (single-row horizontal strip on desktop & mobile) */}
                      {eraStripItems.length > 0 && (
                        <div className="space-y-1.5 pt-2 border-t border-border-hairline">
                          <span className="block text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                            Key Era Plates ({eraStripItems.length})
                          </span>
                          <HorizontalScrollStrip
                            key={effectiveSpatialEra}
                            alwaysScrollable
                            surfaceColor="#171614"
                            nudgeLabel="key era plates"
                          >
                            <div
                              data-testid="timeline-era-plates-strip"
                              className="flex items-center gap-2 w-max"
                            >
                              {eraStripItems.map((item) => {
                                const useStripMatte = shouldUseArchivalMatte(item.variant, 4 / 3);
                                return (
                                  <button
                                    key={item.file}
                                    type="button"
                                    onClick={() => onSelectImage?.(item, eraStripItems)}
                                    aria-label={`Inspect era plate: ${item.caption}`}
                                    className={`shrink-0 w-[92px] aspect-[4/3] rounded-lg overflow-hidden border border-control-border hover:border-potteries-brick cursor-pointer transition-colors ${
                                      useStripMatte
                                        ? 'flex items-center justify-center bg-surface-muted/80 p-1'
                                        : 'bg-surface-muted'
                                    }`}
                                  >
                                    <ResponsivePicture
                                      file={item.file}
                                      alt={item.alt}
                                      variant={item.variant}
                                      mode="thumbnail"
                                      sizes="96px"
                                      loading="lazy"
                                      pictureClassName={
                                        useStripMatte
                                          ? 'flex items-center justify-center w-full h-full'
                                          : 'w-full h-full block'
                                      }
                                      className={
                                        useStripMatte
                                          ? 'max-w-full max-h-full w-auto h-auto object-contain'
                                          : 'w-full h-full object-cover'
                                      }
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          </HorizontalScrollStrip>
                        </div>
                      )}
                    </div>
                    {railHasMoreBelow && (
                      <div
                        data-testid="timeline-rail-bottom-fade"
                        aria-hidden="true"
                        className="print-hidden hidden lg:block pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-linear-to-t from-paper-bg via-paper-bg/85 to-transparent"
                      />
                    )}
                  </div>
                  {railHasMoreBelow && (
                    <div
                      data-testid="timeline-rail-scroll-cue"
                      className="hidden lg:flex items-center justify-center border-t border-border-hairline bg-paper-bg px-3 py-1.5 shrink-0"
                    >
                      <button
                        type="button"
                        onClick={handleScrollRailDown}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-full bg-card-surface border border-control-border text-xs font-medium text-ink-secondary hover:text-ink-primary hover:bg-surface-muted shadow-card transition-colors cursor-pointer"
                      >
                        <span>More layers &amp; plates</span>
                        <ChevronDown
                          className="w-3.5 h-3.5 text-potteries-brick"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          )}
        </>
      )}

      {/* Sticky Mobile Era Map Launcher (<lg, only shown once inline Era Spatial Context card scrolls out of view) */}
      {!isPrinting &&
        !showChapterBrowser &&
        filteredEvents.length > 0 &&
        inlineEraCardOutOfView &&
        !mobileEraMapOpen && (
          <div
            data-testid="timeline-mobile-map-launcher-bar"
            className="print-hidden miniplayer-reveal lg:hidden fixed left-1/2 -translate-x-1/2 bottom-[calc(var(--mobile-bottom-nav-height,4.25rem)+0.75rem)] z-30 max-w-[calc(100vw-1.5rem)]"
          >
            <button
              ref={mobileDrawerLauncherRef}
              type="button"
              data-testid="timeline-mobile-map-launcher"
              aria-haspopup="dialog"
              aria-expanded={mobileDrawerOpen}
              onClick={() => setMobileDrawerOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-ink-primary text-scrim-espresso border border-white/20 shadow-floating hover:bg-potteries-brick text-xs font-semibold cursor-pointer transition-colors"
            >
              <Layers className="w-4 h-4 text-scrim-espresso shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[240px]">
                Era Map · {spatialLayer.era}
                {highlightedLandmark ? ` · ${highlightedLandmark.shortTitle}` : ''}
              </span>
            </button>
          </div>
        )}

      {/* Accessible Mobile Era Map Drawer (<lg) */}
      {!isPrinting && mobileDrawerOpen && activeMapItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Era Map Drawer — ${spatialLayer.era}`}
          data-testid="timeline-mobile-map-drawer"
          className="print-hidden backdrop-reveal lg:hidden fixed inset-0 z-50 flex items-end justify-center bg-scrim-espresso/75 backdrop-blur-xs"
        >
          <button
            type="button"
            aria-label="Close era map drawer backdrop"
            tabIndex={-1}
            onClick={closeMobileDrawer}
            className="absolute inset-0 w-full h-full cursor-default"
          />
          <div
            ref={mobileDrawerDialogRef}
            className="sheet-reveal relative z-10 w-full max-w-xl max-h-[82vh] bg-paper-bg rounded-t-2xl border-t border-border-hairline shadow-modal flex flex-col overflow-hidden"
          >
            <div className="shrink-0 px-4 py-3 border-b border-border-hairline flex items-center justify-between gap-2 bg-paper-bg">
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1 text-xs font-mono-ref uppercase tracking-wider text-potteries-brick">
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Era Map · {spatialLayer.era}</span>
                </span>
                <h3 className="text-sm font-semibold text-ink-primary leading-snug truncate">
                  {spatialLayer.heading}
                </h3>
              </div>
              <button
                ref={mobileDrawerCloseBtnRef}
                type="button"
                aria-label="Close era map drawer"
                onClick={closeMobileDrawer}
                className="shrink-0 inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-card-surface border border-control-border text-ink-primary hover:bg-surface-muted cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3">
              <EraMapPlateStage
                activeMapItem={activeMapItem}
                activePlatePins={activePlatePins}
                highlightedLandmarkId={highlightedLandmarkId}
                activeMapHandoff={activeMapHandoff}
                variant="drawer"
                onJumpToMap={onJumpToMap}
              />

              <div className="flex flex-wrap items-center gap-2">
                {onJumpToMap && (
                  <button
                    type="button"
                    onClick={() => {
                      closeMobileDrawer();
                      onJumpToMap(
                        highlightedLandmarkId ??
                          spatialLayer.landmarks[0]?.landmarkId ??
                          '962-leek-road',
                        activeMapHandoff
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-[#1F4E5F] text-white text-xs font-semibold hover:bg-[#163B49] cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Open Full Map</span>
                  </button>
                )}
                {onSelectImage && (
                  <button
                    type="button"
                    onClick={() => {
                      closeMobileDrawer();
                      onSelectImage(activeMapItem, mapInspectLightboxItems);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-card-surface border border-control-border text-ink-primary text-xs font-semibold hover:bg-surface-muted cursor-pointer"
                  >
                    <span>Inspect map plate</span>
                  </button>
                )}
              </div>

              <EraMapPlateNotices
                isAlternatePlateWithoutPins={isAlternatePlateWithoutPins}
                alternatePlateCoverageNotice={
                  spatialLayer.plateCoverageByFile?.[activeMapFile]?.notice ?? null
                }
                onReturnToPrimaryPlate={() => setOverrideMapFile(null)}
                primaryMapLabel={spatialLayer.mapLabel}
                isHighlightedLandmarkUnpinned={isHighlightedLandmarkUnpinned}
                highlightedLandmark={highlightedLandmark}
                testIdPrefix="timeline-drawer"
              />

              {activePlatePins.length > 0 && (
                /* biome-ignore lint/a11y/useSemanticElements: mobile drawer landmark list uses ARIA group */
                <div
                  role="group"
                  aria-label="Era map drawer landmarks"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {activePlatePins.map((pin, idx) => {
                    const isActivePin = pin.landmarkId === highlightedLandmarkId;
                    return (
                      <button
                        key={`drawer-legend-${pin.landmarkId}`}
                        type="button"
                        onClick={() => {
                          closeMobileDrawer();
                          onJumpToMap?.(pin.landmarkId, activeMapHandoff);
                        }}
                        aria-label={`${idx + 1} ${pin.label}, open on Full Map`}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[40px] rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                          isActivePin
                            ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                            : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-flex items-center justify-center min-w-[20px] h-5 px-1 rounded-full text-xs font-mono-ref font-semibold leading-none ${
                            isActivePin
                              ? 'bg-card-surface text-potteries-brick'
                              : 'bg-[#1F4E5F] text-white'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span>{pin.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {spatialLayer.alternateMapFiles.length > 0 && (
                /* biome-ignore lint/a11y/useSemanticElements: drawer map layer switcher uses ARIA group */
                <div
                  role="group"
                  aria-label="Drawer era map layers"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {[spatialLayer.mapFile, ...spatialLayer.alternateMapFiles].map((file) => {
                    const item = eraPlatesByFile.get(file);
                    const active = activeMapFile === file;
                    return (
                      <button
                        key={`drawer-layer-${file}`}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          setOverrideMapFile(
                            file === spatialLayer.mapFile
                              ? null
                              : { era: effectiveSpatialEra, file }
                          )
                        }
                        className={`px-2.5 py-1.5 min-h-[44px] rounded text-xs font-mono-ref border cursor-pointer transition-colors text-left ${
                          active
                            ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                            : 'bg-card-surface text-blue-brick border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        {formatEraMapLayerLabel(file, item)}
                      </button>
                    );
                  })}
                </div>
              )}

              <p
                data-testid="timeline-drawer-era-summary"
                className="text-sm text-ink-secondary leading-relaxed"
              >
                {spatialLayer.summary}
              </p>

              {eraStripItems.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-border-hairline">
                  <span className="block text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    Key Era Plates ({eraStripItems.length})
                  </span>
                  <HorizontalScrollStrip
                    key={`drawer-${effectiveSpatialEra}`}
                    alwaysScrollable
                    surfaceColor="#171614"
                    nudgeLabel="key era plates"
                  >
                    <div
                      data-testid="timeline-drawer-era-plates-strip"
                      className="flex items-center gap-2 w-max"
                    >
                      {eraStripItems.map((item) => {
                        const useStripMatte = shouldUseArchivalMatte(item.variant, 4 / 3);
                        return (
                          <button
                            key={`drawer-strip-${item.file}`}
                            type="button"
                            onClick={() => {
                              closeMobileDrawer();
                              onSelectImage?.(item, eraStripItems);
                            }}
                            aria-label={`Inspect era plate: ${item.caption}`}
                            className={`shrink-0 w-[92px] aspect-[4/3] rounded-lg overflow-hidden border border-control-border hover:border-potteries-brick cursor-pointer transition-colors ${
                              useStripMatte
                                ? 'flex items-center justify-center bg-surface-muted/80 p-1'
                                : 'bg-surface-muted'
                            }`}
                          >
                            <ResponsivePicture
                              file={item.file}
                              alt={item.alt}
                              variant={item.variant}
                              mode="thumbnail"
                              sizes="96px"
                              loading="lazy"
                              pictureClassName={
                                useStripMatte
                                  ? 'flex items-center justify-center w-full h-full'
                                  : 'w-full h-full block'
                              }
                              className={
                                useStripMatte
                                  ? 'max-w-full max-h-full w-auto h-auto object-contain'
                                  : 'w-full h-full object-cover'
                              }
                            />
                          </button>
                        );
                      })}
                    </div>
                  </HorizontalScrollStrip>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
