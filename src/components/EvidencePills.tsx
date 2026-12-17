import { ChevronDown, ChevronUp, Image as ImageIcon } from 'lucide-react';
import { useState } from 'react';

export interface EvidencePillItem {
  file: string;
  caption: string;
  archiveRef?: string;
}

interface EvidencePillsProps<T extends EvidencePillItem> {
  items: readonly T[];
  onSelectImage?: (item: T, items?: T[]) => void;
  label?: string;
  maxVisible?: number;
}

function shortPlateLabel(item: EvidencePillItem): string {
  if (item.archiveRef) {
    return item.archiveRef.length > 34 ? `${item.archiveRef.slice(0, 32)}…` : item.archiveRef;
  }
  return item.caption.length > 34 ? `${item.caption.slice(0, 32)}…` : item.caption;
}

export function EvidencePills<T extends EvidencePillItem>({
  items,
  onSelectImage,
  label = 'Archival plates:',
  maxVisible,
}: EvidencePillsProps<T>) {
  const [expanded, setExpanded] = useState(false);
  if (!onSelectImage || items.length === 0) return null;
  const itemList = [...items];
  const isCollapsible =
    typeof maxVisible === 'number' && maxVisible > 0 && itemList.length > maxVisible;
  const visibleItems = isCollapsible && !expanded ? itemList.slice(0, maxVisible) : itemList;
  const hiddenCount = itemList.length - visibleItems.length;

  return (
    <div className="print-hidden flex flex-wrap items-center gap-1.5 pt-1">
      <span className="text-xs font-mono-ref text-[#57524C]">{label}</span>
      {visibleItems.map((item) => (
        <button
          key={item.file}
          type="button"
          onClick={() => onSelectImage(item, itemList)}
          title={`Inspect plate: ${item.caption}`}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-medium bg-[#F7F4EE] text-[#2B3A4A] border border-control-border hover:bg-[#9E3B2E] hover:text-white hover:border-[#9E3B2E] transition-colors cursor-pointer"
        >
          <ImageIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{shortPlateLabel(item)}</span>
        </button>
      ))}
      {isCollapsible && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-full text-xs font-semibold bg-[#EFEAE0] text-[#1E1C1A] border border-control-border hover:bg-[#DFD8CC] transition-colors cursor-pointer"
        >
          {expanded ? (
            <>
              <span>Show fewer plates</span>
              <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </>
          ) : (
            <>
              <span>
                Show all {itemList.length} plates (+{hiddenCount})
              </span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </>
          )}
        </button>
      )}
    </div>
  );
}
