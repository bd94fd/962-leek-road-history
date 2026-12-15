import { ExternalLink } from 'lucide-react';
import { SOURCES, type SourceId, type SourceRecord } from '../data/sources';

export function CitationList({
  sourceIds,
  compact = false,
}: {
  sourceIds: SourceId[];
  compact?: boolean;
}) {
  return (
    <span
      className={`inline-flex flex-wrap items-center gap-1.5 text-xs ${
        compact ? 'leading-snug' : 'leading-normal'
      } font-mono-ref text-[#57524C]`}
    >
      {sourceIds.map((id) => {
        const src: SourceRecord = SOURCES[id];
        const displayLabel = src.label;
        if (src.url) {
          return (
            <a
              key={id}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              title={src.accessNote ? `${src.repository} — ${src.accessNote}` : src.repository}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A] border border-[#8C8377]/70 hover:bg-[#9E3B2E] hover:text-white hover:border-[#9E3B2E] transition-colors"
            >
              <span>{displayLabel}</span>
              <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          );
        }
        return (
          <span
            key={id}
            title={src.accessNote ? `${src.repository} — ${src.accessNote}` : src.repository}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EFEAE0]/80 text-[#57524C] border border-[#DFD8CC]"
          >
            {src.archiveRef ? `${src.label} [${src.archiveRef}]` : src.label}
          </span>
        );
      })}
    </span>
  );
}
