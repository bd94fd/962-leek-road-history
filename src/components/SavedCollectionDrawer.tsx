import {
  ArrowDown,
  ArrowUp,
  BookBookmark,
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  Copy,
  Files,
  Image as ImageIcon,
  LinkHorizontal,
  MapPin,
  Pencil,
  Plus,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  SquareAxisVertical,
  Tag,
  Trash2,
  TriangleExclamationPoint,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LocalStory } from '../data/localStories';
import type { MapLandmark } from '../data/mapData';
import type { SourceRecord } from '../data/sources';
import type { ComparisonPair, GalleryItem } from '../data/types';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useCopyFeedback } from '../hooks/useCopyFeedback';
import { useFocusTrap } from '../hooks/useFocusTrap';
import {
  CITATION_STYLES,
  type CitationStyle,
  formatComparisonCitation,
  formatGalleryCitation,
  formatLandmarkCitation,
  formatSourceCitationAsync,
  formatStoryCitation,
  useCitationStyle,
} from '../utils/citationFormat';
import { collectPackMappedLandmarkIds, resolveSavedComparisons } from '../utils/comparisonResolver';
import { buildCollectionExport, type ExportFormat } from '../utils/dataExport';
import { buildHashState } from '../utils/hashState';
import { DISCLOSURE_REVEAL_CLASS, getRotatingChevronClass } from '../utils/overlayPrimitives';
import {
  type CollectionImportResult,
  decodeCollectionParam,
  encodeCollectionParam,
  getSavedItemKey,
  MAX_COLLECTION_DESCRIPTION_LENGTH,
  MAX_COLLECTION_TITLE_LENGTH,
  MAX_SAVED_PACKS,
  MAX_SHARED_COLLECTION_ITEMS,
  parseCollectionImportJson,
  parseCustomComparisonId,
  type SavedCollectionState,
  type SavedItemKind,
  type SavedResearchPack,
  useSavedCollection,
} from '../utils/savedCollection';
import ArchivalThumbnail from './ArchivalThumbnail';
import { ExportMenu } from './ExportMenu';
import { SavedItemAnnotations } from './SavedItemAnnotations';

let cachedGalleryByFile: ReadonlyMap<string, GalleryItem> | null = null;
let cachedComparisonById: ReadonlyMap<string, ComparisonPair> | null = null;
let cachedSourcesById: Readonly<Record<string, SourceRecord>> | null = null;
let cachedLandmarksByGalleryFile: ReadonlyMap<string, readonly string[]> | null = null;
let cachedStoryById: ReadonlyMap<string, LocalStory> | null = null;
let cachedLandmarkById: ReadonlyMap<string, MapLandmark> | null = null;

async function loadLandmarksByGalleryFile(): Promise<ReadonlyMap<string, readonly string[]>> {
  if (cachedLandmarksByGalleryFile) return cachedLandmarksByGalleryFile;
  const { LANDMARKS_BY_GALLERY_FILE } = await import('../utils/galleryFilters');
  cachedLandmarksByGalleryFile = LANDMARKS_BY_GALLERY_FILE;
  return LANDMARKS_BY_GALLERY_FILE;
}

async function loadGalleryByFile(): Promise<ReadonlyMap<string, GalleryItem>> {
  if (cachedGalleryByFile) return cachedGalleryByFile;
  const { GALLERY_BY_FILE } = await import('../data/galleryData');
  cachedGalleryByFile = GALLERY_BY_FILE;
  return GALLERY_BY_FILE;
}

async function loadComparisonById(): Promise<ReadonlyMap<string, ComparisonPair>> {
  if (cachedComparisonById) return cachedComparisonById;
  const { COMPARISON_PAIRS } = await import('../data/comparisonPairs');
  const map = new Map<string, ComparisonPair>(COMPARISON_PAIRS.map((pair) => [pair.id, pair]));
  cachedComparisonById = map;
  return map;
}

async function loadSourcesRecord(
  sourceIds?: readonly string[]
): Promise<Readonly<Record<string, SourceRecord>>> {
  const { loadAllSources, loadSourcesForIds } = await import('../utils/lazySources');
  const map =
    sourceIds && sourceIds.length > 0 ? await loadSourcesForIds(sourceIds) : await loadAllSources();
  cachedSourcesById = map as Readonly<Record<string, SourceRecord>>;
  return cachedSourcesById;
}

async function loadStoryById(): Promise<ReadonlyMap<string, LocalStory>> {
  if (cachedStoryById) return cachedStoryById;
  const { LOCAL_STORIES } = await import('../data/localStories');
  const map = new Map<string, LocalStory>(LOCAL_STORIES.map((story) => [story.id, story]));
  cachedStoryById = map;
  return map;
}

async function loadLandmarkById(): Promise<ReadonlyMap<string, MapLandmark>> {
  if (cachedLandmarkById) return cachedLandmarkById;
  const { MAP_LANDMARKS } = await import('../data/mapData');
  const map = new Map<string, MapLandmark>(MAP_LANDMARKS.map((lm) => [lm.id, lm]));
  cachedLandmarkById = map;
  return map;
}

const PACK_EXPORT_FORMATS: readonly ExportFormat[] = ['md', 'csv', 'json', 'bib', 'ris', 'csl'];

interface SavedCollectionDrawerProps {
  open: boolean;
  onClose: () => void;
  sharedColParam?: string | null;
  onDismissSharedPreview?: () => void;
  onInvalidSharedCol?: () => void;
  onJumpToPlate: (item: GalleryItem, contextItems?: GalleryItem[]) => void;
  onJumpToComparison: (pairId: string) => void;
  onJumpToSource: (sourceId: string) => void;
  onJumpToStory?: (storyId: string) => void;
  onJumpToLandmark?: (landmarkId: string) => void;
  onPlotPackOnMap?: (landmarkIds: readonly string[], packTitle: string) => void;
  onPrintResearchBrief?: (collection: SavedCollectionState, citationStyle: CitationStyle) => void;
}

export default function SavedCollectionDrawer({
  open,
  onClose,
  sharedColParam = null,
  onDismissSharedPreview,
  onInvalidSharedCol,
  onJumpToPlate,
  onJumpToComparison,
  onJumpToSource,
  onJumpToStory,
  onJumpToLandmark,
  onPlotPackOnMap,
  onPrintResearchBrief,
}: SavedCollectionDrawerProps) {
  const {
    collection: localCollection,
    packs,
    activePackId,
    removeItem,
    moveItem,
    clearAll,
    mergeCollection,
    replaceCollection,
    setMeta,
    setItemNote,
    setItemTags,
    createPack,
    switchPack,
    duplicatePack,
    deletePack,
    restorePack,
  } = useSavedCollection();

  const [citationStyle, setCitationStyle] = useCitationStyle();
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [packToolsOpen, setPackToolsOpen] = useState(false);
  const [editingPackDetails, setEditingPackDetails] = useState(false);

  useEffect(() => {
    if (!open) {
      setPackToolsOpen(false);
      setEditingPackDetails(false);
    }
  }, [open]);
  const [draftTitle, setDraftTitle] = useState(localCollection.title ?? '');
  const [draftDescription, setDraftDescription] = useState(localCollection.description ?? '');
  const {
    notice: copiedLinkNotice,
    failed: copyLinkFailed,
    copy: copyShareLink,
  } = useCopyFeedback({
    successDurationMs: 3000,
    failureDurationMs: 3000,
  });
  const {
    copied: copiedCitations,
    failed: copyCitationsFailed,
    copy: copyCitations,
  } = useCopyFeedback({
    successDurationMs: 2000,
    failureDurationMs: 3000,
  });
  const [pendingAction, setPendingAction] = useState<'clear' | 'replace' | 'delete-pack' | null>(
    null
  );
  const [undoState, setUndoState] = useState<
    | { kind: 'collection'; previous: SavedCollectionState; message: string }
    | { kind: 'pack'; pack: SavedResearchPack; message: string }
    | null
  >(null);
  const [liveNotice, setLiveNotice] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] = useState<CollectionImportResult | null>(null);
  const [landmarksByFile, setLandmarksByFile] = useState<ReadonlyMap<
    string,
    readonly string[]
  > | null>(() => cachedLandmarksByGalleryFile);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const scheduleUndoBanner = (
    nextUndo:
      | { kind: 'collection'; previous: SavedCollectionState; message: string }
      | { kind: 'pack'; pack: SavedResearchPack; message: string }
  ) => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoState(nextUndo);
    undoTimerRef.current = window.setTimeout(() => {
      setUndoState(null);
      undoTimerRef.current = null;
    }, 10_000);
  };

  useFocusTrap({
    active: open,
    containerRef: drawerRef,
  });

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const [galleryByFile, setGalleryByFile] = useState<ReadonlyMap<string, GalleryItem> | null>(
    () => cachedGalleryByFile
  );
  const [comparisonById, setComparisonById] = useState<ReadonlyMap<string, ComparisonPair> | null>(
    () => cachedComparisonById
  );
  const [sourcesById, setSourcesById] = useState<Readonly<Record<string, SourceRecord>> | null>(
    () => cachedSourcesById
  );
  const [storyById, setStoryById] = useState<ReadonlyMap<string, LocalStory> | null>(
    () => cachedStoryById
  );
  const [landmarkById, setLandmarkById] = useState<ReadonlyMap<string, MapLandmark> | null>(
    () => cachedLandmarkById
  );
  type DatasetLoadStatus = 'idle' | 'loading' | 'loaded' | 'error';
  const [galleryStatus, setGalleryStatus] = useState<DatasetLoadStatus>(() =>
    cachedGalleryByFile ? 'loaded' : 'idle'
  );
  const [comparisonStatus, setComparisonStatus] = useState<DatasetLoadStatus>(() =>
    cachedComparisonById ? 'loaded' : 'idle'
  );
  const [sourcesStatus, setSourcesStatus] = useState<DatasetLoadStatus>(() =>
    cachedSourcesById ? 'loaded' : 'idle'
  );
  const [storiesStatus, setStoriesStatus] = useState<DatasetLoadStatus>(() =>
    cachedStoryById ? 'loaded' : 'idle'
  );
  const [landmarksStatus, setLandmarksStatus] = useState<DatasetLoadStatus>(() =>
    cachedLandmarkById ? 'loaded' : 'idle'
  );
  const [datasetRetryTick, setDatasetRetryTick] = useState(0);
  const mountedRef = useRef(true);
  const inFlightRef = useRef({
    gallery: false,
    comparisons: false,
    sources: false,
    stories: false,
    landmarks: false,
  });
  const statusRef = useRef({
    gallery: cachedGalleryByFile ? ('loaded' as DatasetLoadStatus) : ('idle' as DatasetLoadStatus),
    comparisons: cachedComparisonById
      ? ('loaded' as DatasetLoadStatus)
      : ('idle' as DatasetLoadStatus),
    sources: cachedSourcesById ? ('loaded' as DatasetLoadStatus) : ('idle' as DatasetLoadStatus),
    stories: cachedStoryById ? ('loaded' as DatasetLoadStatus) : ('idle' as DatasetLoadStatus),
    landmarks: cachedLandmarkById ? ('loaded' as DatasetLoadStatus) : ('idle' as DatasetLoadStatus),
  });

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const rawSharedDecoded = useMemo(
    () => (sharedColParam ? decodeCollectionParam(sharedColParam) : null),
    [sharedColParam]
  );

  const hasCustomComparison = useMemo(() => {
    const sharedHas =
      rawSharedDecoded?.collection.comparisons.some((id) => parseCustomComparisonId(id) !== null) ??
      false;
    const localHas = localCollection.comparisons.some((id) => parseCustomComparisonId(id) !== null);
    return sharedHas || localHas;
  }, [rawSharedDecoded, localCollection.comparisons]);

  const needsPlates =
    open &&
    ((rawSharedDecoded?.collection.plates.length ?? 0) > 0 ||
      localCollection.plates.length > 0 ||
      hasCustomComparison);
  const needsComparisons =
    open &&
    ((rawSharedDecoded?.collection.comparisons.length ?? 0) > 0 ||
      localCollection.comparisons.length > 0);
  const needsSources =
    open &&
    ((rawSharedDecoded?.collection.sources.length ?? 0) > 0 || localCollection.sources.length > 0);
  const needsStories =
    open &&
    ((rawSharedDecoded?.collection.stories?.length ?? 0) > 0 ||
      (localCollection.stories?.length ?? 0) > 0);
  const needsLandmarks =
    open &&
    ((rawSharedDecoded?.collection.landmarks?.length ?? 0) > 0 ||
      (localCollection.landmarks?.length ?? 0) > 0);

  const isLoadingRequiredData =
    (needsPlates && (galleryStatus === 'idle' || galleryStatus === 'loading')) ||
    (needsComparisons && (comparisonStatus === 'idle' || comparisonStatus === 'loading')) ||
    (needsSources && (sourcesStatus === 'idle' || sourcesStatus === 'loading')) ||
    (needsStories && (storiesStatus === 'idle' || storiesStatus === 'loading')) ||
    (needsLandmarks && (landmarksStatus === 'idle' || landmarksStatus === 'loading'));

  const expectedCollection =
    sharedColParam && rawSharedDecoded ? rawSharedDecoded.collection : localCollection;

  const failedDatasets = useMemo(() => {
    const failed: {
      key: 'plates' | 'comparisons' | 'sources' | 'stories' | 'landmarks';
      label: string;
      count: number;
    }[] = [];
    if (needsPlates && galleryStatus === 'error') {
      failed.push({
        key: 'plates',
        label: 'photographs',
        count: expectedCollection.plates.length,
      });
    }
    if (needsComparisons && comparisonStatus === 'error') {
      failed.push({
        key: 'comparisons',
        label: 'comparisons',
        count: expectedCollection.comparisons.length,
      });
    }
    if (needsSources && sourcesStatus === 'error') {
      failed.push({
        key: 'sources',
        label: 'bibliography sources',
        count: expectedCollection.sources.length,
      });
    }
    if (needsStories && storiesStatus === 'error') {
      failed.push({
        key: 'stories',
        label: 'stories',
        count: expectedCollection.stories?.length ?? 0,
      });
    }
    if (needsLandmarks && landmarksStatus === 'error') {
      failed.push({
        key: 'landmarks',
        label: 'landmarks',
        count: expectedCollection.landmarks?.length ?? 0,
      });
    }
    return failed;
  }, [
    needsPlates,
    needsComparisons,
    needsSources,
    needsStories,
    needsLandmarks,
    galleryStatus,
    comparisonStatus,
    sourcesStatus,
    storiesStatus,
    landmarksStatus,
    expectedCollection.plates.length,
    expectedCollection.comparisons.length,
    expectedCollection.sources.length,
    expectedCollection.stories?.length,
    expectedCollection.landmarks?.length,
  ]);

  const hasDatasetErrors = failedDatasets.length > 0;
  const hasIncompleteRequiredData = isLoadingRequiredData || hasDatasetErrors;
  const unloadedFailedItemCount = failedDatasets.reduce((sum, entry) => sum + entry.count, 0);

  const handleRetryFailedDatasets = useCallback(() => {
    if (statusRef.current.gallery === 'error') {
      statusRef.current.gallery = 'idle';
      setGalleryStatus('idle');
    }
    if (statusRef.current.comparisons === 'error') {
      statusRef.current.comparisons = 'idle';
      setComparisonStatus('idle');
    }
    if (statusRef.current.sources === 'error') {
      statusRef.current.sources = 'idle';
      setSourcesStatus('idle');
    }
    if (statusRef.current.stories === 'error') {
      statusRef.current.stories = 'idle';
      setStoriesStatus('idle');
    }
    if (statusRef.current.landmarks === 'error') {
      statusRef.current.landmarks = 'idle';
      setLandmarksStatus('idle');
    }
    setDatasetRetryTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!open || datasetRetryTick < 0) return;

    if (needsPlates && statusRef.current.gallery === 'idle' && !inFlightRef.current.gallery) {
      inFlightRef.current.gallery = true;
      statusRef.current.gallery = 'loading';
      setGalleryStatus('loading');
      void loadGalleryByFile()
        .then((map) => {
          statusRef.current.gallery = 'loaded';
          if (mountedRef.current) {
            setGalleryByFile(map);
            setGalleryStatus('loaded');
          }
        })
        .catch(() => {
          statusRef.current.gallery = 'error';
          if (mountedRef.current) {
            setGalleryStatus('error');
          }
        })
        .finally(() => {
          inFlightRef.current.gallery = false;
        });
    }

    if (
      needsComparisons &&
      statusRef.current.comparisons === 'idle' &&
      !inFlightRef.current.comparisons
    ) {
      inFlightRef.current.comparisons = true;
      statusRef.current.comparisons = 'loading';
      setComparisonStatus('loading');
      void loadComparisonById()
        .then((map) => {
          statusRef.current.comparisons = 'loaded';
          if (mountedRef.current) {
            setComparisonById(map);
            setComparisonStatus('loaded');
          }
        })
        .catch(() => {
          statusRef.current.comparisons = 'error';
          if (mountedRef.current) {
            setComparisonStatus('error');
          }
        })
        .finally(() => {
          inFlightRef.current.comparisons = false;
        });
    }

    if (needsSources && statusRef.current.sources === 'idle' && !inFlightRef.current.sources) {
      inFlightRef.current.sources = true;
      statusRef.current.sources = 'loading';
      setSourcesStatus('loading');
      void loadSourcesRecord(expectedCollection.sources)
        .then((record) => {
          statusRef.current.sources = 'loaded';
          if (mountedRef.current) {
            setSourcesById(record);
            setSourcesStatus('loaded');
          }
        })
        .catch(() => {
          statusRef.current.sources = 'error';
          if (mountedRef.current) {
            setSourcesStatus('error');
          }
        })
        .finally(() => {
          inFlightRef.current.sources = false;
        });
    }

    if (needsStories && statusRef.current.stories === 'idle' && !inFlightRef.current.stories) {
      inFlightRef.current.stories = true;
      statusRef.current.stories = 'loading';
      setStoriesStatus('loading');
      void loadStoryById()
        .then((map) => {
          statusRef.current.stories = 'loaded';
          if (mountedRef.current) {
            setStoryById(map);
            setStoriesStatus('loaded');
          }
        })
        .catch(() => {
          statusRef.current.stories = 'error';
          if (mountedRef.current) {
            setStoriesStatus('error');
          }
        })
        .finally(() => {
          inFlightRef.current.stories = false;
        });
    }

    if (
      needsLandmarks &&
      statusRef.current.landmarks === 'idle' &&
      !inFlightRef.current.landmarks
    ) {
      inFlightRef.current.landmarks = true;
      statusRef.current.landmarks = 'loading';
      setLandmarksStatus('loading');
      void loadLandmarkById()
        .then((map) => {
          statusRef.current.landmarks = 'loaded';
          if (mountedRef.current) {
            setLandmarkById(map);
            setLandmarksStatus('loaded');
          }
        })
        .catch(() => {
          statusRef.current.landmarks = 'error';
          if (mountedRef.current) {
            setLandmarksStatus('error');
          }
        })
        .finally(() => {
          inFlightRef.current.landmarks = false;
        });
    }
  }, [
    open,
    needsPlates,
    needsComparisons,
    needsSources,
    needsStories,
    needsLandmarks,
    datasetRetryTick,
    expectedCollection.sources,
  ]);

  const validationSets = useMemo(
    () => ({
      validPlates: galleryByFile ? new Set<string>(galleryByFile.keys()) : undefined,
      validComparisons: comparisonById ? new Set<string>(comparisonById.keys()) : undefined,
      validSources: sourcesById ? new Set<string>(Object.keys(sourcesById)) : undefined,
      validStories: storyById ? new Set<string>(storyById.keys()) : undefined,
      validLandmarks: landmarkById ? new Set<string>(landmarkById.keys()) : undefined,
    }),
    [galleryByFile, comparisonById, sourcesById, storyById, landmarkById]
  );

  const decodedShared = useMemo(() => {
    if (!sharedColParam || isLoadingRequiredData || hasDatasetErrors) return null;
    const result = decodeCollectionParam(sharedColParam, validationSets);
    return result.totalValid > 0 ? result : null;
  }, [sharedColParam, isLoadingRequiredData, hasDatasetErrors, validationSets]);

  const isInvalidSharedCol = Boolean(
    sharedColParam && !isLoadingRequiredData && !hasDatasetErrors && !decodedShared
  );

  useBodyScrollLock(open && !isInvalidSharedCol);

  useEffect(() => {
    if (open && isInvalidSharedCol) {
      onInvalidSharedCol?.();
    }
  }, [open, isInvalidSharedCol, onInvalidSharedCol]);

  const isPreviewMode = Boolean(decodedShared);
  const activeCollection: SavedCollectionState = decodedShared
    ? decodedShared.collection
    : localCollection;

  const resolvedPlates = useMemo(
    () =>
      galleryByFile
        ? activeCollection.plates
            .map((file) => galleryByFile.get(file))
            .filter((item): item is GalleryItem => Boolean(item))
        : [],
    [activeCollection.plates, galleryByFile]
  );

  const resolvedComparisons = useMemo(
    () =>
      comparisonById
        ? resolveSavedComparisons(activeCollection.comparisons, comparisonById, galleryByFile)
        : [],
    [activeCollection.comparisons, comparisonById, galleryByFile]
  );

  const resolvedSources = useMemo(
    () =>
      sourcesById
        ? activeCollection.sources
            .map((id) => sourcesById[id])
            .filter((src): src is SourceRecord => Boolean(src))
        : [],
    [activeCollection.sources, sourcesById]
  );

  const resolvedStories = useMemo(
    () =>
      storyById
        ? (activeCollection.stories ?? [])
            .map((id) => storyById.get(id))
            .filter((story): story is LocalStory => Boolean(story))
        : [],
    [activeCollection.stories, storyById]
  );

  const resolvedLandmarks = useMemo(
    () =>
      landmarkById
        ? (activeCollection.landmarks ?? [])
            .map((id) => landmarkById.get(id))
            .filter((lm): lm is MapLandmark => Boolean(lm))
        : [],
    [activeCollection.landmarks, landmarkById]
  );

  const activeTotalCount =
    resolvedPlates.length +
    resolvedComparisons.length +
    resolvedSources.length +
    resolvedStories.length +
    resolvedLandmarks.length;

  useEffect(() => {
    setDraftTitle(localCollection.title ?? '');
  }, [localCollection.title]);

  useEffect(() => {
    setDraftDescription(localCollection.description ?? '');
  }, [localCollection.description]);

  const allAvailableTags = useMemo(() => {
    const tagMap = new Map<string, string>();
    const tagsRecord = activeCollection.tags;
    if (tagsRecord) {
      for (const itemTags of Object.values(tagsRecord)) {
        for (const tag of itemTags) {
          const lower = tag.toLowerCase();
          if (!tagMap.has(lower)) {
            tagMap.set(lower, tag);
          }
        }
      }
    }
    return Array.from(tagMap.values()).sort((a, b) => a.localeCompare(b));
  }, [activeCollection.tags]);

  useEffect(() => {
    if (
      activeTagFilter &&
      !allAvailableTags.some((t) => t.toLowerCase() === activeTagFilter.toLowerCase())
    ) {
      setActiveTagFilter(null);
    }
  }, [activeTagFilter, allAvailableTags]);

  const matchesTagFilter = useCallback(
    (kind: SavedItemKind, id: string): boolean => {
      if (!activeTagFilter) return true;
      const itemTags = activeCollection.tags?.[getSavedItemKey(kind, id)] ?? [];
      return itemTags.some((t) => t.toLowerCase() === activeTagFilter.toLowerCase());
    },
    [activeTagFilter, activeCollection.tags]
  );

  const filteredPlates = useMemo(
    () => resolvedPlates.filter((plate) => matchesTagFilter('plate', plate.file)),
    [resolvedPlates, matchesTagFilter]
  );

  const filteredComparisons = useMemo(
    () => resolvedComparisons.filter((pair) => matchesTagFilter('comparison', pair.id)),
    [resolvedComparisons, matchesTagFilter]
  );

  const filteredSources = useMemo(
    () => resolvedSources.filter((src) => matchesTagFilter('source', src.id)),
    [resolvedSources, matchesTagFilter]
  );

  const filteredStories = useMemo(
    () => resolvedStories.filter((story) => matchesTagFilter('story', story.id)),
    [resolvedStories, matchesTagFilter]
  );

  const filteredLandmarks = useMemo(
    () => resolvedLandmarks.filter((lm) => matchesTagFilter('landmark', lm.id)),
    [resolvedLandmarks, matchesTagFilter]
  );

  const filteredTotalCount =
    filteredPlates.length +
    filteredComparisons.length +
    filteredSources.length +
    filteredStories.length +
    filteredLandmarks.length;

  useEffect(() => {
    if (!open || activeCollection.plates.length === 0 || landmarksByFile) return;
    void loadLandmarksByGalleryFile()
      .then((map) => {
        if (mountedRef.current) setLandmarksByFile(map);
      })
      .catch(() => {
        // Non-fatal; Plot on Map will remain disabled if unavailable
      });
  }, [open, activeCollection.plates.length, landmarksByFile]);

  const plottedLandmarkIds = useMemo(
    () =>
      collectPackMappedLandmarkIds({
        plates: resolvedPlates,
        comparisons: resolvedComparisons,
        storyLandmarkIds: resolvedStories
          .map((story) => story.landmarkId)
          .filter((id): id is string => Boolean(id)),
        landmarkIds: activeCollection.landmarks,
        landmarksByGalleryFile: landmarksByFile ?? new Map(),
      }),
    [
      resolvedPlates,
      activeCollection.landmarks,
      landmarksByFile,
      resolvedComparisons,
      resolvedStories,
    ]
  );

  const handleImportFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImportError(null);
    setPendingImport(null);
    try {
      const text = await file.text();
      const [gMap, cMap, sRec, stMap, lmMap] = await Promise.all([
        galleryByFile ? Promise.resolve(galleryByFile) : loadGalleryByFile(),
        comparisonById ? Promise.resolve(comparisonById) : loadComparisonById(),
        sourcesById ? Promise.resolve(sourcesById) : loadSourcesRecord(),
        storyById ? Promise.resolve(storyById) : loadStoryById(),
        landmarkById ? Promise.resolve(landmarkById) : loadLandmarkById(),
      ]);
      if (mountedRef.current) {
        if (!galleryByFile) {
          setGalleryByFile(gMap);
          setGalleryStatus('loaded');
          statusRef.current.gallery = 'loaded';
        }
        if (!comparisonById) {
          setComparisonById(cMap);
          setComparisonStatus('loaded');
          statusRef.current.comparisons = 'loaded';
        }
        if (!sourcesById) {
          setSourcesById(sRec);
          setSourcesStatus('loaded');
          statusRef.current.sources = 'loaded';
        }
        if (!storyById) {
          setStoryById(stMap);
          setStoriesStatus('loaded');
          statusRef.current.stories = 'loaded';
        }
        if (!landmarkById) {
          setLandmarkById(lmMap);
          setLandmarksStatus('loaded');
          statusRef.current.landmarks = 'loaded';
        }
      }
      const result = parseCollectionImportJson(text, {
        validPlates: new Set(gMap.keys()),
        validComparisons: new Set(cMap.keys()),
        validSources: new Set(Object.keys(sRec)),
        validStories: new Set(stMap.keys()),
        validLandmarks: new Set(lmMap.keys()),
      });
      if (!result.ok) {
        setImportError(result.error ?? 'Could not import this Research Pack file.');
        return;
      }
      setPendingImport(result);
      setLiveNotice(
        `Loaded Research Pack preview with ${result.validCount} valid ${result.validCount === 1 ? 'item' : 'items'}.`
      );
    } catch {
      setImportError('Could not read the selected file.');
    }
  };

  const snapshotLocalCollection = (): SavedCollectionState => ({
    plates: [...localCollection.plates],
    comparisons: [...localCollection.comparisons],
    sources: [...localCollection.sources],
    ...(localCollection.stories?.length ? { stories: [...localCollection.stories] } : {}),
    ...(localCollection.landmarks?.length ? { landmarks: [...localCollection.landmarks] } : {}),
    ...(localCollection.title ? { title: localCollection.title } : {}),
    ...(localCollection.description ? { description: localCollection.description } : {}),
    ...(localCollection.notes ? { notes: { ...localCollection.notes } } : {}),
    ...(localCollection.tags ? { tags: { ...localCollection.tags } } : {}),
  });

  const handleApplyImportedPack = (mode: 'merge' | 'replace') => {
    if (!pendingImport?.ok) return;
    if (mode === 'replace') {
      const previousSnapshot = snapshotLocalCollection();
      replaceCollection(pendingImport.collection, validationSets);
      scheduleUndoBanner({
        kind: 'collection',
        previous: previousSnapshot,
        message: `Replaced your collection with ${pendingImport.validCount} imported ${pendingImport.validCount === 1 ? 'item' : 'items'}.`,
      });
      setLiveNotice(`Replaced your collection with ${pendingImport.validCount} imported items`);
    } else {
      mergeCollection(pendingImport.collection, validationSets);
      setLiveNotice(`Merged ${pendingImport.validCount} imported items into your collection`);
    }
    setPendingImport(null);
    setImportError(null);
  };

  const handleCopyShareLink = async () => {
    const encoded = encodeCollectionParam(activeCollection, MAX_SHARED_COLLECTION_ITEMS);
    if (!encoded.param) return;
    const hash = buildHashState({
      tab: 'explore',
      cat: 'All',
      img: null,
      col: encoded.param,
    });
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}${window.location.search}`
        : '';
    const fullUrl = `${base}${hash}`;
    const parts: string[] = [];
    if (encoded.truncated) {
      parts.push(
        `Copied link with first ${encoded.includedCount} of ${encoded.totalCount} items (50-item share cap)`
      );
    } else {
      parts.push(
        `Copied shareable collection link (${encoded.includedCount} ${encoded.includedCount === 1 ? 'item' : 'items'})`
      );
    }
    if (encoded.metadataTrimmed) {
      parts.push('some notes/tags trimmed to fit URL limit');
    }
    const msg = parts.join(' — ');
    await copyShareLink(fullUrl, {
      successNotice: msg,
      onSuccess: () => setLiveNotice(msg),
      onFailure: () => setLiveNotice('Could not copy collection link to clipboard'),
    });
  };

  const handleCopyAllCitations = async () => {
    const lines: string[] = [];
    for (const plate of resolvedPlates) {
      lines.push(formatGalleryCitation(plate, citationStyle));
    }
    for (const pair of resolvedComparisons) {
      lines.push(formatComparisonCitation(pair, citationStyle));
    }
    for (const src of resolvedSources) {
      lines.push(await formatSourceCitationAsync(src, citationStyle));
    }
    for (const story of resolvedStories) {
      lines.push(
        formatStoryCitation(
          {
            id: story.id,
            title: story.title,
            era: story.era,
            hook: story.hook,
            landmarkId: story.landmarkId,
            landmarkTitle: landmarkById?.get(story.landmarkId)?.title,
          },
          citationStyle
        )
      );
    }
    for (const lm of resolvedLandmarks) {
      lines.push(
        formatLandmarkCitation(
          {
            id: lm.id,
            title: lm.title,
            era: lm.era,
            gridRef: lm.gridRef,
            lat: lm.lat,
            lon: lm.lon,
            summary: lm.summary,
          },
          citationStyle
        )
      );
    }
    if (lines.length === 0) return;
    await copyCitations(lines.join('\n'), {
      onSuccess: () =>
        setLiveNotice(
          `Copied ${lines.length} ${citationStyle.toUpperCase()} ${lines.length === 1 ? 'citation' : 'citations'}`
        ),
      onFailure: () => setLiveNotice('Could not copy citations to clipboard'),
    });
  };

  const handleBuildExport = (format: ExportFormat) =>
    buildCollectionExport(
      {
        plates: resolvedPlates,
        comparisons: resolvedComparisons,
        sources: resolvedSources,
        stories: resolvedStories.map((story) => ({
          id: story.id,
          title: story.title,
          era: story.era,
          hook: story.hook,
          landmarkId: story.landmarkId,
          landmarkTitle: landmarkById?.get(story.landmarkId)?.title,
          sourceIds: story.sourceIds,
        })),
        landmarks: resolvedLandmarks.map((lm) => ({
          id: lm.id,
          title: lm.title,
          lat: lm.lat,
          lon: lm.lon,
          era: lm.era,
          gridRef: lm.gridRef,
          summary: lm.summary,
          sourceIds: lm.sourceIds,
        })),
        title: activeCollection.title,
        description: activeCollection.description,
        notes: activeCollection.notes,
        tags: activeCollection.tags,
      },
      format
    );

  const handleMergeShared = () => {
    if (!decodedShared) return;
    mergeCollection(decodedShared.collection, validationSets);
    setLiveNotice(`Merged ${decodedShared.totalValid} shared items into your collection`);
    onDismissSharedPreview?.();
  };

  const handleReplaceWithShared = () => {
    if (!decodedShared) return;
    const previousSnapshot = snapshotLocalCollection();
    replaceCollection(decodedShared.collection, validationSets);
    setPendingAction(null);
    scheduleUndoBanner({
      kind: 'collection',
      previous: previousSnapshot,
      message: `Replaced your collection with ${decodedShared.totalValid} shared ${decodedShared.totalValid === 1 ? 'item' : 'items'}.`,
    });
    setLiveNotice(`Replaced your collection with ${decodedShared.totalValid} shared items`);
    onDismissSharedPreview?.();
  };

  const handleConfirmClearAll = () => {
    const previousSnapshot = snapshotLocalCollection();
    clearAll();
    setPendingAction(null);
    scheduleUndoBanner({
      kind: 'collection',
      previous: previousSnapshot,
      message: 'Cleared your saved collection.',
    });
    setLiveNotice('Cleared saved collection');
  };

  const handleCreatePack = () => {
    const created = createPack();
    if (!created) {
      setLiveNotice(`Maximum of ${MAX_SAVED_PACKS} research packs reached`);
      return;
    }
    setPendingAction(null);
    setActiveTagFilter(null);
    setLiveNotice(`Created and switched to ${created.collection.title || 'new research pack'}`);
  };

  const handleDuplicatePack = () => {
    const duplicated = duplicatePack(activePackId);
    if (!duplicated) {
      setLiveNotice(`Maximum of ${MAX_SAVED_PACKS} research packs reached`);
      return;
    }
    setPendingAction(null);
    setLiveNotice(`Duplicated pack as ${duplicated.collection.title || 'copy'}`);
  };

  const handleConfirmDeletePack = () => {
    const deleted = deletePack(activePackId);
    setPendingAction(null);
    if (!deleted) return;
    scheduleUndoBanner({
      kind: 'pack',
      pack: deleted,
      message: `Deleted pack "${deleted.collection.title || 'Saved Collection'}".`,
    });
    setLiveNotice(`Deleted pack ${deleted.collection.title || 'Saved Collection'}`);
  };

  const handleUndoLastAction = () => {
    if (!undoState) return;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    if (undoState.kind === 'pack') {
      restorePack(undoState.pack);
      setLiveNotice(`Restored pack ${undoState.pack.collection.title || 'Saved Collection'}`);
    } else {
      replaceCollection(undoState.previous);
      setLiveNotice('Restored previous saved collection');
    }
    setUndoState(null);
  };

  if (!open || isInvalidSharedCol) return null;

  return (
    <div className="print-hidden fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        data-testid="saved-collection-backdrop"
        aria-hidden="true"
        onClick={onClose}
        className="backdrop-reveal fixed inset-0 bg-scrim-espresso/45"
      />

      {/* Slide-over drawer */}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="saved-collection-heading"
        data-testid="saved-collection-drawer"
        className="drawer-reveal relative z-10 w-full max-w-md h-full bg-card-surface border-l border-control-border shadow-modal flex flex-col"
      >
        <div className="shrink-0 px-4 py-3 border-b border-border-hairline bg-paper-bg space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Bookmark className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
              <h2
                id="saved-collection-heading"
                className="text-base font-semibold text-ink-primary truncate"
              >
                {isPreviewMode ? 'Shared Collection Preview' : 'Saved Collection'} (
                {activeTotalCount})
              </h2>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {(!isPreviewMode || activeTotalCount > 0) && (
                <button
                  type="button"
                  aria-expanded={packToolsOpen}
                  aria-controls="saved-collection-pack-tools"
                  data-testid="collection-pack-tools-toggle"
                  onClick={() => setPackToolsOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
                    packToolsOpen
                      ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                      : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Pack tools</span>
                  <ChevronDown
                    className={getRotatingChevronClass(packToolsOpen)}
                    aria-hidden="true"
                  />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close saved collection"
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Compact pack selector pinned in header */}
          {!isPreviewMode && (
            <div data-testid="collection-pack-switcher" className="flex items-center gap-1.5">
              <label htmlFor="collection-pack-select" className="sr-only">
                Active research pack
              </label>
              <select
                id="collection-pack-select"
                data-testid="collection-pack-select"
                value={activePackId}
                onChange={(event) => {
                  switchPack(event.target.value);
                  setPendingAction(null);
                  setActiveTagFilter(null);
                }}
                className="archive-input-light flex-1 min-w-0 min-h-[36px] px-2.5 py-1 rounded-lg text-xs font-semibold"
              >
                {packs.map((pack, index) => {
                  const count =
                    pack.collection.plates.length +
                    pack.collection.comparisons.length +
                    pack.collection.sources.length +
                    (pack.collection.stories?.length ?? 0) +
                    (pack.collection.landmarks?.length ?? 0);
                  const label =
                    pack.collection.title?.trim() ||
                    (index === 0 ? 'Default Pack' : `Research Pack ${index + 1}`);
                  return (
                    <option key={pack.id} value={pack.id}>
                      {label} ({count})
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>

        {/* 10-second Undo banner after Clear, Replace, or Delete Pack */}
        {undoState && (
          <div
            role="status"
            data-testid="collection-undo-banner"
            className="shrink-0 px-4 py-2.5 bg-surface-muted border-b border-potteries-brick/40 flex items-center justify-between gap-2 text-xs text-ink-primary"
          >
            <span className="font-medium">{undoState.message}</span>
            <button
              type="button"
              onClick={handleUndoLastAction}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-blue-brick text-scrim-espresso hover:bg-blue-brick-hover font-semibold transition-colors cursor-pointer shrink-0"
            >
              <Undo2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Undo</span>
            </button>
          </div>
        )}

        {/* Shared link read-only preview banner */}
        {isPreviewMode && decodedShared && (
          <div
            data-testid="shared-collection-preview-banner"
            className="shrink-0 px-4 py-3 bg-surface-muted border-b border-potteries-brick/40 space-y-2"
          >
            <p className="text-xs font-medium text-ink-primary">
              Viewing a shared collection ({decodedShared.totalValid}{' '}
              {decodedShared.totalValid === 1 ? 'item' : 'items'}) in read-only preview. Your local
              saved items are untouched until you choose an action below.
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleMergeShared}
                className="px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-blue-brick text-scrim-espresso hover:bg-blue-brick-hover text-xs font-semibold cursor-pointer transition-colors"
              >
                Merge into my collection
              </button>
              {pendingAction === 'replace' ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleReplaceWithShared}
                    className="px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingAction(null)}
                    className="px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-card-surface border border-control-border text-xs font-semibold text-ink-secondary hover:bg-surface-muted cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPendingAction('replace')}
                  className="px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer transition-colors"
                >
                  Replace my collection
                </button>
              )}
              {onDismissSharedPreview && (
                <button
                  type="button"
                  onClick={onDismissSharedPreview}
                  className="px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-card-surface border border-control-border text-xs font-semibold text-ink-secondary hover:bg-surface-muted cursor-pointer transition-colors"
                >
                  Dismiss preview
                </button>
              )}
            </div>
          </div>
        )}

        {/* Hidden file input for JSON Research Pack import */}
        <input
          ref={importInputRef}
          type="file"
          accept=".json,application/json"
          onChange={(e) => void handleImportFileChange(e)}
          aria-label="Import Research Pack JSON file"
          data-testid="collection-import-file-input"
          className="sr-only"
        />

        {/* Inline JSON import error or preview confirmation banner */}
        {importError && (
          <div
            role="alert"
            data-testid="collection-import-error"
            className="shrink-0 px-4 py-2.5 bg-surface-muted border-b border-potteries-brick/40 flex items-start justify-between gap-2 text-xs text-potteries-brick"
          >
            <span>{importError}</span>
            <button
              type="button"
              onClick={() => setImportError(null)}
              aria-label="Dismiss import error"
              className="inline-flex items-center justify-center min-w-[28px] min-h-[28px] rounded-md shrink-0 text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {pendingImport?.ok && (
          <div
            role="status"
            data-testid="collection-import-preview"
            className="shrink-0 px-4 py-3 bg-surface-muted border-b border-potteries-brick/40 space-y-2 text-xs text-ink-primary"
          >
            <p className="font-semibold">
              Import preview:{' '}
              {pendingImport.collection.title ? `"${pendingImport.collection.title}" — ` : ''}
              {pendingImport.validCount} valid {pendingImport.validCount === 1 ? 'item' : 'items'}
              {pendingImport.skippedCount > 0
                ? ` (${pendingImport.skippedCount} unrecognized skipped)`
                : ''}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleApplyImportedPack('merge')}
                className="px-3 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg bg-blue-brick text-scrim-espresso hover:bg-blue-brick-hover font-semibold cursor-pointer transition-colors"
              >
                Merge into pack
              </button>
              <button
                type="button"
                onClick={() => handleApplyImportedPack('replace')}
                className="px-3 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover font-semibold cursor-pointer transition-colors"
              >
                Replace pack
              </button>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg bg-card-surface border border-control-border text-ink-secondary hover:bg-surface-muted font-semibold cursor-pointer transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Collapsible Pack tools drawer: Pack management, Export, Import, Share, Plot, Print, Citations */}
        {packToolsOpen && (!isPreviewMode || activeTotalCount > 0) && (
          <div
            id="saved-collection-pack-tools"
            data-testid="collection-pack-tools-panel"
            className={`${DISCLOSURE_REVEAL_CLASS} shrink-0 px-4 py-2.5 border-b border-border-hairline bg-card-surface space-y-2.5 max-h-[55vh] overflow-y-auto`}
          >
            {!isPreviewMode && (
              <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-border-hairline">
                <span className="text-xs font-semibold text-ink-secondary mr-1">Manage packs:</span>
                <button
                  type="button"
                  onClick={handleCreatePack}
                  disabled={packs.length >= MAX_SAVED_PACKS}
                  aria-label="Create new research pack"
                  title={
                    packs.length >= MAX_SAVED_PACKS
                      ? `Maximum ${MAX_SAVED_PACKS} packs reached`
                      : 'Create new research pack'
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[36px] rounded-lg border border-control-border bg-paper-bg text-xs font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>New</span>
                </button>
                <button
                  type="button"
                  onClick={handleDuplicatePack}
                  disabled={packs.length >= MAX_SAVED_PACKS}
                  aria-label="Duplicate active research pack"
                  title="Duplicate active research pack"
                  className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[36px] rounded-lg border border-control-border bg-paper-bg text-xs font-semibold text-ink-secondary hover:text-ink-primary hover:bg-surface-muted disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <Files className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Duplicate</span>
                </button>
                {packs.length > 1 &&
                  (pendingAction === 'delete-pack' ? (
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handleConfirmDeletePack}
                        className="px-2.5 py-1 min-h-[44px] sm:min-h-[36px] rounded-lg bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer"
                      >
                        Delete pack
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingAction(null)}
                        className="px-2.5 py-1 min-h-[44px] sm:min-h-[36px] rounded-lg border border-control-border bg-card-surface text-xs font-semibold text-ink-secondary hover:bg-surface-muted cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPendingAction('delete-pack')}
                      aria-label="Delete active research pack"
                      title="Delete active research pack"
                      className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[36px] rounded-lg border border-control-border bg-card-surface text-xs font-semibold text-potteries-brick hover:bg-surface-muted cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  ))}
              </div>
            )}

            {activeTotalCount > 0 ? (
              <>
                <div className="flex flex-wrap items-center gap-1.5">
                  <ExportMenu
                    label="Export pack"
                    itemCount={hasIncompleteRequiredData ? 0 : activeTotalCount}
                    filenamePrefix="962-leek-road-collection"
                    formats={PACK_EXPORT_FORMATS}
                    buildContent={handleBuildExport}
                    align="left"
                  />
                  {!isPreviewMode && (
                    <button
                      type="button"
                      onClick={() => importInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-paper-bg text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Import pack</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => void handleCopyShareLink()}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                      copyLinkFailed
                        ? 'border-potteries-brick bg-surface-muted text-potteries-brick'
                        : 'border-control-border bg-paper-bg text-ink-primary hover:bg-surface-muted'
                    }`}
                  >
                    {copiedLinkNotice ? (
                      <Check className="w-3.5 h-3.5 text-[#2B593F] shrink-0" aria-hidden="true" />
                    ) : (
                      <LinkHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      {copyLinkFailed
                        ? 'Copy failed'
                        : copiedLinkNotice
                          ? 'Link copied'
                          : 'Copy collection link'}
                    </span>
                  </button>
                  {onPlotPackOnMap && (
                    <button
                      type="button"
                      disabled={plottedLandmarkIds.length === 0}
                      title={
                        plottedLandmarkIds.length > 0
                          ? `Plot ${plottedLandmarkIds.length} mapped corridor ${plottedLandmarkIds.length === 1 ? 'stop' : 'stops'} on the Historic Map`
                          : 'No saved photos or comparisons in this pack have mapped corridor locations yet'
                      }
                      onClick={() => {
                        if (plottedLandmarkIds.length === 0) return;
                        onPlotPackOnMap(
                          plottedLandmarkIds,
                          activeCollection.title?.trim() || 'Saved Collection'
                        );
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-card-surface text-blue-brick hover:bg-surface-muted disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Plot pack on Map</span>
                    </button>
                  )}
                  {onPrintResearchBrief && (
                    <button
                      type="button"
                      disabled={hasIncompleteRequiredData}
                      onClick={() => {
                        if (hasIncompleteRequiredData) return;
                        onPrintResearchBrief(activeCollection, citationStyle);
                        onClose();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-card-surface text-ink-primary hover:bg-surface-muted disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Print Research Brief</span>
                    </button>
                  )}
                  {!isPreviewMode &&
                    (pendingAction === 'clear' ? (
                      <div className="ml-auto inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleConfirmClearAll}
                          className="inline-flex items-center px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer transition-colors"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingAction(null)}
                          className="inline-flex items-center px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-card-surface text-xs font-semibold text-ink-secondary hover:bg-surface-muted cursor-pointer transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setPendingAction('clear')}
                        className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-card-surface text-xs font-semibold text-potteries-brick hover:bg-surface-muted cursor-pointer transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Clear</span>
                      </button>
                    ))}
                </div>

                {copiedLinkNotice && (
                  <p className="text-xs font-mono-ref text-[#2B593F]">{copiedLinkNotice}</p>
                )}
                {copyLinkFailed && (
                  <p role="alert" className="text-xs font-medium text-potteries-brick">
                    Clipboard access was unavailable. Try copying the URL from your browser address
                    bar.
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-hairline">
                  {/* biome-ignore lint/a11y/useSemanticElements: segmented citation style toggle uses ARIA group */}
                  <div
                    role="group"
                    aria-label="Collection citation style"
                    className="inline-flex flex-wrap items-center gap-0.5 rounded-lg bg-surface-muted p-0.5 border border-control-border"
                  >
                    {CITATION_STYLES.map((style) => {
                      const active = citationStyle === style.id;
                      return (
                        <button
                          key={style.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setCitationStyle(style.id)}
                          className={`px-2 py-1 min-h-[32px] rounded-md text-xs font-mono-ref font-semibold cursor-pointer transition-colors ${
                            active
                              ? 'bg-blue-brick text-scrim-espresso'
                              : 'text-ink-primary hover:bg-card-surface/70'
                          }`}
                        >
                          {style.label}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={hasIncompleteRequiredData}
                    onClick={() => {
                      if (hasIncompleteRequiredData) return;
                      void handleCopyAllCitations();
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg border text-xs font-semibold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors ${
                      copyCitationsFailed
                        ? 'bg-surface-muted text-potteries-brick border-potteries-brick'
                        : copiedCitations
                          ? 'bg-[#2B593F] text-white border-[#2B593F]'
                          : 'bg-card-surface text-blue-brick border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    {copiedCitations ? (
                      <>
                        <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Copied all</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{copyCitationsFailed ? 'Copy failed' : 'Copy all citations'}</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : (
              !isPreviewMode && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-paper-bg text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Import pack</span>
                  </button>
                </div>
              )
            )}
          </div>
        )}

        {/* Saved items list */}
        <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 space-y-4">
          {isLoadingRequiredData && activeTotalCount === 0 ? (
            <div className="py-10 text-center space-y-2" role="status">
              <Bookmark
                className="w-8 h-8 text-ink-secondary/50 mx-auto animate-pulse motion-reduce:animate-none"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-ink-primary">Loading saved items…</p>
            </div>
          ) : hasDatasetErrors && activeTotalCount === 0 ? (
            <div
              role="alert"
              data-testid="saved-collection-load-error"
              className="p-4 rounded-xl border border-potteries-brick/35 bg-surface-muted text-center space-y-3"
            >
              <TriangleExclamationPoint
                className="w-6 h-6 text-potteries-brick mx-auto"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-ink-primary">
                  Could not load saved {failedDatasets.map((entry) => entry.label).join(', ')}
                </p>
                <p className="text-xs text-ink-secondary leading-relaxed">
                  {unloadedFailedItemCount}{' '}
                  {unloadedFailedItemCount === 1 ? 'saved item is' : 'saved items are'} temporarily
                  unavailable. Check your connection and try again.
                </p>
              </div>
              <button
                type="button"
                onClick={handleRetryFailedDatasets}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          ) : activeTotalCount === 0 ? (
            <div className="py-10 text-center space-y-3">
              <Bookmark className="w-8 h-8 text-ink-secondary/50 mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-ink-primary">No saved items yet</p>
              <p className="text-xs text-ink-secondary max-w-xs mx-auto leading-relaxed">
                Click <strong>Save</strong> on any picture, Then &amp; Now comparison, bibliography
                source, story, or corridor landmark to build an exportable, shareable research pack.
              </p>
              {!isPreviewMode && (
                <button
                  type="button"
                  onClick={() => importInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-paper-bg text-ink-primary hover:bg-surface-muted text-xs font-semibold cursor-pointer transition-colors"
                >
                  <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Import pack (.json)</span>
                </button>
              )}
            </div>
          ) : (
            <>
              {hasDatasetErrors && (
                <div
                  role="alert"
                  data-testid="saved-collection-partial-error"
                  className="p-3 rounded-xl border border-potteries-brick/35 bg-surface-muted space-y-2"
                >
                  <div className="flex items-start gap-2">
                    <TriangleExclamationPoint
                      className="w-4 h-4 text-potteries-brick shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-xs font-semibold text-ink-primary">
                        Some saved items could not load (
                        {failedDatasets.map((entry) => entry.label).join(', ')})
                      </p>
                      <p className="text-xs text-ink-secondary leading-relaxed">
                        {unloadedFailedItemCount}{' '}
                        {unloadedFailedItemCount === 1 ? 'item is' : 'items are'} missing from this
                        view. Export pack and Copy all citations are paused until all saved datasets
                        load.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleRetryFailedDatasets}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                </div>
              )}
              {/* Named Research Pack metadata (1-line summary + Edit details toggle) */}
              {!isPreviewMode ? (
                <section
                  aria-label="Research pack details"
                  className="px-3 py-2.5 rounded-xl border border-border-hairline bg-paper-bg/70 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-ink-primary truncate">
                        {localCollection.title?.trim() || 'Untitled research pack'}
                      </p>
                      {localCollection.description?.trim() && !editingPackDetails && (
                        <p className="text-xs text-ink-secondary truncate">
                          {localCollection.description.trim()}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-expanded={editingPackDetails}
                      aria-controls="saved-collection-pack-details-form"
                      data-testid="collection-edit-details-toggle"
                      onClick={() => setEditingPackDetails((prev) => !prev)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[32px] rounded-lg border border-control-border bg-card-surface text-xs font-semibold text-ink-primary hover:bg-surface-muted cursor-pointer transition-colors shrink-0"
                    >
                      <Pencil className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>{editingPackDetails ? 'Done' : 'Edit details'}</span>
                    </button>
                  </div>
                  {editingPackDetails && (
                    <div
                      id="saved-collection-pack-details-form"
                      className={`${DISCLOSURE_REVEAL_CLASS} space-y-2 pt-1`}
                    >
                      <input
                        type="text"
                        data-testid="collection-pack-title-input"
                        value={draftTitle}
                        onChange={(event) => setDraftTitle(event.target.value)}
                        onBlur={() => {
                          if (draftTitle.trim() !== (localCollection.title ?? '')) {
                            setMeta({ title: draftTitle });
                          }
                        }}
                        maxLength={MAX_COLLECTION_TITLE_LENGTH}
                        placeholder="Name this research pack (e.g. Bucknall Colliery 1898)…"
                        aria-label="Research pack title"
                        className="archive-input-light w-full px-2.5 py-1.5 rounded-lg text-xs font-semibold placeholder:font-normal"
                      />
                      <textarea
                        rows={2}
                        data-testid="collection-pack-description-input"
                        value={draftDescription}
                        onChange={(event) => setDraftDescription(event.target.value)}
                        onBlur={() => {
                          if (draftDescription.trim() !== (localCollection.description ?? '')) {
                            setMeta({ description: draftDescription });
                          }
                        }}
                        maxLength={MAX_COLLECTION_DESCRIPTION_LENGTH}
                        placeholder="Add a brief research summary or question…"
                        aria-label="Research pack description"
                        className="archive-input-light w-full px-2.5 py-1.5 rounded-lg text-xs resize-none"
                      />
                    </div>
                  )}
                </section>
              ) : (
                (activeCollection.title || activeCollection.description) && (
                  <section
                    aria-label="Shared research pack details"
                    className="p-3 rounded-xl border border-border-hairline bg-paper-bg/70 space-y-1"
                  >
                    {activeCollection.title && (
                      <p className="text-xs font-semibold text-ink-primary">
                        {activeCollection.title}
                      </p>
                    )}
                    {activeCollection.description && (
                      <p className="text-xs text-ink-secondary leading-relaxed">
                        {activeCollection.description}
                      </p>
                    )}
                  </section>
                )
              )}

              {/* Tag filter chips bar */}
              {allAvailableTags.length > 0 && (
                /* biome-ignore lint/a11y/useSemanticElements: tag filter chip group uses ARIA group */
                <div
                  data-testid="collection-tag-filter-bar"
                  role="group"
                  aria-label="Filter saved items by tag"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  <span className="inline-flex items-center gap-1 text-xs font-mono-ref text-ink-secondary mr-0.5">
                    <Tag className="w-3 h-3" aria-hidden="true" />
                    <span>Tags:</span>
                  </span>
                  <button
                    type="button"
                    aria-pressed={activeTagFilter === null}
                    onClick={() => setActiveTagFilter(null)}
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-colors border ${
                      activeTagFilter === null
                        ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                        : 'bg-card-surface text-ink-secondary border-control-border hover:bg-surface-muted'
                    }`}
                  >
                    All ({activeTotalCount})
                  </button>
                  {allAvailableTags.map((tag) => {
                    const active = activeTagFilter?.toLowerCase() === tag.toLowerCase();
                    return (
                      <button
                        key={tag}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setActiveTagFilter(active ? null : tag)}
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold cursor-pointer transition-colors border ${
                          active
                            ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                            : 'bg-card-surface text-ink-primary border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              )}

              {activeTagFilter && filteredTotalCount === 0 && (
                <p className="text-xs text-ink-secondary text-center py-6">
                  No saved items match tag <strong>{activeTagFilter}</strong>.
                </p>
              )}

              {filteredPlates.length > 0 && (
                <section aria-label="Saved pictures" className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pictures ({filteredPlates.length})</span>
                  </h3>
                  <ul className="space-y-2">
                    {filteredPlates.map((plate, index) => {
                      const itemKey = getSavedItemKey('plate', plate.file);
                      return (
                        <li
                          key={plate.file}
                          className="p-2 rounded-xl border border-border-hairline bg-paper-bg/70 hover:border-control-border transition-colors"
                        >
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onJumpToPlate(plate, resolvedPlates);
                                onClose();
                              }}
                              className="flex-1 min-w-0 text-left flex items-start gap-2.5 cursor-pointer group"
                            >
                              <ArchivalThumbnail
                                file={plate.file}
                                alt={plate.alt}
                                variant={plate.variant}
                                sizes="56px"
                                width={56}
                                height={44}
                                tone="light"
                                loading="lazy"
                                className="w-14 h-11 rounded-lg"
                              />
                              <span className="min-w-0 flex-1 space-y-0.5">
                                <span className="block text-xs font-mono-ref font-semibold text-potteries-brick">
                                  {plate.date}
                                </span>
                                <span className="block text-xs font-medium text-ink-primary group-hover:text-potteries-brick transition-colors line-clamp-2 leading-snug">
                                  {plate.caption}
                                </span>
                              </span>
                            </button>
                            {!isPreviewMode && (
                              <div className="shrink-0 flex items-center gap-0.5">
                                {!activeTagFilter && filteredPlates.length > 1 && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={index === 0}
                                      onClick={() => moveItem('plate', plate.file, 'up')}
                                      aria-label={`Move ${plate.caption} up`}
                                      className="inline-flex items-center justify-center min-w-[28px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={index === filteredPlates.length - 1}
                                      onClick={() => moveItem('plate', plate.file, 'down')}
                                      aria-label={`Move ${plate.caption} down`}
                                      className="inline-flex items-center justify-center min-w-[28px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => removeItem('plate', plate.file)}
                                  aria-label={`Remove ${plate.caption} from saved collection`}
                                  className="inline-flex items-center justify-center min-w-[32px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-potteries-brick transition-colors cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </div>
                          <SavedItemAnnotations
                            kind="plate"
                            id={plate.file}
                            itemLabel={plate.caption}
                            note={activeCollection.notes?.[itemKey] ?? ''}
                            tags={activeCollection.tags?.[itemKey] ?? []}
                            readOnly={isPreviewMode}
                            onSaveNote={(val) => setItemNote('plate', plate.file, val)}
                            onSaveTags={(val) => setItemTags('plate', plate.file, val)}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {filteredComparisons.length > 0 && (
                <section aria-label="Saved Then and Now comparisons" className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    <SquareAxisVertical className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Then &amp; Now Comparisons ({filteredComparisons.length})</span>
                  </h3>
                  <ul className="space-y-2">
                    {filteredComparisons.map((pair, index) => {
                      const itemKey = getSavedItemKey('comparison', pair.id);
                      return (
                        <li
                          key={pair.id}
                          className="p-2.5 rounded-xl border border-border-hairline bg-paper-bg/70 hover:border-control-border transition-colors"
                        >
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onJumpToComparison(pair.id);
                                onClose();
                              }}
                              className="flex-1 min-w-0 text-left space-y-0.5 cursor-pointer group"
                            >
                              <span className="block text-xs font-semibold text-ink-primary group-hover:text-potteries-brick transition-colors">
                                {pair.title}
                              </span>
                              <span className="block text-xs text-ink-secondary truncate">
                                {pair.location} · {pair.beforeLabel} vs {pair.afterLabel}
                              </span>
                            </button>
                            {!isPreviewMode && (
                              <div className="shrink-0 flex items-center gap-0.5">
                                {!activeTagFilter && filteredComparisons.length > 1 && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={index === 0}
                                      onClick={() => moveItem('comparison', pair.id, 'up')}
                                      aria-label={`Move ${pair.title} up`}
                                      className="inline-flex items-center justify-center min-w-[28px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={index === filteredComparisons.length - 1}
                                      onClick={() => moveItem('comparison', pair.id, 'down')}
                                      aria-label={`Move ${pair.title} down`}
                                      className="inline-flex items-center justify-center min-w-[28px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => removeItem('comparison', pair.id)}
                                  aria-label={`Remove ${pair.title} from saved collection`}
                                  className="inline-flex items-center justify-center min-w-[32px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-potteries-brick transition-colors cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </div>
                          <SavedItemAnnotations
                            kind="comparison"
                            id={pair.id}
                            itemLabel={pair.title}
                            note={activeCollection.notes?.[itemKey] ?? ''}
                            tags={activeCollection.tags?.[itemKey] ?? []}
                            readOnly={isPreviewMode}
                            onSaveNote={(val) => setItemNote('comparison', pair.id, val)}
                            onSaveTags={(val) => setItemTags('comparison', pair.id, val)}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {filteredSources.length > 0 && (
                <section aria-label="Saved bibliography sources" className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    <BookBookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Bibliography Sources ({filteredSources.length})</span>
                  </h3>
                  <ul className="space-y-2">
                    {filteredSources.map((src, index) => {
                      const itemKey = getSavedItemKey('source', src.id);
                      return (
                        <li
                          key={src.id}
                          className="p-2.5 rounded-xl border border-border-hairline bg-paper-bg/70 hover:border-control-border transition-colors"
                        >
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onJumpToSource(src.id);
                                onClose();
                              }}
                              className="flex-1 min-w-0 text-left space-y-0.5 cursor-pointer group"
                            >
                              <span className="block text-xs font-mono-ref text-blue-brick font-semibold">
                                {src.repository}
                              </span>
                              <span className="block text-xs font-medium text-ink-primary group-hover:text-potteries-brick transition-colors line-clamp-2 leading-snug">
                                {src.label}
                              </span>
                            </button>
                            {!isPreviewMode && (
                              <div className="shrink-0 flex items-center gap-0.5">
                                {!activeTagFilter && filteredSources.length > 1 && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={index === 0}
                                      onClick={() => moveItem('source', src.id, 'up')}
                                      aria-label={`Move ${src.label} up`}
                                      className="inline-flex items-center justify-center min-w-[28px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={index === filteredSources.length - 1}
                                      onClick={() => moveItem('source', src.id, 'down')}
                                      aria-label={`Move ${src.label} down`}
                                      className="inline-flex items-center justify-center min-w-[28px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => removeItem('source', src.id)}
                                  aria-label={`Remove ${src.label} from saved collection`}
                                  className="inline-flex items-center justify-center min-w-[32px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-potteries-brick transition-colors cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </div>
                          <SavedItemAnnotations
                            kind="source"
                            id={src.id}
                            itemLabel={src.label}
                            note={activeCollection.notes?.[itemKey] ?? ''}
                            tags={activeCollection.tags?.[itemKey] ?? []}
                            readOnly={isPreviewMode}
                            onSaveNote={(val) => setItemNote('source', src.id, val)}
                            onSaveTags={(val) => setItemTags('source', src.id, val)}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {filteredStories.length > 0 && (
                <section aria-label="Saved local stories" className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Stories ({filteredStories.length})</span>
                  </h3>
                  <ul className="space-y-2">
                    {filteredStories.map((story, index) => {
                      const itemKey = getSavedItemKey('story', story.id);
                      return (
                        <li
                          key={story.id}
                          className="p-2.5 rounded-xl border border-border-hairline bg-paper-bg/70 hover:border-control-border transition-colors"
                        >
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onJumpToStory?.(story.id);
                                onClose();
                              }}
                              className="flex-1 min-w-0 text-left space-y-0.5 cursor-pointer group"
                            >
                              <span className="block text-xs font-mono-ref text-potteries-brick font-semibold">
                                {story.era}
                              </span>
                              <span className="block text-xs font-semibold text-ink-primary group-hover:text-potteries-brick transition-colors leading-snug">
                                {story.title}
                              </span>
                              <span className="block text-xs text-ink-secondary line-clamp-2">
                                {story.hook}
                              </span>
                            </button>
                            {!isPreviewMode && (
                              <div className="shrink-0 flex items-center gap-0.5">
                                {!activeTagFilter && filteredStories.length > 1 && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={index === 0}
                                      onClick={() => moveItem('story', story.id, 'up')}
                                      aria-label={`Move ${story.title} up`}
                                      className="inline-flex items-center justify-center min-w-[28px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={index === filteredStories.length - 1}
                                      onClick={() => moveItem('story', story.id, 'down')}
                                      aria-label={`Move ${story.title} down`}
                                      className="inline-flex items-center justify-center min-w-[28px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => removeItem('story', story.id)}
                                  aria-label={`Remove ${story.title} from saved collection`}
                                  className="inline-flex items-center justify-center min-w-[32px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-potteries-brick transition-colors cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </div>
                          <SavedItemAnnotations
                            kind="story"
                            id={story.id}
                            itemLabel={story.title}
                            note={activeCollection.notes?.[itemKey] ?? ''}
                            tags={activeCollection.tags?.[itemKey] ?? []}
                            readOnly={isPreviewMode}
                            onSaveNote={(val) => setItemNote('story', story.id, val)}
                            onSaveTags={(val) => setItemTags('story', story.id, val)}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {filteredLandmarks.length > 0 && (
                <section aria-label="Saved corridor landmarks" className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Landmarks ({filteredLandmarks.length})</span>
                  </h3>
                  <ul className="space-y-2">
                    {filteredLandmarks.map((lm, index) => {
                      const itemKey = getSavedItemKey('landmark', lm.id);
                      return (
                        <li
                          key={lm.id}
                          className="p-2.5 rounded-xl border border-border-hairline bg-paper-bg/70 hover:border-control-border transition-colors"
                        >
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onJumpToLandmark?.(lm.id);
                                onClose();
                              }}
                              className="flex-1 min-w-0 text-left space-y-0.5 cursor-pointer group"
                            >
                              <span className="block text-xs font-mono-ref text-blue-brick font-semibold">
                                {lm.lat.toFixed(5)}°N, {Math.abs(lm.lon).toFixed(5)}°W
                              </span>
                              <span className="block text-xs font-semibold text-ink-primary group-hover:text-potteries-brick transition-colors leading-snug">
                                {lm.shortTitle}
                              </span>
                            </button>
                            {!isPreviewMode && (
                              <div className="shrink-0 flex items-center gap-0.5">
                                {!activeTagFilter && filteredLandmarks.length > 1 && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={index === 0}
                                      onClick={() => moveItem('landmark', lm.id, 'up')}
                                      aria-label={`Move ${lm.shortTitle} up`}
                                      className="inline-flex items-center justify-center min-w-[28px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={index === filteredLandmarks.length - 1}
                                      onClick={() => moveItem('landmark', lm.id, 'down')}
                                      aria-label={`Move ${lm.shortTitle} down`}
                                      className="inline-flex items-center justify-center min-w-[28px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                                    </button>
                                  </>
                                )}
                                <button
                                  type="button"
                                  onClick={() => removeItem('landmark', lm.id)}
                                  aria-label={`Remove ${lm.shortTitle} from saved collection`}
                                  className="inline-flex items-center justify-center min-w-[32px] min-h-[32px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-potteries-brick transition-colors cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </div>
                          <SavedItemAnnotations
                            kind="landmark"
                            id={lm.id}
                            itemLabel={lm.shortTitle}
                            note={activeCollection.notes?.[itemKey] ?? ''}
                            tags={activeCollection.tags?.[itemKey] ?? []}
                            readOnly={isPreviewMode}
                            onSaveNote={(val) => setItemNote('landmark', lm.id, val)}
                            onSaveTags={(val) => setItemTags('landmark', lm.id, val)}
                          />
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>

        <div className="sr-only" aria-live="polite" role="status">
          {liveNotice}
        </div>
      </aside>
    </div>
  );
}
