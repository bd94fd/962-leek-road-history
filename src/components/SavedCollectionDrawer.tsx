import {
  BookBookmark,
  Bookmark,
  Check,
  Copy,
  Image as ImageIcon,
  LinkHorizontal,
  MapPin,
  Plus,
  Printer,
  RotateCcw,
  SquareAxisVertical,
  Tag,
  Trash2,
  TriangleExclamationPoint,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { SourceRecord } from '../data/sources';
import type { ComparisonPair, GalleryItem } from '../data/types';
import { useFocusTrap } from '../hooks/useFocusTrap';
import {
  type CitationStyle,
  copyTextToClipboard,
  formatGalleryCitation,
  formatSourceCitation,
} from '../utils/citationFormat';
import { buildCollectionExport, type ExportFormat } from '../utils/dataExport';
import { buildHashState } from '../utils/hashState';
import {
  type CollectionImportResult,
  decodeCollectionParam,
  encodeCollectionParam,
  getSavedItemKey,
  MAX_COLLECTION_DESCRIPTION_LENGTH,
  MAX_COLLECTION_TITLE_LENGTH,
  MAX_SAVED_ITEM_NOTE_LENGTH,
  MAX_SAVED_ITEM_TAGS,
  MAX_SAVED_TAG_LENGTH,
  MAX_SHARED_COLLECTION_ITEMS,
  parseCollectionImportJson,
  parseCustomComparisonId,
  type SavedCollectionState,
  type SavedItemKind,
  useSavedCollection,
} from '../utils/savedCollection';
import ArchivalThumbnail from './ArchivalThumbnail';
import { ExportMenu } from './ExportMenu';

let cachedGalleryByFile: ReadonlyMap<string, GalleryItem> | null = null;
let cachedComparisonById: ReadonlyMap<string, ComparisonPair> | null = null;
let cachedSourcesById: Readonly<Record<string, SourceRecord>> | null = null;
let cachedLandmarksByGalleryFile: ReadonlyMap<string, readonly string[]> | null = null;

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

async function loadSourcesRecord(): Promise<Readonly<Record<string, SourceRecord>>> {
  if (cachedSourcesById) return cachedSourcesById;
  const { SOURCES } = await import('../data/sources');
  cachedSourcesById = SOURCES;
  return SOURCES;
}

const CITATION_STYLES: readonly { id: CitationStyle; label: string }[] = [
  { id: 'bho', label: 'British History Online' },
  { id: 'chicago', label: 'Chicago' },
  { id: 'mla', label: 'MLA' },
];

export interface SavedCollectionDrawerProps {
  open: boolean;
  onClose: () => void;
  sharedColParam?: string | null;
  onDismissSharedPreview?: () => void;
  onInvalidSharedCol?: () => void;
  onJumpToPlate: (item: GalleryItem, contextItems?: GalleryItem[]) => void;
  onJumpToComparison: (pairId: string) => void;
  onJumpToSource: (sourceId: string) => void;
  onPlotPackOnMap?: (landmarkIds: readonly string[], packTitle: string) => void;
  onPrintResearchBrief?: (collection: SavedCollectionState, citationStyle: CitationStyle) => void;
}

interface SavedItemAnnotationsProps {
  kind: SavedItemKind;
  id: string;
  itemLabel: string;
  note: string;
  tags: readonly string[];
  readOnly: boolean;
  onSaveNote: (note: string) => void;
  onSaveTags: (tags: readonly string[]) => void;
}

function SavedItemAnnotations({
  kind,
  id,
  itemLabel,
  note,
  tags,
  readOnly,
  onSaveNote,
  onSaveTags,
}: SavedItemAnnotationsProps) {
  const [draftNote, setDraftNote] = useState(note);
  const [draftTag, setDraftTag] = useState('');

  useEffect(() => {
    setDraftNote(note);
  }, [note]);

  const handleAddTag = () => {
    const clean = draftTag.replace(/\s+/g, ' ').trim().slice(0, MAX_SAVED_TAG_LENGTH);
    if (!clean) return;
    if (tags.length >= MAX_SAVED_ITEM_TAGS) return;
    if (tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setDraftTag('');
      return;
    }
    onSaveTags([...tags, clean]);
    setDraftTag('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    onSaveTags(tags.filter((t) => t !== tagToRemove));
  };

  if (readOnly && !note && tags.length === 0) return null;

  return (
    <div
      data-testid={`saved-item-annotations-${kind}-${id}`}
      className="mt-2 pt-2 border-t border-border-hairline/70 space-y-1.5"
    >
      {/* Tags list + add input */}
      <div className="flex flex-wrap items-center gap-1">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-muted border border-control-border text-xs font-medium text-ink-primary"
          >
            <span>{tag}</span>
            {!readOnly && (
              <button
                type="button"
                onClick={() => handleRemoveTag(tag)}
                aria-label={`Remove tag ${tag} from ${itemLabel}`}
                className="inline-flex items-center justify-center rounded-full text-ink-secondary hover:text-potteries-brick cursor-pointer"
              >
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            )}
          </span>
        ))}
        {!readOnly && tags.length < MAX_SAVED_ITEM_TAGS && (
          <div className="inline-flex items-center gap-1">
            <input
              type="text"
              value={draftTag}
              onChange={(event) => setDraftTag(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  handleAddTag();
                }
              }}
              maxLength={MAX_SAVED_TAG_LENGTH}
              placeholder="Add tag…"
              aria-label={`Add tag for ${itemLabel}`}
              className="w-24 px-2 py-0.5 rounded-md border border-control-border bg-white text-xs text-ink-primary placeholder:text-ink-secondary/70 focus:outline-hidden focus:border-blue-brick"
            />
            <button
              type="button"
              onClick={handleAddTag}
              disabled={!draftTag.trim()}
              aria-label={`Save tag for ${itemLabel}`}
              className="inline-flex items-center justify-center w-6 h-6 rounded-md border border-control-border bg-white text-ink-secondary hover:text-blue-brick hover:bg-surface-muted disabled:opacity-40 cursor-pointer disabled:cursor-default transition-colors"
            >
              <Plus className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {/* Inline note */}
      {readOnly ? (
        note ? (
          <p className="text-xs text-ink-secondary italic leading-relaxed">{note}</p>
        ) : null
      ) : (
        <input
          type="text"
          value={draftNote}
          onChange={(event) => setDraftNote(event.target.value)}
          onBlur={() => {
            if (draftNote.trim() !== note) {
              onSaveNote(draftNote);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.currentTarget.blur();
            }
          }}
          maxLength={MAX_SAVED_ITEM_NOTE_LENGTH}
          placeholder="Add research note…"
          aria-label={`Research note for ${itemLabel}`}
          className="w-full px-2 py-1 rounded-md border border-border-hairline bg-white text-xs text-ink-primary placeholder:text-ink-secondary/70 focus:outline-hidden focus:border-blue-brick"
        />
      )}
    </div>
  );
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
  onPlotPackOnMap,
  onPrintResearchBrief,
}: SavedCollectionDrawerProps) {
  const {
    collection: localCollection,
    removeItem,
    clearAll,
    mergeCollection,
    replaceCollection,
    setMeta,
    setItemNote,
    setItemTags,
  } = useSavedCollection();

  const [citationStyle, setCitationStyle] = useState<CitationStyle>('bho');
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState(localCollection.title ?? '');
  const [draftDescription, setDraftDescription] = useState(localCollection.description ?? '');
  const [copiedLinkNotice, setCopiedLinkNotice] = useState<string | null>(null);
  const [copyLinkFailed, setCopyLinkFailed] = useState(false);
  const [copiedCitations, setCopiedCitations] = useState(false);
  const [copyCitationsFailed, setCopyCitationsFailed] = useState(false);
  const [pendingAction, setPendingAction] = useState<'clear' | 'replace' | null>(null);
  const [undoState, setUndoState] = useState<{
    previous: SavedCollectionState;
    message: string;
  } | null>(null);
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

  const scheduleUndoBanner = (previous: SavedCollectionState, message: string) => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    setUndoState({ previous, message });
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
  const [datasetRetryTick, setDatasetRetryTick] = useState(0);
  const mountedRef = useRef(true);
  const inFlightRef = useRef({ gallery: false, comparisons: false, sources: false });
  const statusRef = useRef({
    gallery: cachedGalleryByFile ? ('loaded' as DatasetLoadStatus) : ('idle' as DatasetLoadStatus),
    comparisons: cachedComparisonById
      ? ('loaded' as DatasetLoadStatus)
      : ('idle' as DatasetLoadStatus),
    sources: cachedSourcesById ? ('loaded' as DatasetLoadStatus) : ('idle' as DatasetLoadStatus),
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

  const isLoadingRequiredData =
    (needsPlates && (galleryStatus === 'idle' || galleryStatus === 'loading')) ||
    (needsComparisons && (comparisonStatus === 'idle' || comparisonStatus === 'loading')) ||
    (needsSources && (sourcesStatus === 'idle' || sourcesStatus === 'loading'));

  const expectedCollection =
    sharedColParam && rawSharedDecoded ? rawSharedDecoded.collection : localCollection;

  const failedDatasets = useMemo(() => {
    const failed: { key: 'plates' | 'comparisons' | 'sources'; label: string; count: number }[] =
      [];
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
    return failed;
  }, [
    needsPlates,
    needsComparisons,
    needsSources,
    galleryStatus,
    comparisonStatus,
    sourcesStatus,
    expectedCollection.plates.length,
    expectedCollection.comparisons.length,
    expectedCollection.sources.length,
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
      void loadSourcesRecord()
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
  }, [open, needsPlates, needsComparisons, needsSources, datasetRetryTick]);

  const validationSets = useMemo(
    () => ({
      validPlates: galleryByFile ? new Set<string>(galleryByFile.keys()) : undefined,
      validComparisons: comparisonById ? new Set<string>(comparisonById.keys()) : undefined,
      validSources: sourcesById ? new Set<string>(Object.keys(sourcesById)) : undefined,
    }),
    [galleryByFile, comparisonById, sourcesById]
  );

  const decodedShared = useMemo(() => {
    if (!sharedColParam || isLoadingRequiredData || hasDatasetErrors) return null;
    const result = decodeCollectionParam(sharedColParam, validationSets);
    return result.totalValid > 0 ? result : null;
  }, [sharedColParam, isLoadingRequiredData, hasDatasetErrors, validationSets]);

  const isInvalidSharedCol = Boolean(
    sharedColParam && !isLoadingRequiredData && !hasDatasetErrors && !decodedShared
  );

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

  const resolvedComparisons = useMemo(() => {
    if (!comparisonById) return [];
    const out: ComparisonPair[] = [];
    for (const id of activeCollection.comparisons) {
      const curated = comparisonById.get(id);
      if (curated) {
        out.push(curated);
        continue;
      }
      const parsedCustom = parseCustomComparisonId(id);
      if (parsedCustom && galleryByFile) {
        const beforeItem = galleryByFile.get(parsedCustom.beforeFile);
        const afterItem = galleryByFile.get(parsedCustom.afterFile);
        if (beforeItem && afterItem) {
          const sourceIds = Array.from(
            new Set(
              [beforeItem.sourceId, afterItem.sourceId].filter(
                (srcId): srcId is NonNullable<typeof srcId> => Boolean(srcId)
              )
            )
          );
          out.push({
            id,
            title: `Custom: ${beforeItem.date} vs ${afterItem.date}`,
            location: 'Custom Two-Plate Comparison',
            beforeLabel: beforeItem.date,
            beforeFile: parsedCustom.beforeFile,
            afterLabel: afterItem.date,
            afterFile: parsedCustom.afterFile,
            notes: `${beforeItem.caption} compared with ${afterItem.caption}.`,
            sourceIds,
          });
        }
      }
    }
    return out;
  }, [activeCollection.comparisons, comparisonById, galleryByFile]);

  const resolvedSources = useMemo(
    () =>
      sourcesById
        ? activeCollection.sources
            .map((id) => sourcesById[id])
            .filter((src): src is SourceRecord => Boolean(src))
        : [],
    [activeCollection.sources, sourcesById]
  );

  const activeTotalCount =
    resolvedPlates.length + resolvedComparisons.length + resolvedSources.length;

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

  const filteredTotalCount =
    filteredPlates.length + filteredComparisons.length + filteredSources.length;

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

  const plottedLandmarkIds = useMemo(() => {
    const ids = new Set<string>();
    if (landmarksByFile) {
      for (const file of activeCollection.plates) {
        for (const lmId of landmarksByFile.get(file) ?? []) {
          ids.add(lmId);
        }
      }
    }
    for (const pair of resolvedComparisons) {
      if (pair.landmarkId) {
        ids.add(pair.landmarkId);
      }
    }
    return Array.from(ids);
  }, [activeCollection.plates, landmarksByFile, resolvedComparisons]);

  const handleImportFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setImportError(null);
    setPendingImport(null);
    try {
      const text = await file.text();
      const [gMap, cMap, sRec] = await Promise.all([
        galleryByFile ? Promise.resolve(galleryByFile) : loadGalleryByFile(),
        comparisonById ? Promise.resolve(comparisonById) : loadComparisonById(),
        sourcesById ? Promise.resolve(sourcesById) : loadSourcesRecord(),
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
      }
      const result = parseCollectionImportJson(text, {
        validPlates: new Set(gMap.keys()),
        validComparisons: new Set(cMap.keys()),
        validSources: new Set(Object.keys(sRec)),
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

  const handleApplyImportedPack = (mode: 'merge' | 'replace') => {
    if (!pendingImport?.ok) return;
    if (mode === 'replace') {
      const previousSnapshot: SavedCollectionState = {
        plates: [...localCollection.plates],
        comparisons: [...localCollection.comparisons],
        sources: [...localCollection.sources],
        ...(localCollection.title ? { title: localCollection.title } : {}),
        ...(localCollection.description ? { description: localCollection.description } : {}),
        ...(localCollection.notes ? { notes: { ...localCollection.notes } } : {}),
        ...(localCollection.tags ? { tags: { ...localCollection.tags } } : {}),
      };
      replaceCollection(pendingImport.collection, validationSets);
      scheduleUndoBanner(
        previousSnapshot,
        `Replaced your collection with ${pendingImport.validCount} imported ${pendingImport.validCount === 1 ? 'item' : 'items'}.`
      );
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
    const ok = await copyTextToClipboard(fullUrl);
    if (ok) {
      setCopyLinkFailed(false);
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
      setCopiedLinkNotice(msg);
      setLiveNotice(msg);
      window.setTimeout(() => {
        setCopiedLinkNotice(null);
      }, 3000);
    } else {
      setCopiedLinkNotice(null);
      setCopyLinkFailed(true);
      setLiveNotice('Could not copy collection link to clipboard');
      window.setTimeout(() => {
        setCopyLinkFailed(false);
      }, 3000);
    }
  };

  const handleCopyAllCitations = async () => {
    const lines: string[] = [];
    for (const plate of resolvedPlates) {
      lines.push(formatGalleryCitation(plate, citationStyle));
    }
    for (const pair of resolvedComparisons) {
      lines.push(
        `${pair.title} (${pair.beforeLabel} vs ${pair.afterLabel}), ${pair.location} — 962 Leek Road & Bucknall Local History Archive.`
      );
    }
    for (const src of resolvedSources) {
      lines.push(formatSourceCitation(src, citationStyle));
    }
    if (lines.length === 0) return;
    const ok = await copyTextToClipboard(lines.join('\n'));
    if (ok) {
      setCopyCitationsFailed(false);
      setCopiedCitations(true);
      setLiveNotice(
        `Copied ${lines.length} ${citationStyle.toUpperCase()} ${lines.length === 1 ? 'citation' : 'citations'}`
      );
      window.setTimeout(() => {
        setCopiedCitations(false);
      }, 2000);
    } else {
      setCopiedCitations(false);
      setCopyCitationsFailed(true);
      setLiveNotice('Could not copy citations to clipboard');
      window.setTimeout(() => {
        setCopyCitationsFailed(false);
      }, 3000);
    }
  };

  const handleBuildExport = (format: ExportFormat) =>
    buildCollectionExport(
      {
        plates: resolvedPlates,
        comparisons: resolvedComparisons,
        sources: resolvedSources,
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
    const previousSnapshot: SavedCollectionState = {
      plates: [...localCollection.plates],
      comparisons: [...localCollection.comparisons],
      sources: [...localCollection.sources],
      ...(localCollection.title ? { title: localCollection.title } : {}),
      ...(localCollection.description ? { description: localCollection.description } : {}),
      ...(localCollection.notes ? { notes: { ...localCollection.notes } } : {}),
      ...(localCollection.tags ? { tags: { ...localCollection.tags } } : {}),
    };
    replaceCollection(decodedShared.collection, validationSets);
    setPendingAction(null);
    scheduleUndoBanner(
      previousSnapshot,
      `Replaced your collection with ${decodedShared.totalValid} shared ${decodedShared.totalValid === 1 ? 'item' : 'items'}.`
    );
    setLiveNotice(`Replaced your collection with ${decodedShared.totalValid} shared items`);
    onDismissSharedPreview?.();
  };

  const handleConfirmClearAll = () => {
    const previousSnapshot: SavedCollectionState = {
      plates: [...localCollection.plates],
      comparisons: [...localCollection.comparisons],
      sources: [...localCollection.sources],
      ...(localCollection.title ? { title: localCollection.title } : {}),
      ...(localCollection.description ? { description: localCollection.description } : {}),
      ...(localCollection.notes ? { notes: { ...localCollection.notes } } : {}),
      ...(localCollection.tags ? { tags: { ...localCollection.tags } } : {}),
    };
    clearAll();
    setPendingAction(null);
    scheduleUndoBanner(previousSnapshot, 'Cleared your saved collection.');
    setLiveNotice('Cleared saved collection');
  };

  const handleUndoLastAction = () => {
    if (!undoState) return;
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    replaceCollection(undoState.previous);
    setUndoState(null);
    setLiveNotice('Restored previous saved collection');
  };

  if (!open || isInvalidSharedCol) return null;

  return (
    <div className="print-hidden fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        data-testid="saved-collection-backdrop"
        aria-hidden="true"
        onClick={onClose}
        className="backdrop-reveal fixed inset-0 bg-black/45"
      />

      {/* Slide-over drawer */}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="saved-collection-heading"
        data-testid="saved-collection-drawer"
        className="drawer-reveal relative z-10 w-full max-w-md h-full bg-white border-l border-control-border shadow-modal flex flex-col"
      >
        <div className="shrink-0 flex items-center justify-between gap-2 px-4 py-3.5 border-b border-border-hairline bg-paper-bg">
          <div className="flex items-center gap-2 min-w-0">
            <Bookmark className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
            <h2
              id="saved-collection-heading"
              className="text-base font-semibold text-ink-primary truncate"
            >
              {isPreviewMode ? 'Shared Collection Preview' : 'Saved Collection'} ({activeTotalCount}
              )
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved collection"
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-ink-primary transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 10-second Undo banner after Clear or Replace */}
        {undoState && (
          <div
            role="status"
            data-testid="collection-undo-banner"
            className="shrink-0 px-4 py-2.5 bg-[#FDF3E7] border-b border-[#E7D09D] flex items-center justify-between gap-2 text-xs text-[#3A2B12]"
          >
            <span className="font-medium">{undoState.message}</span>
            <button
              type="button"
              onClick={handleUndoLastAction}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg bg-blue-brick text-white hover:bg-blue-brick-hover font-semibold transition-colors cursor-pointer shrink-0"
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
            className="shrink-0 px-4 py-3 bg-[#FDF3E7] border-b border-[#E7D09D] space-y-2"
          >
            <p className="text-xs font-medium text-[#3A2B12]">
              Viewing a shared collection ({decodedShared.totalValid}{' '}
              {decodedShared.totalValid === 1 ? 'item' : 'items'}) in read-only preview. Your local
              saved items are untouched until you choose an action below.
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleMergeShared}
                className="px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-blue-brick text-white hover:bg-blue-brick-hover text-xs font-semibold cursor-pointer transition-colors"
              >
                Merge into my collection
              </button>
              {pendingAction === 'replace' ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleReplaceWithShared}
                    className="px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-potteries-brick text-white hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingAction(null)}
                    className="px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-white border border-control-border text-xs font-semibold text-ink-secondary hover:bg-surface-muted cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setPendingAction('replace')}
                  className="px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-potteries-brick text-white hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer transition-colors"
                >
                  Replace my collection
                </button>
              )}
              {onDismissSharedPreview && (
                <button
                  type="button"
                  onClick={onDismissSharedPreview}
                  className="px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-white border border-control-border text-xs font-semibold text-ink-secondary hover:bg-surface-muted cursor-pointer transition-colors"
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
            className="shrink-0 px-4 py-2.5 bg-[#FDF3E7] border-b border-potteries-brick/40 flex items-start justify-between gap-2 text-xs text-potteries-brick"
          >
            <span>{importError}</span>
            <button
              type="button"
              onClick={() => setImportError(null)}
              aria-label="Dismiss import error"
              className="shrink-0 text-ink-secondary hover:text-ink-primary cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {pendingImport?.ok && (
          <div
            role="status"
            data-testid="collection-import-preview"
            className="shrink-0 px-4 py-3 bg-[#FDF3E7] border-b border-[#E7D09D] space-y-2 text-xs text-[#3A2B12]"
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
                className="px-3 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg bg-blue-brick text-white hover:bg-blue-brick-hover font-semibold cursor-pointer transition-colors"
              >
                Merge into pack
              </button>
              <button
                type="button"
                onClick={() => handleApplyImportedPack('replace')}
                className="px-3 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg bg-potteries-brick text-white hover:bg-potteries-brick-hover font-semibold cursor-pointer transition-colors"
              >
                Replace pack
              </button>
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded-lg bg-white border border-control-border text-ink-secondary hover:bg-surface-muted font-semibold cursor-pointer transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Toolbar: Export, Import, Copy link, Plot on Map, Print Brief, Copy all citations */}
        {activeTotalCount > 0 && (
          <div className="shrink-0 px-4 py-2.5 border-b border-border-hairline bg-white space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <ExportMenu
                label="Export pack"
                itemCount={hasIncompleteRequiredData ? 0 : activeTotalCount}
                filenamePrefix="962-leek-road-collection"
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
                    ? 'border-potteries-brick bg-[#FDF3E7] text-potteries-brick'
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
                      : 'No saved plates or comparisons in this pack have mapped corridor locations yet'
                  }
                  onClick={() => {
                    if (plottedLandmarkIds.length === 0) return;
                    onPlotPackOnMap(
                      plottedLandmarkIds,
                      activeCollection.title?.trim() || 'Saved Collection'
                    );
                    onClose();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-white text-blue-brick hover:bg-surface-muted disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold cursor-pointer transition-colors"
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
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-white text-ink-primary hover:bg-surface-muted disabled:opacity-45 disabled:cursor-not-allowed text-xs font-semibold cursor-pointer transition-colors"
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
                      className="inline-flex items-center px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl bg-potteries-brick text-white hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer transition-colors"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingAction(null)}
                      className="inline-flex items-center px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-white text-xs font-semibold text-ink-secondary hover:bg-surface-muted cursor-pointer transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPendingAction('clear')}
                    className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-white text-xs font-semibold text-potteries-brick hover:bg-surface-muted cursor-pointer transition-colors"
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
                Clipboard access was unavailable. Try copying the URL from your browser address bar.
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-border-hairline">
              {/* biome-ignore lint/a11y/useSemanticElements: segmented citation style toggle uses ARIA group */}
              <div
                role="group"
                aria-label="Collection citation style"
                className="inline-flex items-center rounded-lg bg-surface-muted p-0.5 border border-control-border"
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
                        active ? 'bg-blue-brick text-white' : 'text-ink-primary hover:bg-white/70'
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
                    ? 'bg-[#FDF3E7] text-potteries-brick border-potteries-brick'
                    : copiedCitations
                      ? 'bg-[#2B593F] text-white border-[#2B593F]'
                      : 'bg-white text-blue-brick border-control-border hover:bg-surface-muted'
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
              className="p-4 rounded-xl border border-potteries-brick/35 bg-[#FDF3E7] text-center space-y-3"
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
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] sm:min-h-[36px] rounded-xl bg-potteries-brick text-white hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer transition-colors"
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
                Click <strong>Save</strong> on any picture, Then &amp; Now comparison, or
                bibliography source to build an exportable, shareable research pack.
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
                  className="p-3 rounded-xl border border-potteries-brick/35 bg-[#FDF3E7] space-y-2"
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-potteries-brick text-white hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                </div>
              )}
              {/* Named Research Pack metadata (title + description) */}
              {!isPreviewMode ? (
                <section
                  aria-label="Research pack details"
                  className="p-3 rounded-xl border border-border-hairline bg-paper-bg/70 space-y-2"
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
                    className="w-full px-2.5 py-1.5 rounded-lg border border-control-border bg-white text-xs font-semibold text-ink-primary placeholder:font-normal placeholder:text-ink-secondary/75 focus:outline-hidden focus:border-blue-brick"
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
                    className="w-full px-2.5 py-1.5 rounded-lg border border-control-border bg-white text-xs text-ink-primary placeholder:text-ink-secondary/75 resize-none focus:outline-hidden focus:border-blue-brick"
                  />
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
                        ? 'bg-blue-brick text-white border-blue-brick'
                        : 'bg-white text-ink-secondary border-control-border hover:bg-surface-muted'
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
                            ? 'bg-potteries-brick text-white border-potteries-brick'
                            : 'bg-white text-ink-primary border-control-border hover:bg-surface-muted'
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
                    {filteredPlates.map((plate) => {
                      const itemKey = getSavedItemKey('plate', plate.file);
                      return (
                        <li
                          key={plate.file}
                          className="p-2 rounded-xl border border-border-hairline bg-paper-bg/70 hover:border-control-border transition-colors"
                        >
                          <div className="flex items-start gap-2.5">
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
                              <button
                                type="button"
                                onClick={() => removeItem('plate', plate.file)}
                                aria-label={`Remove ${plate.caption} from saved collection`}
                                className="shrink-0 inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-potteries-brick transition-colors cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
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
                    {filteredComparisons.map((pair) => {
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
                              <button
                                type="button"
                                onClick={() => removeItem('comparison', pair.id)}
                                aria-label={`Remove ${pair.title} from saved collection`}
                                className="shrink-0 inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-potteries-brick transition-colors cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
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
                    {filteredSources.map((src) => {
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
                              <button
                                type="button"
                                onClick={() => removeItem('source', src.id)}
                                aria-label={`Remove ${src.label} from saved collection`}
                                className="shrink-0 inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg text-ink-secondary hover:bg-surface-muted hover:text-potteries-brick transition-colors cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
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
