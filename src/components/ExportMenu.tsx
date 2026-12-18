import { Check, ChevronDown, Download } from 'lucide-react';
import {
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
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
  const [openUpward, setOpenUpward] = useState(false);
  const [resolvedAlign, setResolvedAlign] = useState<'left' | 'right'>(align);
  const [exportedFormat, setExportedFormat] = useState<ExportFormat | null>(null);
  const [exportError, setExportError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const pendingFocusRef = useRef<'first' | 'last'>('first');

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
  }, [align]);

  useEffect(() => {
    if (!open) return;

    updatePopoverPlacement();

    const focusMenuItem = () => {
      const items = Array.from(
        menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
      );
      if (items.length === 0) return;
      const target = pendingFocusRef.current === 'last' ? items[items.length - 1] : items[0];
      target?.focus();
    };

    let rafId: number | null = null;
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      rafId = window.requestAnimationFrame(focusMenuItem);
    } else {
      focusMenuItem();
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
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
    // Capture phase ensures Escape closes ExportMenu before parent dialogs/drawers (e.g. SavedCollectionDrawer)
    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', updatePopoverPlacement);
    window.addEventListener('scroll', updatePopoverPlacement, true);
    return () => {
      if (rafId !== null && typeof window !== 'undefined') {
        window.cancelAnimationFrame?.(rafId);
      }
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', updatePopoverPlacement);
      window.removeEventListener('scroll', updatePopoverPlacement, true);
    };
  }, [open, updatePopoverPlacement]);

  const handleTriggerKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (itemCount <= 0) return;
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        pendingFocusRef.current = 'first';
        setOpen(true);
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        pendingFocusRef.current = 'last';
        setOpen(true);
      }
    },
    [itemCount]
  );

  const handleMenuKeyDown = useCallback((event: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % items.length : 0;
      items[nextIndex]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      const prevIndex =
        currentIndex >= 0 ? (currentIndex - 1 + items.length) % items.length : items.length - 1;
      items[prevIndex]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === 'Tab') {
      setOpen(false);
    }
  }, []);

  const handleSelectFormat = (opt: (typeof FORMAT_OPTIONS)[number]) => {
    if (itemCount <= 0) return;
    const content = buildContent(opt.format);
    if (!content) return;
    const dateStamp = new Date().toISOString().slice(0, 10);
    const filename = `${filenamePrefix}-${dateStamp}.${opt.ext}`;
    const ok = downloadTextFile(filename, content, opt.mime);
    if (!ok) {
      setExportedFormat(null);
      setExportError('Download could not start in this browser.');
      setStatusMessage(`Export failed for ${opt.label}`);
      setOpen(false);
      triggerRef.current?.focus();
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
    setOpen(false);
    triggerRef.current?.focus();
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
        onClick={() => {
          pendingFocusRef.current = 'first';
          setOpen((prev) => !prev);
        }}
        onKeyDown={handleTriggerKeyDown}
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

      <span role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </span>

      {exportError && (
        <p
          role="alert"
          className={`absolute ${
            resolvedAlign === 'left' ? 'left-0' : 'right-0'
          } ${openUpward ? 'bottom-full mb-1.5' : 'top-full mt-1.5'} z-30 w-56 rounded-lg bg-[#FDF3E7] border border-potteries-brick/40 px-2.5 py-1.5 text-[11px] font-medium text-potteries-brick shadow-card`}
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
          } z-30 w-56 max-w-[calc(100vw-2rem)] rounded-xl bg-white border border-control-border shadow-floating p-1.5 space-y-0.5`}
        >
          <p
            role="none"
            className="px-2.5 py-1 text-[11px] font-mono-ref text-ink-secondary border-b border-border-hairline"
          >
            Export {itemCount} {itemCount === 1 ? 'record' : 'records'}
          </p>
          {FORMAT_OPTIONS.map((opt) => (
            <button
              key={opt.format}
              type="button"
              role="menuitem"
              tabIndex={-1}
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
