import type { CSSProperties } from 'react';
import type { LandmarkIndexEntry } from '../data/landmarkIndex';
import type { SpatialLandmarkPin, SpatialPinLabelPlacement } from '../data/timelineSpatialLayers';
import type { GalleryItem } from '../data/types';
import type { MapUrlParams } from '../utils/hashState';
import { getVariantAspectRatio, shouldUseArchivalMatte } from '../utils/mediaFraming';
import { ResponsivePicture } from './ResponsivePicture';

function getPinLabelPositionClasses(placement: SpatialPinLabelPlacement = 'top'): string {
  switch (placement) {
    case 'bottom':
      return 'top-full left-1/2 -translate-x-1/2 mt-1.5';
    case 'left':
      return 'right-full top-1/2 -translate-y-1/2 mr-1.5';
    case 'right':
      return 'left-full top-1/2 -translate-y-1/2 ml-1.5';
    default:
      return 'bottom-full left-1/2 -translate-x-1/2 mb-1.5';
  }
}

export interface EraMapPlateStageProps {
  activeMapItem: GalleryItem;
  activePlatePins: readonly SpatialLandmarkPin[];
  highlightedLandmarkId?: string | null;
  activeMapHandoff: Partial<MapUrlParams>;
  variant: 'panel' | 'drawer';
  onJumpToMap?: (landmarkId: string, mapOverrides?: Partial<MapUrlParams>) => void;
}

export function EraMapPlateStage({
  activeMapItem,
  activePlatePins,
  highlightedLandmarkId,
  activeMapHandoff,
  variant,
  onJumpToMap,
}: EraMapPlateStageProps) {
  const isDrawer = variant === 'drawer';
  const rawMapAspect = getVariantAspectRatio(activeMapItem.variant);
  const frameAspect = rawMapAspect !== null ? Math.min(2.2, Math.max(0.85, rawMapAspect)) : 4 / 3;
  const useMapMatte =
    isDrawer ||
    shouldUseArchivalMatte(activeMapItem.variant, frameAspect) ||
    (rawMapAspect !== null && rawMapAspect < 1.45);
  const innerFrameStyle: CSSProperties | undefined =
    useMapMatte && rawMapAspect !== null && activeMapItem.variant
      ? {
          aspectRatio: `${activeMapItem.variant.width} / ${activeMapItem.variant.height}`,
          height: rawMapAspect <= frameAspect ? '100%' : 'auto',
          width: rawMapAspect > frameAspect ? '100%' : 'auto',
        }
      : undefined;

  return (
    <div
      data-testid={isDrawer ? 'timeline-drawer-map-frame' : 'timeline-era-map-frame'}
      style={{ aspectRatio: String(frameAspect) }}
      className={`relative w-full ${
        isDrawer ? 'max-h-[280px]' : 'max-h-[320px] lg:max-h-[248px]'
      } rounded-xl overflow-hidden border border-border-hairline ${
        useMapMatte
          ? 'flex items-center justify-center bg-surface-muted/80 p-1.5'
          : 'bg-surface-muted'
      }`}
    >
      <div
        data-testid={isDrawer ? 'timeline-drawer-plate-inner' : 'timeline-era-plate-inner'}
        className={
          useMapMatte && innerFrameStyle
            ? 'relative max-w-full max-h-full'
            : 'relative w-full h-full'
        }
        style={innerFrameStyle}
      >
        <ResponsivePicture
          file={activeMapItem.file}
          alt={activeMapItem.alt}
          variant={activeMapItem.variant}
          mode="display"
          sizes={isDrawer ? '94vw' : '(min-width: 1024px) 420px, 92vw'}
          pictureClassName="w-full h-full block"
          className={useMapMatte ? 'w-full h-full object-contain' : 'w-full h-full object-cover'}
        />

        {/* Desktop panel: circular CSS dot + staggered label button */}
        {!isDrawer &&
          activePlatePins.map((pin) => {
            const isActivePin = pin.landmarkId === highlightedLandmarkId;
            const placement = pin.labelPlacement ?? 'top';
            return (
              <button
                key={pin.landmarkId}
                type="button"
                aria-label={`Open ${pin.label} on Full Map`}
                onClick={() => onJumpToMap?.(pin.landmarkId, activeMapHandoff)}
                style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
                className={`hidden lg:inline-flex items-center justify-center min-w-[24px] min-h-[24px] absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group focus-visible:outline-hidden ${
                  isActivePin ? 'z-20' : 'z-10'
                }`}
              >
                <span
                  aria-hidden="true"
                  data-testid="timeline-pin-dot"
                  className={`block rounded-full border-2 border-white shadow-floating transition-transform group-hover:scale-110 ${
                    isActivePin ? 'w-3.5 h-3.5 bg-potteries-brick' : 'w-3 h-3 bg-[#1F4E5F]'
                  }`}
                />
                <span
                  aria-hidden="true"
                  data-placement={placement}
                  className={`absolute ${getPinLabelPositionClasses(placement)} px-1.5 py-0.5 rounded text-xs font-mono-ref font-semibold shadow-floating whitespace-nowrap transition-transform group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-paper-bg group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ink-primary ${
                    isActivePin
                      ? 'bg-potteries-brick text-white ring-2 ring-white'
                      : 'bg-ink-primary/85 text-white group-hover:bg-potteries-brick'
                  }`}
                >
                  {pin.label}
                </span>
              </button>
            );
          })}

        {/* Mobile (<lg) & Drawer: numbered circular map badges paired with legend strip below */}
        {activePlatePins.map((pin, idx) => {
          const isActivePin = pin.landmarkId === highlightedLandmarkId;
          return (
            <span
              key={`${isDrawer ? 'drawer-' : ''}badge-${pin.landmarkId}`}
              aria-hidden="true"
              data-testid={isDrawer ? 'timeline-drawer-pin-badge' : 'timeline-mobile-pin-badge'}
              style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
              className={`${
                isDrawer ? '' : 'lg:hidden '
              }pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 border-white shadow-floating flex items-center justify-center text-[10px] font-mono-ref font-semibold leading-none ${
                isActivePin ? 'bg-potteries-brick text-white scale-110' : 'bg-[#1F4E5F] text-white'
              }`}
            >
              {idx + 1}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export interface EraMapPlateNoticesProps {
  isAlternatePlateWithoutPins: boolean;
  isHighlightedLandmarkUnpinned: boolean;
  highlightedLandmark: LandmarkIndexEntry | null;
  testIdPrefix?: string;
}

export function EraMapPlateNotices({
  isAlternatePlateWithoutPins,
  isHighlightedLandmarkUnpinned,
  highlightedLandmark,
  testIdPrefix = 'timeline',
}: EraMapPlateNoticesProps) {
  return (
    <>
      {isAlternatePlateWithoutPins && (
        <p
          data-testid={`${testIdPrefix}-alternate-plate-note`}
          className="text-xs text-ink-secondary bg-white/80 border border-border-hairline rounded-lg px-2.5 py-1.5 leading-snug"
        >
          Corridor pin overlays are calibrated to the primary era map plate — use{' '}
          <strong>Full Map</strong> or <strong>Inspect map plate</strong> to explore this alternate
          plate.
        </p>
      )}

      {isHighlightedLandmarkUnpinned && highlightedLandmark && (
        <p
          role="status"
          data-testid={`${testIdPrefix}-unpinned-landmark-note`}
          className="text-xs text-ink-secondary bg-white/85 border border-border-hairline rounded-lg px-2.5 py-1.5 leading-snug"
        >
          Showing overview plate —{' '}
          <strong className="text-ink-primary">{highlightedLandmark.shortTitle}</strong> is not
          pinned on this plate. Use <strong>Full Map</strong> to inspect its exact location.
        </p>
      )}
    </>
  );
}
