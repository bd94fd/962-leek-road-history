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
      className={`inline-flex flex-wrap items-center gap-1.5 ${
        compact ? 'text-[10px]' : 'text-[11px]'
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
              rel="noreferrer"
              title={src.accessNote ? `${src.repository} — ${src.accessNote}` : src.repository}
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#EFEAE0] text-[#2B3A4A] hover:bg-[#9E3B2E] hover:text-white transition-colors"
            >
              <span>{displayLabel}</span>
              <ExternalLink className="w-2.5 h-2.5 shrink-0" />
            </a>
          );
        }
        return (
          <span
            key={id}
            title={src.accessNote ? `${src.repository} — ${src.accessNote}` : src.repository}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#EFEAE0]/80 text-[#57524C] border border-[#DFD8CC]"
          >
            {src.archiveRef ? `${src.label} [${src.archiveRef}]` : src.label}
          </span>
        );
      })}
    </span>
  );
}
