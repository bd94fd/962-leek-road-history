import { memo, useEffect } from 'react';
import { ExternalLink, X } from 'lucide-react';
import type { GalleryItem } from '../data/types';
import { ResponsivePicture } from './ResponsivePicture';

interface LightboxModalProps {
  item: GalleryItem | null;
  items?: GalleryItem[];
  onClose: () => void;
}

export const LightboxModal = memo(function LightboxModal({
  item,
  items,
  onClose,
}: LightboxModalProps) {
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  useEffect(() => {
    if (!item || !items || items.length < 2) return;

    const currentIndex = items.findIndex((entry) => entry.file === item.file);
    if (currentIndex === -1) return;

    const neighbors: GalleryItem[] = [];
    if (currentIndex > 0) neighbors.push(items[currentIndex - 1]);
    if (currentIndex < items.length - 1) neighbors.push(items[currentIndex + 1]);

    for (const neighbor of neighbors) {
      const preloader = new Image();
      preloader.src = neighbor.variant?.full ?? `/images/${neighbor.file}`;
    }
  }, [item, items]);

  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="max-w-5xl w-full bg-[#1E1C1A] rounded-xl overflow-hidden border border-white/15"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 text-white">
          <span className="text-xs font-mono-ref uppercase text-[#DFD8CC]">{item.category}</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-white/10 cursor-pointer"
            aria-label="Close lightbox"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="max-h-[70vh] overflow-auto flex items-center justify-center bg-black p-2">
          <ResponsivePicture
            file={item.file}
            alt={item.caption}
            variant={item.variant}
            mode="full"
            decoding="async"
            className="max-h-[67vh] w-auto object-contain"
          />
        </div>
        <div className="px-4 py-3 text-sm text-[#F7F4EE] border-t border-white/10 space-y-2">
          <p>{item.caption}</p>
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 text-xs font-mono-ref text-[#DFD8CC]/90">
            <div>
              <dt className="inline text-[#DFD8CC]/60">Source: </dt>
              <dd className="inline">{item.source}</dd>
            </div>
            {item.archiveRef && (
              <div>
                <dt className="inline text-[#DFD8CC]/60">Ref: </dt>
                <dd className="inline">{item.archiveRef}</dd>
              </div>
            )}
            <div>
              <dt className="inline text-[#DFD8CC]/60">Date: </dt>
              <dd className="inline">{item.date}</dd>
            </div>
            {item.creator && (
              <div>
                <dt className="inline text-[#DFD8CC]/60">Creator: </dt>
                <dd className="inline">{item.creator}</dd>
              </div>
            )}
            <div>
              <dt className="inline text-[#DFD8CC]/60">Licence: </dt>
              <dd className="inline">
                {item.licenseUrl ? (
                  <a
                    href={item.licenseUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline hover:text-white inline-flex items-center gap-1"
                  >
                    {item.license}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ) : (
                  item.license
                )}
              </dd>
            </div>
            <div>
              <dt className="inline text-[#DFD8CC]/60">File: </dt>
              <dd className="inline">{item.file}</dd>
            </div>
          </dl>
          {item.sourceUrl && (
            <div className="pt-1">
              <a
                href={item.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono-ref text-[#EFEAE0] underline hover:text-white"
              >
                View original record
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});
