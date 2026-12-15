import { Image as ImageIcon } from 'lucide-react';
import { resolveEvidenceItems } from '../data/evidenceLinks';
import type { GalleryItem } from '../data/types';

interface EvidencePillsProps {
  files: readonly string[];
  onSelectImage?: (item: GalleryItem, items?: GalleryItem[]) => void;
  label?: string;
}

function shortPlateLabel(item: GalleryItem): string {
  if (item.archiveRef) {
    return item.archiveRef.length > 34 ? `${item.archiveRef.slice(0, 32)}…` : item.archiveRef;
  }
  return item.caption.length > 34 ? `${item.caption.slice(0, 32)}…` : item.caption;
}

export function EvidencePills({ files, onSelectImage, label = 'Archival plates:' }: EvidencePillsProps) {
  if (!onSelectImage || files.length === 0) return null;
  const items = resolveEvidenceItems(files);
  if (items.length === 0) return null;

  return (
    <div className="print-hidden flex flex-wrap items-center gap-1.5 pt-1">
      <span className="text-xs font-mono-ref text-[#57524C]">{label}</span>
      {items.map((item) => (
        <button
          key={item.file}
          type="button"
          onClick={() => onSelectImage(item, items)}
          title={`Inspect plate: ${item.caption}`}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#F7F4EE] text-[#2B3A4A] border border-[#8C8377] hover:bg-[#9E3B2E] hover:text-white hover:border-[#9E3B2E] transition-colors cursor-pointer"
        >
          <ImageIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{shortPlateLabel(item)}</span>
        </button>
      ))}
    </div>
  );
}
