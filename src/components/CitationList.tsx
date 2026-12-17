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
    className: 'bg-[#9E3B2E] text-white',
  },
  official: {
    label: 'Official',
    className: 'bg-[#2B3A4A] text-white',
  },
  secondary: {
    label: 'Secondary',
    className: 'bg-[#EFEAE0] text-[#57524C] border border-[#8C8377]/70',
  },
};

export function CitationList({
  sourceIds,
  compact = false,
  maxVisible,
  sources = OVERVIEW_SOURCES,
}: {
  sourceIds: SourceId[];
  compact?: boolean;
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
      } font-mono-ref text-[#57524C]`}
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
              className="flex flex-col gap-1.5 w-full max-w-full min-w-0 rounded-lg bg-[#EFEAE0]/75 border border-[#DFD8CC] px-2.5 py-2"
            >
              {src.url ? (
                <a
                  href={src.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={src.label}
                  className="inline-flex items-center min-h-[36px] sm:min-h-[28px] min-w-[36px] sm:min-w-[28px] w-full text-left text-[#2B3A4A] hover:text-[#9E3B2E] hover:underline transition-colors whitespace-normal break-words"
                >
                  <span className="min-w-0 whitespace-normal break-words">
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
                  className="inline-flex items-center min-h-[36px] sm:min-h-[28px] w-full text-[#57524C] whitespace-normal break-words"
                >
                  <span className="min-w-0 whitespace-normal break-words">{nonLinkLabel}</span>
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
                        : 'bg-white text-[#2B3A4A] border-[#8C8377] hover:bg-[#EFEAE0]'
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
                          ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                          : 'bg-white text-[#2B3A4A] border-[#8C8377] hover:bg-[#EFEAE0]'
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
            className="print-hidden self-start inline-flex items-center justify-center gap-1 min-h-[36px] sm:min-h-[28px] px-2.5 py-1 sm:px-2 sm:py-0.5 rounded bg-[#FAF8F4] text-[#2B3A4A] border border-[#8C8377] hover:bg-[#EFEAE0] text-[11px] font-sans font-semibold whitespace-nowrap cursor-pointer transition-colors"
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
              className="block px-2.5 py-1.5 rounded bg-[#EFEAE0] border-l-2 border-[#9E3B2E] text-[12px] font-sans leading-relaxed text-[#1E1C1A]"
            >
              <strong className="font-mono-ref font-semibold text-[11px] text-[#2B3A4A]">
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
