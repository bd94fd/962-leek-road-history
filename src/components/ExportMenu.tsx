import { Check, ChevronDown, Download } from 'lucide-react';
import { useCallback, useEffect, useId, useState } from 'react';
import { useActionMenu } from '../hooks/useActionMenu';
import { downloadTextFile, type ExportFormat } from '../utils/dataExport';

interface ExportMenuProps {
  label?: string;
  itemCount: number;
  filenamePrefix: string;
  buildContent: (format: ExportFormat) => string | Promise<string>;
  formats?: readonly ExportFormat[];
  align?: 'left' | 'right';
}

const DEFAULT_FORMATS: readonly ExportFormat[] = ['csv', 'json', 'bib', 'ris'];

const FORMAT_OPTIONS: readonly {
  format: ExportFormat;
  label: string;
  ext: string;
  mime: string;
  detail: string;
}[] = [
  {
    format: 'md',
    label: 'Markdown Brief (.md)',
    ext: 'md',
    mime: 'text/markdown;charset=utf-8',
    detail: 'Readable notes for Obsidian / Notion',
  },
  {
    format: 'csv',
    label: 'CSV (.csv)',
    ext: 'csv',
    mime: 'text/csv;charset=utf-8',
    detail: 'Spreadsheet for Excel / LibreOffice',
  },
  {
    format: 'json',
    label: 'JSON (.json)',
    ext: 'json',
    mime: 'application/json;charset=utf-8',
    detail: 'Structured archive data',
  },
  {
    format: 'bib',
    label: 'BibTeX (.bib)',
    ext: 'bib',
    mime: 'application/x-bibtex;charset=utf-8',
    detail: 'Citation manager: Zotero / JabRef / LaTeX',
  },
  {
    format: 'ris',
    label: 'RIS (.ris)',
    ext: 'ris',
    mime: 'application/x-research-info-systems;charset=utf-8',
    detail: 'Citation manager: EndNote / Zotero / Mendeley',
  },
  {
    format: 'csl',
    label: 'CSL-JSON (.csl.json)',
    ext: 'csl.json',
    mime: 'application/vnd.citationstyles.csl+json;charset=utf-8',
    detail: 'Citation manager: Zotero / Pandoc / CSL',
  },
];

export function ExportMenu({
  label = 'Export',
  itemCount,
  filenamePrefix,
  buildContent,
  formats = DEFAULT_FORMATS,
  align = 'right',
}: ExportMenuProps) {
  const visibleOptions = FORMAT_OPTIONS.filter((opt) => formats.includes(opt.format));
  const menuId = useId();
  const [openUpward, setOpenUpward] = useState(false);
  const [resolvedAlign, setResolvedAlign] = useState<'left' | 'right'>(align);
  const [exportedFormat, setExportedFormat] = useState<ExportFormat | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');

  const {
    open,
    closeMenu,
    toggleMenu,
    containerRef,
    menuRef,
    triggerRef,
    handleTriggerKeyDown,
    handleMenuKeyDown,
  } = useActionMenu({ disabled: itemCount <= 0 });

  const updatePopoverPlacement = useCallback(() => {
    if (typeof window === 'undefined' || !triggerRef.current) {
      setOpenUpward(false);
      setResolvedAlign(align);
      return;
    }
    const rect = triggerRef.current.getBoundingClientRect();
    const isMobile = window.innerWidth < 768;
    const bottomNavClearance = isMobile ? 84 : 16;
    const estimatedMenuHeight = 250;
    const estimatedMenuWidth = 236;
    const spaceBelow = window.innerHeight - rect.bottom - bottomNavClearance;
    const spaceAbove = rect.top - 16;
    setOpenUpward(spaceBelow < estimatedMenuHeight && spaceAbove > spaceBelow);

    if (align === 'right' && rect.right < estimatedMenuWidth) {
      setResolvedAlign('left');
    } else if (align === 'left' && window.innerWidth - rect.left < estimatedMenuWidth) {
      setResolvedAlign('right');
    } else {
      setResolvedAlign(align);
    }
  }, [align, triggerRef]);

  useEffect(() => {
    if (!open) return undefined;
    updatePopoverPlacement();
    window.addEventListener('resize', updatePopoverPlacement);
    window.addEventListener('scroll', updatePopoverPlacement, true);
    return () => {
      window.removeEventListener('resize', updatePopoverPlacement);
      window.removeEventListener('scroll', updatePopoverPlacement, true);
    };
  }, [open, updatePopoverPlacement]);

  const handleSelectFormat = async (opt: (typeof FORMAT_OPTIONS)[number]) => {
    if (itemCount <= 0) return;
    let content: string;
    try {
      content = await buildContent(opt.format);
    } catch {
      setExportedFormat(null);
      setExportError('Export could not load full archive records.');
      setStatusMessage(`Export failed for ${opt.label}`);
      closeMenu(true);
      window.setTimeout(() => {
        setExportError(null);
      }, 4000);
      return;
    }
    if (!content) return;
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = `${filenamePrefix}-${dateStamp}.${opt.ext}`;
    const ok = downloadTextFile(filename, content, opt.mime);
    if (!ok) {
      setExportedFormat(null);
      setExportError('Download could not start in this browser.');
      setStatusMessage(`Export failed for ${opt.label}`);
      closeMenu(true);
      window.setTimeout(() => {
        setExportError(null);
      }, 4000);
      return;
    }
    setExportError(null);
    setExportedFormat(opt.format);
    setStatusMessage(
      `Exported ${itemCount} ${itemCount === 1 ? 'record' : 'records'} as ${opt.label}`
    );
    closeMenu(true);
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
        onClick={toggleMenu}
        onKeyDown={handleTriggerKeyDown}
        className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-xl border border-control-border bg-paper-bg text-xs font-semibold text-ink-primary hover:bg-surface-muted disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors whitespace-nowrap"
      >
        {exportedFormat ? (
          <Check className="w-3.5 h-3.5 text-[#C8E6C9] shrink-0" aria-hidden="true" />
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

      <span role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </span>

      {exportError && (
        <p
          role="alert"
          className={`absolute ${
            resolvedAlign === 'left' ? 'left-0' : 'right-0'
          } ${openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'} z-30 w-56 rounded-lg bg-surface-muted border border-potteries-brick/40 px-2.5 py-1.5 text-xs font-medium text-potteries-brick shadow-card`}
        >
          {exportError}
        </p>
      )}

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={`${label} format options`}
          onKeyDown={handleMenuKeyDown}
          className={`${openUpward ? 'popover-reveal-up' : 'popover-reveal'} absolute ${resolvedAlign === 'left' ? 'left-0' : 'right-0'} ${
            openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          } z-30 w-56 max-w-[calc(100vw-2rem)] rounded-xl bg-card-surface border border-control-border shadow-floating p-1.5 space-y-0.5`}
        >
          <p
            role="none"
            className="px-2.5 py-1 text-xs font-mono-ref text-ink-secondary border-b border-border-hairline"
          >
            Export {itemCount} {itemCount === 1 ? 'record' : 'records'}
          </p>
          {visibleOptions.map((opt) => (
            <button
              key={opt.format}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => handleSelectFormat(opt)}
              className="w-full text-left flex flex-col px-2.5 py-2 min-h-[44px] sm:min-h-[38px] rounded-lg hover:bg-surface-muted focus-visible:bg-surface-muted cursor-pointer transition-colors"
            >
              <span className="text-xs font-semibold text-ink-primary">{opt.label}</span>
              <span className="text-xs text-ink-secondary">{opt.detail}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
