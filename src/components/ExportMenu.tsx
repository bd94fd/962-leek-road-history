import { Check, ChevronDown, Download } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { downloadTextFile, type ExportFormat } from '../utils/dataExport';

export interface ExportMenuProps {
  label?: string;
  itemCount: number;
  filenamePrefix: string;
  buildContent: (format: ExportFormat) => string;
  buttonClassName?: string;
  align?: 'left' | 'right';
}

const FORMAT_OPTIONS: readonly {
  format: ExportFormat;
  label: string;
  ext: string;
  mime: string;
  detail: string;
}[] = [
  {
    format: 'bib',
    label: 'BibTeX (.bib)',
    ext: 'bib',
    mime: 'application/x-bibtex;charset=utf-8',
    detail: 'Zotero / JabRef / LaTeX',
  },
  {
    format: 'ris',
    label: 'RIS (.ris)',
    ext: 'ris',
    mime: 'application/x-research-info-systems;charset=utf-8',
    detail: 'EndNote / Zotero / Mendeley',
  },
  {
    format: 'csv',
    label: 'CSV (.csv)',
    ext: 'csv',
    mime: 'text/csv;charset=utf-8',
    detail: 'Excel / LibreOffice spreadsheet',
  },
  {
    format: 'json',
    label: 'JSON (.json)',
    ext: 'json',
    mime: 'application/json;charset=utf-8',
    detail: 'Structured archive metadata',
  },
];

export function ExportMenu({
  label = 'Export',
  itemCount,
  filenamePrefix,
  buildContent,
  buttonClassName,
  align = 'right',
}: ExportMenuProps) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const [exportedFormat, setExportedFormat] = useState<ExportFormat | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target && !containerRef.current?.contains(target)) {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [open]);

  const handleSelectFormat = (opt: (typeof FORMAT_OPTIONS)[number]) => {
    if (itemCount <= 0) return;
    const content = buildContent(opt.format);
    if (!content) return;
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = `${filenamePrefix}-${dateStamp}.${opt.ext}`;
    downloadTextFile(filename, content, opt.mime);
    setExportedFormat(opt.format);
    setOpen(false);
    window.setTimeout(() => {
      setExportedFormat((current) => (current === opt.format ? null : current));
    }, 1800);
  };

  return (
    <div ref={containerRef} className="print-hidden relative inline-block">
      <button
        ref={triggerRef}
        type="button"
        disabled={itemCount <= 0}
        aria-expanded={open}
        aria-controls={menuId}
        aria-haspopup="menu"
        onClick={() => setOpen((prev) => !prev)}
        className={
          buttonClassName ??
          'inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-paper-bg text-xs font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors whitespace-nowrap'
        }
      >
        {exportedFormat ? (
          <Check className="w-3.5 h-3.5 text-[#2B593F] shrink-0" aria-hidden="true" />
        ) : (
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{exportedFormat ? `Exported .${exportedFormat}` : label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform duration-150 motion-reduce:transition-none ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={`${label} format options`}
          className={`absolute ${
            align === 'left' ? 'left-0' : 'right-0'
          } top-full mt-1.5 z-30 w-56 rounded-xl bg-white border border-control-border shadow-floating p-1.5 space-y-0.5`}
        >
          <p className="px-2.5 py-1 text-[11px] font-mono-ref text-ink-secondary border-b border-surface-muted">
            Export {itemCount} {itemCount === 1 ? 'record' : 'records'}
          </p>
          {FORMAT_OPTIONS.map((opt) => (
            <button
              key={opt.format}
              type="button"
              role="menuitem"
              onClick={() => handleSelectFormat(opt)}
              className="w-full text-left flex flex-col px-2.5 py-2 min-h-[44px] sm:min-h-[38px] rounded-lg hover:bg-surface-muted focus-visible:bg-surface-muted cursor-pointer transition-colors"
            >
              <span className="text-xs font-semibold text-ink-primary">{opt.label}</span>
              <span className="text-[11px] text-ink-secondary">{opt.detail}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
