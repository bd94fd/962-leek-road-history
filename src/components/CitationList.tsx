import { Archive, BookOpen, Check, ChevronDown, Copy, ExternalLink, Info } from 'lucide-react';
import {
  memo,
  type KeyboardEvent as ReactKeyboardEvent,
  useContext,
  useEffect,
  useId,
  useState,
} from 'react';
import { OVERVIEW_SOURCES } from '../data/overviewSources';
import type { SourceId, SourceRecord, SourceTier } from '../data/sources';
import { useKeyedCopyFeedback } from '../hooks/useCopyFeedback';
import { formatSourceCitationAsync, useCitationStyle } from '../utils/citationFormat';
import { useResolvedSources } from '../utils/lazySources';
import { DISCLOSURE_REVEAL_CLASS } from '../utils/overlayPrimitives';
import { PrintModeContext } from './PrintModeContext';
import { SourceNavigationContext } from './SourceNavigationContext';

type SourceArchivesModule = typeof import('../data/sourceArchives');
type SourceTierIndexModule = typeof import('../data/sourceTierIndex');

let cachedSourceArchivesMod: SourceArchivesModule | null = null;
let sourceArchivesLoadPromise: Promise<SourceArchivesModule> | null = null;
let cachedSourceTierIndexMod: SourceTierIndexModule | null = null;
let sourceTierIndexLoadPromise: Promise<SourceTierIndexModule> | null = null;

function loadSourceArchivesModule(): Promise<SourceArchivesModule> {
  if (cachedSourceArchivesMod) return Promise.resolve(cachedSourceArchivesMod);
  if (!sourceArchivesLoadPromise) {
    sourceArchivesLoadPromise = import('../data/sourceArchives').then((mod) => {
      cachedSourceArchivesMod = mod;
      return mod;
    });
  }
  return sourceArchivesLoadPromise;
}

function loadSourceTierIndexModule(): Promise<SourceTierIndexModule> {
  if (cachedSourceTierIndexMod) return Promise.resolve(cachedSourceTierIndexMod);
  if (!sourceTierIndexLoadPromise) {
    sourceTierIndexLoadPromise = import('../data/sourceTierIndex').then((mod) => {
      cachedSourceTierIndexMod = mod;
      return mod;
    });
  }
  return sourceTierIndexLoadPromise;
}

const TIER_META: Record<SourceTier, { label: string; className: string }> = {
  primary: {
    label: 'Primary',
    className: 'bg-potteries-brick text-scrim-espresso',
  },
  official: {
    label: 'Official',
    className: 'bg-blue-brick text-scrim-espresso',
  },
  secondary: {
    label: 'Secondary',
    className: 'bg-surface-muted text-ink-secondary border border-control-border/70',
  },
};

function summarizeTiersFromList(tiers: readonly SourceTier[]): string {
  const counts: Record<SourceTier, number> = { primary: 0, official: 0, secondary: 0 };
  for (const tier of tiers) {
    counts[tier] += 1;
  }
  const parts: string[] = [];
  if (counts.primary > 0) parts.push(`${counts.primary} Primary`);
  if (counts.official > 0) parts.push(`${counts.official} Official`);
  if (counts.secondary > 0) parts.push(`${counts.secondary} Secondary`);
  return parts.join(', ');
}

function splitTrailingWord(label: string): { prefix: string; trailing: string } {
  const trimmed = label.trimEnd();
  const lastSpaceIdx = trimmed.lastIndexOf(' ');
  if (lastSpaceIdx === -1) {
    return { prefix: '', trailing: trimmed };
  }
  return {
    prefix: trimmed.slice(0, lastSpaceIdx + 1),
    trailing: trimmed.slice(lastSpaceIdx + 1),
  };
}

export const CitationList = memo(function CitationList({
  sourceIds,
  compact = false,
  variant = 'card',
  maxVisible,
  collapsible = false,
  sources = OVERVIEW_SOURCES,
}: {
  sourceIds: SourceId[];
  compact?: boolean;
  variant?: 'card' | 'flat';
  maxVisible?: number;
  collapsible?: boolean;
  sources?: Partial<Record<SourceId, SourceRecord>>;
}) {
  const isPrinting = useContext(PrintModeContext);
  const onInspectSource = useContext(SourceNavigationContext);
  const instanceId = useId();
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [showAllSources, setShowAllSources] = useState(false);
  const [isListExpanded, setIsListExpanded] = useState(!collapsible);
  const {
    isCopied: isCitationCopied,
    hasCopied: hasCopiedCitation,
    copy: copyCitation,
  } = useKeyedCopyFeedback({ successDurationMs: 1800 });
  const [citationStyle] = useCitationStyle();

  const toggleNote = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyCitation = async (src: SourceRecord) => {
    const text = await formatSourceCitationAsync(src, citationStyle);
    await copyCitation(src.id, text);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Escape') {
      const hasOpenNotes = Object.values(expandedIds).some(Boolean);
      if (hasOpenNotes) {
        setExpandedIds({});
      } else if (collapsible && isListExpanded) {
        setIsListExpanded(false);
      }
    }
  };

  const isExpandedList = !collapsible || isPrinting || isListExpanded;
  const resolvedSources = useResolvedSources(sourceIds, sources, isExpandedList);
  const [sourceArchivesMod, setSourceArchivesMod] = useState<SourceArchivesModule | null>(
    () => cachedSourceArchivesMod
  );
  const [sourceTierIndexMod, setSourceTierIndexMod] = useState<SourceTierIndexModule | null>(
    () => cachedSourceTierIndexMod
  );

  const needsCollapsedTierIndex =
    !isExpandedList && sourceIds.some((id) => resolvedSources[id]?.sourceTier === undefined);

  useEffect(() => {
    if (!isExpandedList || sourceArchivesMod) return;
    let cancelled = false;
    void loadSourceArchivesModule().then((mod) => {
      if (!cancelled) setSourceArchivesMod(mod);
    });
    return () => {
      cancelled = true;
    };
  }, [isExpandedList, sourceArchivesMod]);

  useEffect(() => {
    if (!needsCollapsedTierIndex || sourceTierIndexMod) return;
    let cancelled = false;
    void loadSourceTierIndexModule().then((mod) => {
      if (!cancelled) setSourceTierIndexMod(mod);
    });
    return () => {
      cancelled = true;
    };
  }, [needsCollapsedTierIndex, sourceTierIndexMod]);

  const resolvedRecords = sourceIds
    .map((id) => resolvedSources[id])
    .filter((src): src is SourceRecord => Boolean(src));

  const collapsedTiers: SourceTier[] = [];
  let knownSourceCount = 0;
  for (const id of sourceIds) {
    const tier = resolvedSources[id]?.sourceTier ?? sourceTierIndexMod?.getSourceTierById(id);
    if (tier) {
      collapsedTiers.push(tier);
      knownSourceCount += 1;
    }
  }
  const summaryCount = isExpandedList
    ? resolvedRecords.length
    : knownSourceCount > 0
      ? knownSourceCount
      : sourceIds.length;
  const effectiveMaxVisible = isPrinting ? undefined : maxVisible;
  const hasOverflow =
    effectiveMaxVisible !== undefined && resolvedRecords.length > effectiveMaxVisible;
  const displayedRecords =
    hasOverflow && !showAllSources
      ? resolvedRecords.slice(0, effectiveMaxVisible)
      : resolvedRecords;
  const hiddenCount = resolvedRecords.length - displayedRecords.length;
  const listId = `${instanceId}-list`;
  const tierSummary = summarizeTiersFromList(
    isExpandedList ? resolvedRecords.map((rec) => rec.sourceTier) : collapsedTiers
  );

  const hasInlineDetails = (src: SourceRecord) =>
    Boolean(src.accessNote || (!onInspectSource && (src.archiveRef || src.repository)));

  const visibleNotes = isExpandedList
    ? displayedRecords.filter((src) =>
        Boolean((isPrinting && src.accessNote) || (expandedIds[src.id] && hasInlineDetails(src)))
      )
    : [];

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: listens for Escape bubbled from interactive disclosure buttons inside
    <span
      onKeyDown={handleKeyDown}
      className={`@container flex flex-col gap-1.5 w-full max-w-full min-w-0 text-xs ${
        compact ? 'leading-snug' : 'leading-normal'
      } font-mono-ref text-ink-secondary`}
    >
      {collapsible && !isPrinting && summaryCount > 0 && (
        <button
          type="button"
          data-testid="citation-disclosure-toggle"
          aria-expanded={isExpandedList}
          aria-controls={listId}
          onClick={() => setIsListExpanded((prev) => !prev)}
          className="print-hidden self-start inline-flex items-center gap-1.5 min-h-[36px] sm:min-h-[28px] px-2.5 py-1 sm:px-2 sm:py-0.5 rounded-lg bg-surface-muted/85 text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-sans font-semibold transition-colors cursor-pointer max-w-full text-left"
        >
          <span className="min-w-0 whitespace-normal break-words leading-snug">
            {summaryCount === 1 ? '1 source' : `${summaryCount} sources`}
            {tierSummary ? ` · ${tierSummary}` : ''}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
              isExpandedList ? 'rotate-180' : ''
            }`}
            aria-hidden="true"
          />
        </button>
      )}

      {isExpandedList && (
        <span
          id={listId}
          className={`${DISCLOSURE_REVEAL_CLASS} flex flex-col gap-1.5 w-full max-w-full min-w-0`}
        >
          {displayedRecords.map((src) => {
            const id = src.id;
            const tier = TIER_META[src.sourceTier];
            const isExpanded = Boolean(expandedIds[id]);
            const isCopied = isCitationCopied(id);
            const notePanelId = `${instanceId}-note-${id}`;
            const archive = sourceArchivesMod
              ? sourceArchivesMod.getSourceArchiveById(id)
              : ({ status: 'pending' } as const);
            const archivedUrl =
              sourceArchivesMod && archive.status === 'captured' && src.url
                ? sourceArchivesMod.buildWaybackUrl(archive.timestamp, src.url)
                : undefined;
            const nonLinkLabel = src.archiveRef ? `${src.label} [${src.archiveRef}]` : src.label;
            const { prefix: labelPrefix, trailing: labelTrailing } = splitTrailingWord(src.label);

            return (
              <span
                key={id}
                className={
                  variant === 'flat'
                    ? 'flex flex-col @[520px]:flex-row @[520px]:items-center @[520px]:justify-between gap-1.5 @[520px]:gap-2 w-full max-w-full min-w-0 py-0.5'
                    : 'flex flex-col @[520px]:flex-row @[520px]:items-center @[520px]:justify-between gap-1.5 @[520px]:gap-2 w-full max-w-full min-w-0 rounded-lg bg-surface-muted/75 border border-border-hairline px-2.5 py-1.5'
                }
              >
                {src.url ? (
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={src.label}
                    className="inline-flex items-center min-h-[36px] sm:min-h-[28px] min-w-[36px] sm:min-w-[28px] flex-1 text-left text-blue-brick hover:text-potteries-brick hover:underline transition-colors whitespace-normal wrap-break-word"
                  >
                    <span className="min-w-0 whitespace-normal wrap-break-word">
                      {labelPrefix}
                      {labelTrailing.length <= 24 ? (
                        <span className="whitespace-nowrap">
                          {labelTrailing}
                          <ExternalLink
                            className="inline-block w-3 h-3 ml-1 align-[-0.1em] shrink-0"
                            aria-hidden="true"
                          />
                        </span>
                      ) : (
                        <>
                          {labelTrailing}
                          {'\u00A0'}
                          <ExternalLink
                            className="inline-block w-3 h-3 align-[-0.1em] shrink-0"
                            aria-hidden="true"
                          />
                        </>
                      )}
                    </span>
                    <span className="sr-only"> (opens in new tab)</span>
                  </a>
                ) : (
                  <span
                    title={nonLinkLabel}
                    className="inline-flex items-center min-h-[36px] sm:min-h-[28px] flex-1 text-ink-secondary whitespace-normal wrap-break-word"
                  >
                    <span className="min-w-0 whitespace-normal wrap-break-word">
                      {nonLinkLabel}
                    </span>
                  </span>
                )}

                <span className="flex flex-wrap items-center justify-between @[520px]:justify-end gap-1.5 min-w-0 max-w-full">
                  <span
                    className={`px-1.5 py-0.5 rounded text-xs uppercase tracking-wider font-sans font-semibold shrink-0 ${tier.className}`}
                  >
                    {tier.label}
                  </span>

                  <span className="print-hidden inline-flex items-center gap-1 shrink-0">
                    {archivedUrl && (
                      <a
                        href={archivedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Archived copy of ${src.label}${archive.status === 'captured' ? ` captured ${archive.capturedAt}` : ''} (opens in new tab)`}
                        title={`Archived copy${archive.status === 'captured' ? ` · ${archive.capturedAt}` : ''}`}
                        className="shrink-0 inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-[28px] min-w-[36px] sm:min-w-[28px] px-2 py-1 sm:px-1.5 sm:py-0.5 rounded border text-xs font-normal bg-card-surface text-blue-brick border-control-border hover:bg-surface-muted transition-colors whitespace-normal"
                      >
                        <Archive className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span className="hidden @[340px]:inline">Archived</span>
                      </a>
                    )}

                    {onInspectSource && (
                      <button
                        type="button"
                        onClick={() => onInspectSource(src.id)}
                        aria-label={`Inspect ${src.label} in Sources`}
                        title="Inspect in Sources"
                        className="shrink-0 inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-[28px] min-w-[36px] sm:min-w-[28px] px-2 py-1 sm:px-1.5 sm:py-0.5 rounded border text-xs font-normal bg-card-surface text-blue-brick border-control-border hover:bg-surface-muted transition-colors cursor-pointer"
                      >
                        <BookOpen className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span className="hidden @[340px]:inline">Sources</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void handleCopyCitation(src)}
                      aria-label={
                        isCopied
                          ? `Copied citation for ${src.label}`
                          : `Copy citation for ${src.label}`
                      }
                      title="Copy formatted citation"
                      className={`print-hidden shrink-0 inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-[28px] min-w-[36px] sm:min-w-[28px] px-2 py-1 sm:px-1.5 sm:py-0.5 rounded border text-xs font-normal transition-colors cursor-pointer ${
                        isCopied
                          ? 'bg-[#2B593F] text-white border-[#2B593F]'
                          : 'bg-card-surface text-blue-brick border-control-border hover:bg-surface-muted'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <Copy className="w-3 h-3 shrink-0" aria-hidden="true" />
                      )}
                    </button>

                    {hasInlineDetails(src) && (
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={notePanelId}
                        aria-label={`${isExpanded ? 'Hide' : 'Show'} verification note for ${src.label}`}
                        onClick={() => toggleNote(id)}
                        className={`print-hidden shrink-0 inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-[28px] min-w-[36px] sm:min-w-[28px] px-2.5 py-1 sm:px-2 sm:py-0.5 rounded border text-xs font-normal transition-colors cursor-pointer ${
                          isExpanded
                            ? 'bg-blue-brick text-scrim-espresso border-blue-brick'
                            : 'bg-card-surface text-blue-brick border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        <Info className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>Note</span>
                        <ChevronDown
                          className={`w-3 h-3 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
                            isExpanded ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                  </span>
                </span>
              </span>
            );
          })}

          {hasOverflow && (
            <button
              type="button"
              aria-expanded={showAllSources}
              aria-controls={listId}
              onClick={() => setShowAllSources((prev) => !prev)}
              className="print-hidden self-start inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-[28px] px-2.5 py-1 sm:px-2 sm:py-0.5 rounded bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-sans font-semibold whitespace-nowrap cursor-pointer transition-colors"
            >
              {showAllSources
                ? 'Show fewer sources'
                : `Show all ${resolvedRecords.length} sources (+${hiddenCount} more)`}
            </button>
          )}
        </span>
      )}

      <span className="sr-only" aria-live="polite" role="status">
        {hasCopiedCitation ? 'Citation copied to clipboard' : ''}
      </span>

      {visibleNotes.length > 0 && (
        <span className="flex flex-col gap-1">
          {visibleNotes.map((src) => (
            <span
              key={src.id}
              id={`${instanceId}-note-${src.id}`}
              role="note"
              className="block px-2.5 py-1.5 rounded bg-surface-muted border-l-2 border-potteries-brick text-xs font-sans leading-relaxed text-ink-primary"
            >
              <strong className="font-mono-ref font-semibold text-xs text-blue-brick">
                {src.repository}
              </strong>
              {src.archiveRef && (
                <span className="font-mono-ref text-xs text-ink-secondary">
                  {' · '}
                  {src.archiveRef}
                </span>
              )}
              {src.accessNote && (
                <>
                  {' — '}
                  <span>{src.accessNote}</span>
                </>
              )}
            </span>
          ))}
        </span>
      )}
    </span>
  );
});
