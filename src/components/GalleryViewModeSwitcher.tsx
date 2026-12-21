import { Map as MapIcon, SquareAxisVertical } from 'lucide-react';
import { ARCHIVE_MEDIA_LABELS } from '../constants/navigationLabels';
import { COMPARISON_PAIRS_COUNT } from '../data/comparisonPairsIndex';
import { GALLERY_COUNT } from '../data/landingData';

interface GalleryViewModeSwitcherProps {
  isCompareMode: boolean;
  isMapView: boolean;
  onSelectGrid: () => void;
  onSelectMap: () => void;
  onSelectCompare: () => void;
}

export function GalleryViewModeSwitcher({
  isCompareMode,
  isMapView,
  onSelectGrid,
  onSelectMap,
  onSelectCompare,
}: GalleryViewModeSwitcherProps) {
  return (
    /* biome-ignore lint/a11y/useSemanticElements: segmented mode switcher uses ARIA group */
    <div
      className={`print-hidden flex sm:inline-flex w-full sm:w-auto max-w-full items-center gap-0.5 rounded-xl bg-surface-muted border border-border-hairline sm:shrink-0 ${
        isCompareMode ? 'p-0.5' : 'sm:gap-1 p-1'
      }`}
      role="group"
      aria-label="Pictures view mode"
    >
      <button
        type="button"
        aria-pressed={!isCompareMode && !isMapView}
        onClick={onSelectGrid}
        className={`flex-1 sm:flex-initial inline-flex items-center justify-center rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
          isCompareMode
            ? 'px-1.5 sm:px-2 py-1 min-h-[44px] sm:min-h-[34px]'
            : 'px-1.5 sm:px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px]'
        } ${
          !isCompareMode && !isMapView
            ? 'bg-ink-primary text-scrim-espresso'
            : 'text-ink-primary hover:bg-card-surface/70'
        }`}
      >
        All {ARCHIVE_MEDIA_LABELS.pluralTitle} ({GALLERY_COUNT})
      </button>
      <button
        type="button"
        aria-pressed={isMapView}
        onClick={onSelectMap}
        className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
          isCompareMode
            ? 'px-1.5 sm:px-2 py-1 min-h-[44px] sm:min-h-[34px]'
            : 'sm:gap-1.5 px-1.5 sm:px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px]'
        } ${isMapView ? 'bg-[#1F4E5F] text-white' : 'text-ink-primary hover:bg-card-surface/70'}`}
      >
        <MapIcon
          className={
            isCompareMode
              ? 'hidden 2xl:inline-block w-3.5 h-3.5 shrink-0'
              : 'hidden sm:inline-block w-3.5 h-3.5 shrink-0'
          }
          aria-hidden="true"
        />
        <span>Map View</span>
      </button>
      <button
        type="button"
        aria-pressed={isCompareMode}
        onClick={onSelectCompare}
        className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1 rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors whitespace-nowrap ${
          isCompareMode
            ? 'px-1.5 sm:px-2 py-1 min-h-[44px] sm:min-h-[34px]'
            : 'sm:gap-1.5 px-1.5 sm:px-2.5 py-1.5 min-h-[44px] sm:min-h-[36px]'
        } ${isCompareMode ? 'bg-potteries-brick text-scrim-espresso' : 'text-ink-primary hover:bg-card-surface/70'}`}
      >
        <SquareAxisVertical
          className={
            isCompareMode
              ? 'hidden 2xl:inline-block w-3.5 h-3.5 shrink-0'
              : 'hidden sm:inline-block w-3.5 h-3.5 shrink-0'
          }
          aria-hidden="true"
        />
        <span>Then &amp; Now ({COMPARISON_PAIRS_COUNT})</span>
      </button>
    </div>
  );
}
