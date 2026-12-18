import { Check, ChevronDown, ChevronUp, Copy, ExternalLink, Info } from 'lucide-react';
import { type KeyboardEvent as ReactKeyboardEvent, useContext, useId, useState } from 'react';
import { OVERVIEW_SOURCES } from '../data/overviewSources';
import type { SourceId, SourceRecord, SourceTier } from '../data/sources';
import { copyTextToClipboard, formatSourceCitation } from '../utils/citationFormat';
import { useResolvedSources } from '../utils/lazySources';
import { PrintModeContext } from './PrintModeContext';

export { PrintModeContext };

const TIER_META: Record<SourceTier, { label: string; className: string }> = {
  primary: {
    label: 'Primary',
    className: 'bg-potteries-brick text-white',
  },
  official: {
    label: 'Official',
    className: 'bg-blue-brick text-white',
  },
  secondary: {
    label: 'Secondary',
    className: 'bg-surface-muted text-ink-secondary border border-border-interactive/70',
  },
};

export function CitationList({
  sourceIds,
  compact = false,
  variant = 'card',
  maxVisible,
  sources = OVERVIEW_SOURCES,
}: {
  sourceIds: SourceId[];
  compact?: boolean;
  variant?: 'card' | 'flat';
  maxVisible?: number;
  sources?: Partial<Record<SourceId, SourceRecord>>;
}) {
  const isPrinting = useContext(PrintModeContext);
  const instanceId = useId();
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [showAllSources, setShowAllSources] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const toggleNote = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyCitation = async (src: SourceRecord) => {
    const text = formatSourceCitation(src, 'bho');
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedId(src.id);
      window.setTimeout(() => {
        setCopiedId((current) => (current === src.id ? null : current));
      }, 1800);
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLSpanElement>) => {
    if (event.key === 'Escape') {
      setExpandedIds({});
    }
  };

  const resolvedSources = useResolvedSources(sourceIds, sources);

  const resolvedRecords = sourceIds
    .map((id) => resolvedSources[id])
    .filter((src): src is SourceRecord => Boolean(src));

  const effectiveMaxVisible = isPrinting ? undefined : maxVisible;
  const hasOverflow =
    effectiveMaxVisible !== undefined && resolvedRecords.length > effectiveMaxVisible;
  const displayedRecords =
    hasOverflow && !showAllSources
      ? resolvedRecords.slice(0, effectiveMaxVisible)
      : resolvedRecords;
  const hiddenCount = resolvedRecords.length - displayedRecords.length;
  const listId = `${instanceId}-list`;

  const visibleNotes = displayedRecords.filter(
    (src): src is SourceRecord & { accessNote: string } =>
      Boolean(src.accessNote && (isPrinting || expandedIds[src.id]))
  );

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: listens for Escape bubbled from interactive disclosure buttons inside
    <span
      onKeyDown={handleKeyDown}
      className={`flex flex-col gap-1.5 w-full max-w-full min-w-0 text-xs ${
        compact ? 'leading-snug' : 'leading-normal'
      } font-mono-ref text-ink-secondary`}
    >
      <span id={listId} className="flex flex-col gap-1.5 w-full max-w-full min-w-0">
        {displayedRecords.map((src) => {
          const id = src.id;
          const tier = TIER_META[src.sourceTier];
          const isExpanded = Boolean(expandedIds[id]);
          const isCopied = copiedId === id;
          const notePanelId = `${instanceId}-note-${id}`;
          const nonLinkLabel = src.archiveRef ? `${src.label} [${src.archiveRef}]` : src.label;

          return (
            <span
              key={id}
              className={
                variant === 'flat'
                  ? 'flex flex-col gap-1 w-full max-w-full min-w-0 py-0.5'
                  : 'flex flex-col gap-1.5 w-full max-w-full min-w-0 rounded-lg bg-surface-muted/75 border border-border-hairline px-2.5 py-2'
              }
            >
              {src.url ? (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={src.label}
                  className="inline-flex items-center min-h-[36px] sm:min-h-[28px] min-w-[36px] sm:min-w-[28px] w-full text-left text-blue-brick hover:text-potteries-brick hover:underline transition-colors whitespace-normal wrap-break-word"
                >
                  <span className="min-w-0 whitespace-normal wrap-break-word">
                    {src.label}
                    <ExternalLink
                      className="inline-block w-3 h-3 ml-1 align-[-0.1em] shrink-0"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              ) : (
                <span
                  title={nonLinkLabel}
                  className="inline-flex items-center min-h-[36px] sm:min-h-[28px] w-full text-ink-secondary whitespace-normal wrap-break-word"
                >
                  <span className="min-w-0 whitespace-normal wrap-break-word">{nonLinkLabel}</span>
                </span>
              )}

              <span className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] uppercase tracking-wider font-sans font-semibold shrink-0 ${tier.className}`}
                >
                  {tier.label}
                </span>

                <span className="print-hidden inline-flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => void handleCopyCitation(src)}
                    aria-label={
                      isCopied
                        ? `Copied citation for ${src.label}`
                        : `Copy citation for ${src.label}`
                    }
                    title="Copy formatted citation"
                    className={`print-hidden shrink-0 inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-[28px] min-w-[36px] sm:min-w-[28px] px-2 py-1 sm:px-1.5 sm:py-0.5 rounded border text-[11px] font-normal transition-colors cursor-pointer ${
                      isCopied
                        ? 'bg-[#2B593F] text-white border-[#2B593F]'
                        : 'bg-white text-blue-brick border-border-interactive hover:bg-surface-muted'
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

                  {src.accessNote && (
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={notePanelId}
                      aria-label={`${isExpanded ? 'Hide' : 'Show'} verification note for ${src.label}`}
                      onClick={() => toggleNote(id)}
                      className={`print-hidden shrink-0 inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-[28px] min-w-[36px] sm:min-w-[28px] px-2.5 py-1 sm:px-2 sm:py-0.5 rounded border text-[11px] font-normal transition-colors cursor-pointer ${
                        isExpanded
                          ? 'bg-blue-brick text-white border-blue-brick'
                          : 'bg-white text-blue-brick border-border-interactive hover:bg-surface-muted'
                      }`}
                    >
                      <Info className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>Note</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3 h-3 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3 h-3 shrink-0" aria-hidden="true" />
                      )}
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
            className="print-hidden self-start inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-[28px] px-2.5 py-1 sm:px-2 sm:py-0.5 rounded bg-paper-bg text-blue-brick border border-border-interactive hover:bg-surface-muted text-[11px] font-sans font-semibold whitespace-nowrap cursor-pointer transition-colors"
          >
            {showAllSources
              ? 'Show fewer sources'
              : `Show all ${resolvedRecords.length} sources (+${hiddenCount} more)`}
          </button>
        )}
      </span>

      <span className="sr-only" aria-live="polite" role="status">
        {copiedId ? 'Citation copied to clipboard' : ''}
      </span>

      {visibleNotes.length > 0 && (
        <span className="flex flex-col gap-1">
          {visibleNotes.map((src) => (
            <span
              key={src.id}
              id={`${instanceId}-note-${src.id}`}
              role="note"
              className="block px-2.5 py-1.5 rounded bg-surface-muted border-l-2 border-potteries-brick text-[12px] font-sans leading-relaxed text-ink-primary"
            >
              <strong className="font-mono-ref font-semibold text-[11px] text-blue-brick">
                {src.repository}
              </strong>
              {' — '}
              <span>{src.accessNote}</span>
            </span>
          ))}
        </span>
      )}
    </span>
  );
}
