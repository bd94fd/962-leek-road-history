import {
  BookBookmark,
  Bookmark,
  Check,
  Copy,
  Image as ImageIcon,
  LinkHorizontal,
  SquareAxisVertical,
  Trash2,
  Undo2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_BY_FILE } from '../data/galleryData';
import { SOURCES, type SourceRecord } from '../data/sources';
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
  decodeCollectionParam,
  encodeCollectionParam,
  MAX_SHARED_COLLECTION_ITEMS,
  type SavedCollectionState,
  useSavedCollection,
} from '../utils/savedCollection';
import { ExportMenu } from './ExportMenu';
import { ResponsivePicture } from './ResponsivePicture';

const VALID_PLATE_FILES = new Set<string>(GALLERY_BY_FILE.keys());
const COMPARISON_BY_ID = new Map<string, ComparisonPair>(
  COMPARISON_PAIRS.map((pair) => [pair.id, pair])
);
const VALID_COMPARISON_IDS = new Set<string>(COMPARISON_BY_ID.keys());
const VALID_SOURCE_IDS = new Set<string>(Object.keys(SOURCES));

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
}: SavedCollectionDrawerProps) {
  const {
    collection: localCollection,
    removeItem,
    clearAll,
    mergeCollection,
    replaceCollection,
  } = useSavedCollection();

  const [citationStyle, setCitationStyle] = useState<CitationStyle>('bho');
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

  const decodedShared = useMemo(() => {
    if (!sharedColParam) return null;
    const result = decodeCollectionParam(sharedColParam, {
      validPlates: VALID_PLATE_FILES,
      validComparisons: VALID_COMPARISON_IDS,
      validSources: VALID_SOURCE_IDS,
    });
    return result.totalValid > 0 ? result : null;
  }, [sharedColParam]);

  const isInvalidSharedCol = Boolean(sharedColParam && !decodedShared);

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
      activeCollection.plates
        .map((file) => GALLERY_BY_FILE.get(file))
        .filter((item): item is GalleryItem => Boolean(item)),
    [activeCollection.plates]
  );

  const resolvedComparisons = useMemo(
    () =>
      activeCollection.comparisons
        .map((id) => COMPARISON_BY_ID.get(id))
        .filter((pair): pair is ComparisonPair => Boolean(pair)),
    [activeCollection.comparisons]
  );

  const resolvedSources = useMemo(
    () =>
      activeCollection.sources
        .map((id) => (SOURCES as Record<string, SourceRecord | undefined>)[id])
        .filter((src): src is SourceRecord => Boolean(src)),
    [activeCollection.sources]
  );

  const activeTotalCount =
    resolvedPlates.length + resolvedComparisons.length + resolvedSources.length;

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
      const msg = encoded.truncated
        ? `Copied link with first ${encoded.includedCount} of ${encoded.totalCount} items (50-item share cap)`
        : `Copied shareable collection link (${encoded.includedCount} ${encoded.includedCount === 1 ? 'item' : 'items'})`;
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
      },
      format
    );

  const handleMergeShared = () => {
    if (!decodedShared) return;
    mergeCollection(decodedShared.collection, {
      validPlates: VALID_PLATE_FILES,
      validComparisons: VALID_COMPARISON_IDS,
      validSources: VALID_SOURCE_IDS,
    });
    setLiveNotice(`Merged ${decodedShared.totalValid} shared items into your collection`);
    onDismissSharedPreview?.();
  };

  const handleReplaceWithShared = () => {
    if (!decodedShared) return;
    const previousSnapshot: SavedCollectionState = {
      plates: [...localCollection.plates],
      comparisons: [...localCollection.comparisons],
      sources: [...localCollection.sources],
    };
    replaceCollection(decodedShared.collection, {
      validPlates: VALID_PLATE_FILES,
      validComparisons: VALID_COMPARISON_IDS,
      validSources: VALID_SOURCE_IDS,
    });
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
            className="shrink-0 px-4 py-2.5 bg-[#FDF6E7] border-b border-[#E7D09D] flex items-center justify-between gap-2 text-xs text-[#3A2B12]"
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
            className="shrink-0 px-4 py-3 bg-[#FDF6E7] border-b border-[#E7D09D] space-y-2"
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

        {/* Toolbar: Export, Copy link, Copy all citations */}
        {activeTotalCount > 0 && (
          <div className="shrink-0 px-4 py-2.5 border-b border-border-hairline bg-white space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <ExportMenu
                label="Export pack"
                itemCount={activeTotalCount}
                filenamePrefix="962-leek-road-collection"
                buildContent={handleBuildExport}
                align="left"
              />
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
              <p className="text-[11px] font-mono-ref text-[#2B593F]">{copiedLinkNotice}</p>
            )}
            {copyLinkFailed && (
              <p role="alert" className="text-[11px] font-medium text-potteries-brick">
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
                      className={`px-2 py-1 min-h-[32px] rounded-md text-[11px] font-mono-ref font-semibold cursor-pointer transition-colors ${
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
                onClick={() => void handleCopyAllCitations()}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg border text-xs font-semibold cursor-pointer transition-colors ${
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
          {activeTotalCount === 0 ? (
            <div className="py-10 text-center space-y-2">
              <Bookmark className="w-8 h-8 text-ink-secondary/50 mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-ink-primary">No saved items yet</p>
              <p className="text-xs text-ink-secondary max-w-xs mx-auto leading-relaxed">
                Click <strong>Save</strong> on any picture, Then &amp; Now comparison, or
                bibliography source to build an exportable, shareable research pack.
              </p>
            </div>
          ) : (
            <>
              {resolvedPlates.length > 0 && (
                <section aria-label="Saved pictures" className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pictures ({resolvedPlates.length})</span>
                  </h3>
                  <ul className="space-y-2">
                    {resolvedPlates.map((plate) => (
                      <li
                        key={plate.file}
                        className="flex items-start gap-2.5 p-2 rounded-xl border border-border-hairline bg-paper-bg/70 hover:border-border-interactive transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onJumpToPlate(plate, resolvedPlates);
                            onClose();
                          }}
                          className="flex-1 min-w-0 text-left flex items-start gap-2.5 cursor-pointer group"
                        >
                          <span className="w-14 h-11 rounded-lg overflow-hidden bg-surface-muted shrink-0 block">
                            <ResponsivePicture
                              file={plate.file}
                              alt={plate.alt}
                              variant={plate.variant}
                              mode="thumbnail"
                              sizes="56px"
                              width={56}
                              height={44}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          </span>
                          <span className="min-w-0 flex-1 space-y-0.5">
                            <span className="block text-[11px] font-mono-ref font-semibold text-potteries-brick">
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
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {resolvedComparisons.length > 0 && (
                <section aria-label="Saved Then and Now comparisons" className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    <SquareAxisVertical className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Then &amp; Now Comparisons ({resolvedComparisons.length})</span>
                  </h3>
                  <ul className="space-y-2">
                    {resolvedComparisons.map((pair) => (
                      <li
                        key={pair.id}
                        className="flex items-start gap-2 p-2.5 rounded-xl border border-border-hairline bg-paper-bg/70 hover:border-border-interactive transition-colors"
                      >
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
                          <span className="block text-[11px] text-ink-secondary truncate">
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
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {resolvedSources.length > 0 && (
                <section aria-label="Saved bibliography sources" className="space-y-2">
                  <h3 className="flex items-center gap-1.5 text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                    <BookBookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Bibliography Sources ({resolvedSources.length})</span>
                  </h3>
                  <ul className="space-y-2">
                    {resolvedSources.map((src) => (
                      <li
                        key={src.id}
                        className="flex items-start gap-2 p-2.5 rounded-xl border border-border-hairline bg-paper-bg/70 hover:border-border-interactive transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            onJumpToSource(src.id);
                            onClose();
                          }}
                          className="flex-1 min-w-0 text-left space-y-0.5 cursor-pointer group"
                        >
                          <span className="block text-[11px] font-mono-ref text-blue-brick font-semibold">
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
                      </li>
                    ))}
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
