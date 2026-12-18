import { ChevronDown, Columns2, Footprints, Layers, MapPin, X } from 'lucide-react';
import { memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { findComparisonIdsForLandmark, getComparisonPairLabel } from '../data/comparisonPairsIndex';
import { resolveEvidenceItems, TIMELINE_EVIDENCE } from '../data/evidenceLinks';
import { GALLERY_BY_FILE } from '../data/galleryData';
import { LANDMARK_INDEX_BY_ID, type LandmarkIndexEntry } from '../data/landmarkIndex';
import { SOURCES, type SourceId } from '../data/sources';
import { TIMELINE } from '../data/timelineData';
import {
  resolveTimelineMapHandoff,
  type SpatialPinLabelPlacement,
  TIMELINE_SPATIAL_LAYERS,
  type TimelineEraFilter,
} from '../data/timelineSpatialLayers';
import { type GalleryItem, TIMELINE_ERAS, type TimelineEvent } from '../data/types';
import { useRecordFocusHandoff } from '../hooks/useRecordFocusHandoff';
import { useTabSearchQuerySync } from '../hooks/useTabSearchQuerySync';
import type { MapUrlParams } from '../utils/hashState';
import { getVariantAspectRatio, shouldUseArchivalMatte } from '../utils/mediaFraming';
import { getTimelineRecordId } from '../utils/recordIds';
import { matchesTimelineQuery, normalizeQuery } from '../utils/searchPredicates';
import { getWalkingDistanceFromHome, type WalkingDistanceInfo } from '../utils/walkingDistance';
import { CitationList, PrintModeContext } from './CitationList';
import { EmptyFilterState } from './EmptyFilterState';
import { EvidencePills } from './EvidencePills';
import { HorizontalScrollStrip } from './HorizontalScrollStrip';
import { ResponsivePicture } from './ResponsivePicture';
import { SearchInput } from './SearchInput';
import { SearchMatchBanner } from './SearchMatchBanner';

const ERAS: readonly TimelineEraFilter[] = ['All', ...TIMELINE_ERAS];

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
}

const PRECOMPUTED_TIMELINE_META_BY_ID = new Map<string, PrecomputedTimelineEventMeta>(
  TIMELINE.map((ev) => {
    const evidenceFiles = TIMELINE_EVIDENCE[ev.id] ?? [];
    const evidenceItems = resolveEvidenceItems(evidenceFiles);
    const leadPhoto = evidenceItems[0] ?? null;
    const useLeadMatte = leadPhoto ? shouldUseArchivalMatte(leadPhoto.variant, 4 / 3) : false;
    const landmark = ev.landmarkId ? (LANDMARKS_BY_ID.get(ev.landmarkId) ?? null) : null;
    const walk = landmark ? getWalkingDistanceFromHome(landmark.lat, landmark.lon) : null;
    const comparisonPairIds = landmark ? findComparisonIdsForLandmark(landmark.id) : [];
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
      },
    ];
  })
);

const ERA_PLATE_ITEMS_BY_ERA: Record<TimelineEraFilter, GalleryItem[]> = Object.fromEntries(
  (Object.keys(TIMELINE_SPATIAL_LAYERS) as TimelineEraFilter[]).map((era) => [
    era,
    resolveEvidenceItems(TIMELINE_SPATIAL_LAYERS[era].eraPlateFiles),
  ])
) as Record<TimelineEraFilter, GalleryItem[]>;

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
}: TimelineCardBodyProps) {
  const {
    event: ev,
    evidenceItems,
    leadPhoto,
    useLeadMatte,
    landmark,
    walk,
    comparisonPairIds,
  } = meta;

  if (isCompactRow) {
    return (
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold tabular-nums px-2 py-0.5 rounded-full bg-ink-primary text-white">
              {ev.year}
            </span>
            <span className="text-xs font-medium tabular-nums px-2 py-0.5 rounded-full bg-surface-muted text-ink-secondary">
              {ev.era}
            </span>
            {walk && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-white border border-border-hairline text-[#1F4E5F]">
                <Footprints className="w-3 h-3 text-potteries-brick shrink-0" aria-hidden="true" />
                <span>{walk.shortLabel}</span>
              </span>
            )}
          </div>
          <h3 className="text-base font-medium text-ink-primary leading-snug">{ev.title}</h3>
          <p className="text-xs text-ink-secondary line-clamp-1">{ev.detail}</p>
        </div>
        <button
          type="button"
          aria-expanded={false}
          onClick={() => onToggleCompactExpand(ev.id)}
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-white border border-control-border text-xs font-semibold text-blue-brick hover:bg-surface-muted transition-colors cursor-pointer"
        >
          <span>Expand</span>
          <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </button>
      </div>
    );
  }

  const hasMultiplePairs = comparisonPairIds.length > 1;

  return (
    <div className="flex flex-col md:flex-row gap-4">
      {leadPhoto && (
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
                  ? 'max-w-full max-h-full w-auto h-auto object-contain group-hover:scale-[1.01] transition-transform duration-200 motion-reduce:transform-none'
                  : 'w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200 motion-reduce:transform-none'
              }
            />
          </button>
        </div>
      )}

      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold tabular-nums px-2.5 py-0.5 rounded-full bg-ink-primary text-white">
              {ev.year}
            </span>
            <span className="text-xs font-medium tabular-nums px-2.5 py-0.5 rounded-full bg-surface-muted text-ink-secondary">
              {ev.era}
            </span>
            {walk && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white border border-border-hairline text-[#1F4E5F]">
                <Footprints className="w-3 h-3 text-potteries-brick shrink-0" aria-hidden="true" />
                <span>{walk.shortLabel}</span>
              </span>
            )}
          </div>
          {isExpandedFromCompact && !isFocused && (
            <button
              type="button"
              aria-expanded={true}
              onClick={() => onToggleCompactExpand(ev.id)}
              className="print-hidden shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-white border border-control-border text-xs font-semibold text-blue-brick hover:bg-surface-muted transition-colors cursor-pointer"
            >
              <span>Collapse</span>
              <ChevronDown
                className="w-3.5 h-3.5 shrink-0 rotate-180 transition-transform duration-150 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </button>
          )}
        </div>

        <h3 className="text-lg sm:text-xl font-medium text-ink-primary leading-snug">{ev.title}</h3>
        <p className="prose-measure text-ink-secondary">{ev.detail}</p>

        <div className="print-hidden flex flex-wrap items-center gap-2 pt-1">
          {landmark && onShowOnMap && (
            <button
              type="button"
              onClick={() => onShowOnMap(landmark.id, ev.era)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-xs font-semibold transition-colors cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Show on Map ({landmark.shortTitle})</span>
            </button>
          )}
          {comparisonPairIds.length > 0 &&
            onJumpToCompare &&
            comparisonPairIds.map((pairId) => (
              <button
                key={pairId}
                type="button"
                onClick={() => onJumpToCompare(pairId)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-xl bg-paper-bg text-[#1F4E5F] border border-control-border hover:bg-surface-muted text-xs font-semibold transition-colors cursor-pointer"
              >
                <Columns2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {hasMultiplePairs
                    ? `Compare: ${getComparisonPairLabel(pairId)}`
                    : 'Compare Then & Now'}
                </span>
              </button>
            ))}
        </div>

        {evidenceItems.length > 0 && (
          <EvidencePills items={evidenceItems} onSelectImage={onSelectImage} maxVisible={6} />
        )}

        <TimelineSourcesDisclosure sourceIds={ev.sourceIds} isPrinting={isPrinting} />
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
}: TimelineCardProps) {
  const handleActivate = useCallback(() => {
    onActivateEvent(meta.event.id);
  }, [onActivateEvent, meta.event.id]);

  return (
    /* biome-ignore lint/a11y/useKeyWithClickEvents: keyboard users sync era map via onFocus on tabIndex=-1 article and inner controls */
    <article
      data-record-id={meta.recordId}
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
      />
    </article>
  );
});

function getPinLabelPositionClasses(placement: SpatialPinLabelPlacement = 'top'): string {
  switch (placement) {
    case 'bottom':
      return 'top-full left-1/2 -translate-x-1/2 mt-1.5';
    case 'left':
      return 'right-full top-1/2 -translate-y-1/2 mr-1.5';
    case 'right':
      return 'left-full top-1/2 -translate-y-1/2 ml-1.5';
    default:
      return 'bottom-full left-1/2 -translate-x-1/2 mb-1.5';
  }
}

function formatEraMapLayerLabel(file: string, item?: GalleryItem): string {
  const dateLabel = item?.date?.trim() || file;
  const sheetMatch = file.match(/staffs_(\d{3}_[ns][ew])/i);
  if (sheetMatch) {
    return `${dateLabel} · OS 6-in Map`;
  }
  const epwMatch = file.match(/(epw\d+)/i);
  if (epwMatch) {
    const placeHint = item?.caption
      .replace(/^.*?—\s*/, '')
      .split(/[.,(]/)[0]
      .trim()
      .slice(0, 26);
    return placeHint ? `${dateLabel} · Aerial (${placeHint})` : `${dateLabel} · Aerial View`;
  }
  if (!item?.caption) return dateLabel;
  // Derive concise descriptor from caption by stripping leading date/year and trimming to first clause
  const stripped = item.caption
    .replace(/^\s*(?:circa\s+|c\.\s*)?\d{4}(?:[–-]\d{2,4})?\s*/i, '')
    .replace(
      /^(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\s*/i,
      ''
    )
    .replace(/^[-–—:·,\s]+/, '');
  const shortClause = stripped.split(/[—–(]/)[0].trim();
  const compact = shortClause.length > 28 ? `${shortClause.slice(0, 27).trimEnd()}…` : shortClause;
  return compact ? `${dateLabel} · ${compact}` : dateLabel;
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
      <summary className="list-none inline-flex items-center gap-1.5 min-h-[36px] text-ink-secondary hover:text-ink-primary font-medium cursor-pointer py-1.5">
        <span>Sources ({sourceIds.length})</span>
        <ChevronDown
          className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </summary>
      {(isPrinting || hasOpened) && (
        <div className="pt-2">
          <CitationList sourceIds={sourceIds} sources={SOURCES} compact />
        </div>
      )}
    </details>
  );
}

interface TimelineTabProps {
  onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  onJumpToMap?: (landmarkId: string, mapOverrides?: Partial<MapUrlParams>) => void;
  onJumpToCompare?: (pairId: string) => void;
  focusedItemId?: string | null;
  focusRequestNonce?: number;
  initialQuery?: string | null;
  onQueryChange?: (query: string) => void;
  selectedEra?: TimelineEraFilter;
  onEraChange?: (era: TimelineEraFilter) => void;
  onClearFocus?: () => void;
  onReturnToSearch?: () => void;
}

export default function TimelineTab({
  onSelectImage,
  onJumpToMap,
  onJumpToCompare,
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
  const mobileDrawerLauncherRef = useRef<HTMLButtonElement | null>(null);
  const mobileDrawerCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const lastHandledFocusKeyRef = useRef<string | null>(null);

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

  const validSpatialMapFiles = [spatialLayer.mapFile, ...spatialLayer.alternateMapFiles];
  const activeMapFile =
    overrideMapFile &&
    overrideMapFile.era === effectiveSpatialEra &&
    validSpatialMapFiles.includes(overrideMapFile.file)
      ? overrideMapFile.file
      : spatialLayer.mapFile;
  const activeMapItem =
    GALLERY_BY_FILE.get(activeMapFile) ?? GALLERY_BY_FILE.get(spatialLayer.mapFile);

  const spatialMapStateRef = useRef({ effectiveSpatialEra, activeMapFile });
  spatialMapStateRef.current = { effectiveSpatialEra, activeMapFile };

  const handleActivateEvent = useCallback((eventId: string) => {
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
  const eraStripItems = ERA_PLATE_ITEMS_BY_ERA[effectiveSpatialEra];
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

  // Close mobile era map drawer on Escape and restore focus to the sticky launcher button
  const closeMobileDrawer = useCallback(() => {
    setMobileDrawerOpen(false);
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => {
        mobileDrawerLauncherRef.current?.focus();
      });
    } else {
      mobileDrawerLauncherRef.current?.focus();
    }
  }, []);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    mobileDrawerCloseBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMobileDrawer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileDrawerOpen, closeMobileDrawer]);

  const hasFilters = selectedEra !== 'All' || keyword.trim().length > 0;
  const stickyEraBarRef = useRef<HTMLDivElement | null>(null);

  // Sync CSS custom property --sticky-subbar-height with sticky era bar height (WCAG 2.4.11)
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isPrinting) {
      document.documentElement.style.removeProperty('--sticky-subbar-height');
      return;
    }

    const bar = stickyEraBarRef.current;
    if (!bar) return;

    const syncStickySubbarHeight = () => {
      const measured = Math.ceil(bar.getBoundingClientRect().height);
      if (measured > 0) {
        document.documentElement.style.setProperty('--sticky-subbar-height', `${measured}px`);
      } else {
        document.documentElement.style.removeProperty('--sticky-subbar-height');
      }
    };

    syncStickySubbarHeight();

    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(syncStickySubbarHeight);
      observer.observe(bar);
    }
    window.addEventListener('resize', syncStickySubbarHeight);

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', syncStickySubbarHeight);
      document.documentElement.style.removeProperty('--sticky-subbar-height');
    };
  }, [isPrinting]);

  return (
    <section className="bg-white rounded-2xl border border-border-hairline shadow-card p-6 space-y-5">
      <div>
        <h2 className="text-2xl font-semibold mb-1">Chronological History: Deep Time–2026</h2>
        <p className="prose-measure text-ink-secondary">
          From Carboniferous Coal Measures, Bronze Age and Roman Stoke, and Anglo-Saxon Bucknall
          through Domesday Book, Hulton Abbey coal pits, Victorian Finney Gardens, WWI, the 1942 air
          raid, Alderman Timmis’s 1946 O.B.E., and the early-1950s renumbering.
        </p>
      </div>

      {/* Keyword Filter */}
      <div className="print-hidden pt-1">
        <SearchInput
          id="timeline-search"
          inputRef={searchInputRef}
          label="Filter timeline events by keyword"
          value={keyword}
          onChange={handleKeywordChange}
          placeholder="Filter timeline by keyword or year…"
          clearLabel="Clear timeline filter"
        />
      </div>

      {/* Sticky Era Filter & Density Strip */}
      <div
        ref={stickyEraBarRef}
        data-testid="timeline-sticky-era-bar"
        className="print-hidden sticky top-0 md:top-[var(--sticky-nav-height,57px)] z-20 -mx-6 px-6 py-2.5 bg-white/95 backdrop-blur-sm border-y border-border-hairline space-y-2"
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
              className={`px-3 py-1 min-h-[36px] rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                scanDensity === 'detailed'
                  ? 'bg-blue-brick text-white shadow-card'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              Detailed
            </button>
            <button
              type="button"
              aria-pressed={scanDensity === 'compact'}
              onClick={() => setScanDensity('compact')}
              className={`px-3 py-1 min-h-[36px] rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                scanDensity === 'compact'
                  ? 'bg-blue-brick text-white shadow-card'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              Compact
            </button>
          </div>
        </div>

        <HorizontalScrollStrip
          activeKey={selectedEra}
          surfaceColor="#FFFFFF"
          nudgeLabel="timeline eras"
          mobileControls="fade-only"
        >
          {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
          <div
            className="flex flex-nowrap sm:flex-wrap gap-1.5 pb-0.5 w-max sm:w-auto"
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
                    setSelectedEra(era);
                  }}
                  className={`shrink-0 whitespace-nowrap px-3.5 py-2 min-h-[40px] rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                    active
                      ? 'bg-blue-brick text-white border-blue-brick'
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
              const meta = PRECOMPUTED_TIMELINE_META_BY_ID.get(ev.id);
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
                />
              );
            })}
          </div>

          {/* Synchronized Sticky Era Map Panel (surfaced above timeline cards on mobile, bounded sticky 5-col rail on desktop) */}
          <aside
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
                  type="button"
                  aria-expanded={mobileEraMapOpen}
                  aria-controls="timeline-era-map-body"
                  onClick={() => setMobileEraMapOpen((prev) => !prev)}
                  className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-white border border-border-interactive text-ink-primary text-xs font-semibold hover:bg-surface-muted transition-colors cursor-pointer"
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
                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] lg:min-h-[32px] rounded-lg bg-[#1F4E5F] text-white text-xs font-semibold hover:bg-[#163B49] cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Full Map</span>
                  </button>
                )}
              </div>
            </div>

            <div
              id="timeline-era-map-body"
              className={`${mobileEraMapOpen ? 'block' : 'hidden lg:block'} px-4 py-3 space-y-3 lg:flex-1 lg:min-h-0 lg:overflow-y-auto spatial-scroll`}
            >
              {/* Map Plate + Circular CSS Landmark Pins (scoped to active plate) */}
              {activeMapItem &&
                (() => {
                  const rawMapAspect = getVariantAspectRatio(activeMapItem.variant);
                  const frameAspect =
                    rawMapAspect !== null ? Math.min(2.2, Math.max(0.85, rawMapAspect)) : 4 / 3;
                  const useMapMatte =
                    shouldUseArchivalMatte(activeMapItem.variant, frameAspect) ||
                    (rawMapAspect !== null && rawMapAspect < 1.45);
                  const innerFrameStyle =
                    useMapMatte && rawMapAspect !== null
                      ? {
                          aspectRatio: `${activeMapItem.variant?.width} / ${activeMapItem.variant?.height}`,
                          height: rawMapAspect < frameAspect ? '100%' : 'auto',
                          width: rawMapAspect >= frameAspect ? '100%' : 'auto',
                        }
                      : undefined;
                  return (
                    <>
                      <div className="relative space-y-2 lg:space-y-0">
                        <div
                          data-testid="timeline-era-map-frame"
                          style={{ aspectRatio: String(frameAspect) }}
                          className={`relative w-full max-h-[320px] lg:max-h-[248px] rounded-xl overflow-hidden border border-border-hairline ${
                            useMapMatte
                              ? 'flex items-center justify-center bg-surface-muted/80 p-1.5'
                              : 'bg-surface-muted'
                          }`}
                        >
                          <div
                            className={
                              useMapMatte && innerFrameStyle
                                ? 'relative max-w-full max-h-full'
                                : 'relative w-full h-full'
                            }
                            style={innerFrameStyle}
                          >
                            <ResponsivePicture
                              file={activeMapItem.file}
                              alt={activeMapItem.alt}
                              variant={activeMapItem.variant}
                              mode="display"
                              sizes="(min-width: 1024px) 420px, 92vw"
                              pictureClassName="w-full h-full block"
                              className={
                                useMapMatte
                                  ? 'w-full h-full object-contain'
                                  : 'w-full h-full object-cover'
                              }
                            />

                            {/* Desktop: circular CSS dot + staggered label button */}
                            {activePlatePins.map((pin) => {
                              const isActivePin = pin.landmarkId === highlightedLandmarkId;
                              const placement = pin.labelPlacement ?? 'top';
                              return (
                                <button
                                  key={pin.landmarkId}
                                  type="button"
                                  aria-label={`Open ${pin.label} on Full Map`}
                                  onClick={() => onJumpToMap?.(pin.landmarkId, activeMapHandoff)}
                                  style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
                                  className={`hidden lg:inline-flex items-center justify-center min-w-[24px] min-h-[24px] absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group focus-visible:outline-none ${
                                    isActivePin ? 'z-20' : 'z-10'
                                  }`}
                                >
                                  <span
                                    aria-hidden="true"
                                    data-testid="timeline-pin-dot"
                                    className={`block rounded-full border-2 border-white shadow-floating transition-transform group-hover:scale-110 ${
                                      isActivePin
                                        ? 'w-3.5 h-3.5 bg-potteries-brick'
                                        : 'w-3 h-3 bg-[#1F4E5F]'
                                    }`}
                                  />
                                  <span
                                    aria-hidden="true"
                                    data-placement={placement}
                                    className={`absolute ${getPinLabelPositionClasses(placement)} px-1.5 py-0.5 rounded text-xs font-mono-ref font-semibold shadow-floating whitespace-nowrap transition-transform group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-paper-bg group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ink-primary ${
                                      isActivePin
                                        ? 'bg-potteries-brick text-white ring-2 ring-white'
                                        : 'bg-ink-primary/85 text-white group-hover:bg-potteries-brick'
                                    }`}
                                  >
                                    {pin.label}
                                  </span>
                                </button>
                              );
                            })}

                            {/* Mobile (<lg): numbered circular map badges paired with legend strip below */}
                            {activePlatePins.map((pin, idx) => {
                              const isActivePin = pin.landmarkId === highlightedLandmarkId;
                              return (
                                <span
                                  key={`badge-${pin.landmarkId}`}
                                  aria-hidden="true"
                                  data-testid="timeline-mobile-pin-badge"
                                  style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
                                  className={`lg:hidden pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white shadow-floating flex items-center justify-center text-[10px] font-mono-ref font-semibold leading-none ${
                                    isActivePin
                                      ? 'bg-potteries-brick text-white scale-110'
                                      : 'bg-[#1F4E5F] text-white'
                                  }`}
                                >
                                  {idx + 1}
                                </span>
                              );
                            })}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectImage?.(activeMapItem, mapInspectLightboxItems)}
                          className="w-full lg:w-auto lg:absolute lg:bottom-2 lg:right-2 px-2.5 py-1.5 min-h-[36px] lg:min-h-[32px] rounded bg-ink-primary/85 text-white text-xs font-mono-ref hover:bg-potteries-brick cursor-pointer"
                        >
                          Inspect map plate
                        </button>
                      </div>

                      {/* Mobile (<lg): wrapped interactive legend strip matching numbered map badges */}
                      {activePlatePins.length > 0 && (
                        /* biome-ignore lint/a11y/useSemanticElements: mobile landmark legend uses ARIA group */
                        <div
                          data-testid="timeline-mobile-pin-legend"
                          role="group"
                          aria-label="Era map landmarks"
                          className="lg:hidden flex flex-wrap items-center gap-1.5"
                        >
                          {activePlatePins.map((pin, idx) => {
                            const isActivePin = pin.landmarkId === highlightedLandmarkId;
                            return (
                              <button
                                key={`legend-${pin.landmarkId}`}
                                type="button"
                                onClick={() => onJumpToMap?.(pin.landmarkId, activeMapHandoff)}
                                aria-label={`${idx + 1}. ${pin.label}`}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[36px] rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                                  isActivePin
                                    ? 'bg-potteries-brick text-white border-potteries-brick'
                                    : 'bg-white text-ink-primary border-control-border hover:bg-surface-muted'
                                }`}
                              >
                                <span
                                  aria-hidden="true"
                                  className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-mono-ref font-semibold ${
                                    isActivePin
                                      ? 'bg-white text-potteries-brick'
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
                    </>
                  );
                })()}

              {isAlternatePlateWithoutPins && (
                <p className="text-xs text-ink-secondary bg-white/80 border border-border-hairline rounded-lg px-2.5 py-1.5 leading-snug">
                  Corridor pin overlays are calibrated to the primary era map plate — use{' '}
                  <strong>Full Map</strong> or <strong>Inspect map plate</strong> to explore this
                  alternate plate.
                </p>
              )}

              {isHighlightedLandmarkUnpinned && highlightedLandmark && (
                <p
                  role="status"
                  data-testid="timeline-unpinned-landmark-note"
                  className="text-xs text-ink-secondary bg-white/85 border border-border-hairline rounded-lg px-2.5 py-1.5 leading-snug"
                >
                  Showing overview plate —{' '}
                  <strong className="text-ink-primary">{highlightedLandmark.shortTitle}</strong> is
                  not pinned on this plate. Use <strong>Full Map</strong> to inspect its exact
                  location.
                </p>
              )}

              {/* Map Layer Switcher */}
              {spatialLayer.alternateMapFiles.length > 0 && (
                <div className="space-y-1">
                  <span className="block text-xs font-mono-ref text-ink-secondary">Map layer:</span>
                  {/* biome-ignore lint/a11y/useSemanticElements: map layer selector uses ARIA group */}
                  <div
                    role="group"
                    aria-label="Era map layers"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {[spatialLayer.mapFile, ...spatialLayer.alternateMapFiles].map((file) => {
                      const item = GALLERY_BY_FILE.get(file);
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
                          className={`px-2.5 py-1 min-h-[36px] lg:min-h-[32px] rounded text-xs font-mono-ref border cursor-pointer transition-colors text-left ${
                            active
                              ? 'bg-blue-brick text-white border-blue-brick'
                              : 'bg-white text-blue-brick border-control-border hover:bg-surface-muted'
                          }`}
                        >
                          {buttonLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <p className="text-base text-ink-secondary leading-relaxed">{spatialLayer.summary}</p>

              {/* Era Plate Strip (single-row horizontal strip on desktop & mobile) */}
              {eraStripItems.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-border-hairline">
                  <span className="block text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    Key Era Plates ({eraStripItems.length})
                  </span>
                  <HorizontalScrollStrip
                    key={effectiveSpatialEra}
                    alwaysScrollable
                    surfaceColor="#F7F4EE"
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
          </aside>
        </div>
      )}

      {/* Sticky Mobile Era Map Launcher (<lg, clear of --mobile-bottom-nav-height) */}
      {!isPrinting && filteredEvents.length > 0 && (
        <div
          data-testid="timeline-mobile-map-launcher-bar"
          className="print-hidden lg:hidden fixed left-1/2 -translate-x-1/2 bottom-[calc(var(--mobile-bottom-nav-height,4rem)+0.75rem)] z-30 max-w-[calc(100vw-1.5rem)]"
        >
          <button
            ref={mobileDrawerLauncherRef}
            type="button"
            data-testid="timeline-mobile-map-launcher"
            aria-haspopup="dialog"
            aria-expanded={mobileDrawerOpen}
            onClick={() => setMobileDrawerOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full bg-ink-primary text-white border border-white/20 shadow-floating hover:bg-potteries-brick text-xs font-semibold cursor-pointer transition-colors"
          >
            <Layers className="w-4 h-4 text-paper-bg shrink-0" aria-hidden="true" />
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
          className="print-hidden lg:hidden fixed inset-0 z-50 flex items-end justify-center bg-ink-primary/60 backdrop-blur-xs"
        >
          <button
            type="button"
            aria-label="Close era map drawer backdrop"
            tabIndex={-1}
            onClick={closeMobileDrawer}
            className="absolute inset-0 w-full h-full cursor-default"
          />
          <div className="relative z-10 w-full max-w-xl max-h-[82vh] bg-paper-bg rounded-t-2xl border-t border-border-hairline shadow-modal flex flex-col overflow-hidden">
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
                className="shrink-0 inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-white border border-control-border text-ink-primary hover:bg-surface-muted cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-3">
              <div className="relative rounded-xl overflow-hidden border border-border-hairline bg-surface-muted">
                <ResponsivePicture
                  file={activeMapItem.file}
                  alt={activeMapItem.alt}
                  variant={activeMapItem.variant}
                  mode="display"
                  sizes="94vw"
                  pictureClassName="w-full block"
                  className="w-full max-h-[280px] object-contain"
                />
                {activePlatePins.map((pin, idx) => {
                  const isActivePin = pin.landmarkId === highlightedLandmarkId;
                  return (
                    <span
                      key={`drawer-badge-${pin.landmarkId}`}
                      aria-hidden="true"
                      style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
                      className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white shadow-floating flex items-center justify-center text-[10px] font-mono-ref font-semibold leading-none ${
                        isActivePin
                          ? 'bg-potteries-brick text-white scale-110'
                          : 'bg-[#1F4E5F] text-white'
                      }`}
                    >
                      {idx + 1}
                    </span>
                  );
                })}
              </div>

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
                    className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl bg-white border border-control-border text-ink-primary text-xs font-semibold hover:bg-surface-muted cursor-pointer"
                  >
                    <span>Inspect map plate</span>
                  </button>
                )}
              </div>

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
                        aria-label={`Open ${pin.label} on Full Map`}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[40px] rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                          isActivePin
                            ? 'bg-potteries-brick text-white border-potteries-brick'
                            : 'bg-white text-ink-primary border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-mono-ref font-semibold ${
                            isActivePin
                              ? 'bg-white text-potteries-brick'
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
                    const item = GALLERY_BY_FILE.get(file);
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
                        className={`px-2.5 py-1.5 min-h-[40px] rounded text-xs font-mono-ref border cursor-pointer transition-colors text-left ${
                          active
                            ? 'bg-blue-brick text-white border-blue-brick'
                            : 'bg-white text-blue-brick border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        {formatEraMapLayerLabel(file, item)}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
