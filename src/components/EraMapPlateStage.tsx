import { type CSSProperties, useState } from 'react';
import type { LandmarkIndexEntry } from '../data/landmarkIndex';
import type { SpatialLandmarkPin } from '../data/timelineSpatialLayers';
import type { GalleryItem } from '../data/types';
import type { MapUrlParams } from '../utils/hashState';
import { getVariantAspectRatio, shouldUseArchivalMatte } from '../utils/mediaFraming';
import { ResponsivePicture } from './ResponsivePicture';

const DESKTOP_REF_WIDTH = 300;
const DESKTOP_REF_HEIGHT = 220;
const LABEL_CHAR_WIDTH_PX = 7.4;
const LABEL_PADDING_X_PX = 16;
const LABEL_HEIGHT_PX = 24;
const LABEL_OFFSET_PX = 16;
const COLLISION_GAP_PX = 6;
const FRAME_EDGE_MARGIN_PX = 4;

interface ClampedLabelPosition {
  placement: 'top' | 'bottom' | 'left' | 'right';
  vertical: 'top' | 'bottom' | 'middle';
  horizontal: 'left' | 'center' | 'right';
  classes: string;
}

function estimateLabelWidth(label: string): number {
  return Math.min(200, Math.ceil(label.length * LABEL_CHAR_WIDTH_PX + LABEL_PADDING_X_PX));
}

function computeBoxForPlacement(
  pin: SpatialLandmarkPin,
  placement: 'top' | 'bottom' | 'left' | 'right',
  horizontalAlign: 'left' | 'center' | 'right' = 'center'
) {
  const width = estimateLabelWidth(pin.label);
  const cx = (pin.xPercent / 100) * DESKTOP_REF_WIDTH;
  const cy = (pin.yPercent / 100) * DESKTOP_REF_HEIGHT;
  if (placement === 'left') {
    const right = cx - LABEL_OFFSET_PX;
    const left = right - width;
    const top = cy - LABEL_HEIGHT_PX / 2;
    return { left, right, top, bottom: top + LABEL_HEIGHT_PX };
  }
  if (placement === 'right') {
    const left = cx + LABEL_OFFSET_PX;
    const right = left + width;
    const top = cy - LABEL_HEIGHT_PX / 2;
    return { left, right, top, bottom: top + LABEL_HEIGHT_PX };
  }
  const left =
    horizontalAlign === 'left'
      ? cx - 12
      : horizontalAlign === 'right'
        ? cx + 12 - width
        : cx - width / 2;
  const right = left + width;
  const top =
    placement === 'bottom' ? cy + LABEL_OFFSET_PX : cy - LABEL_OFFSET_PX - LABEL_HEIGHT_PX;
  return { left, right, top, bottom: top + LABEL_HEIGHT_PX };
}

function isBoxInsideFrame(box: {
  left: number;
  right: number;
  top: number;
  bottom: number;
}): boolean {
  return (
    box.left >= FRAME_EDGE_MARGIN_PX &&
    box.right <= DESKTOP_REF_WIDTH - FRAME_EDGE_MARGIN_PX &&
    box.top >= FRAME_EDGE_MARGIN_PX &&
    box.bottom <= DESKTOP_REF_HEIGHT - FRAME_EDGE_MARGIN_PX
  );
}

function getEdgeClampedPinLabelPosition(pin: SpatialLandmarkPin): ClampedLabelPosition {
  const preferred = pin.labelPlacement;
  if (preferred === 'left' || preferred === 'right') {
    const preferredBox = computeBoxForPlacement(pin, preferred);
    if (isBoxInsideFrame(preferredBox)) {
      return {
        placement: preferred,
        vertical: 'middle',
        horizontal: preferred,
        classes:
          preferred === 'left'
            ? 'right-full mr-1.5 top-1/2 -translate-y-1/2'
            : 'left-full ml-1.5 top-1/2 -translate-y-1/2',
      };
    }
  } else if (preferred === 'top' || preferred === 'bottom') {
    const horizontal: 'left' | 'center' | 'right' =
      pin.xPercent < 28 ? 'left' : pin.xPercent > 72 ? 'right' : 'center';
    const preferredBox = computeBoxForPlacement(pin, preferred, horizontal);
    if (isBoxInsideFrame(preferredBox)) {
      const verticalClass = preferred === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5';
      const horizontalClass =
        horizontal === 'left'
          ? 'left-0'
          : horizontal === 'right'
            ? 'right-0'
            : 'left-1/2 -translate-x-1/2';
      return {
        placement: preferred,
        vertical: preferred,
        horizontal,
        classes: `${verticalClass} ${horizontalClass}`,
      };
    }
  }

  const vertical: 'top' | 'bottom' = pin.yPercent < 24 ? 'bottom' : 'top';
  const horizontal: 'left' | 'center' | 'right' =
    pin.xPercent < 28 ? 'left' : pin.xPercent > 72 ? 'right' : 'center';
  const verticalClass = vertical === 'bottom' ? 'top-full mt-1.5' : 'bottom-full mb-1.5';
  const horizontalClass =
    horizontal === 'left'
      ? 'left-0'
      : horizontal === 'right'
        ? 'right-0'
        : 'left-1/2 -translate-x-1/2';
  return {
    placement: vertical,
    vertical,
    horizontal,
    classes: `${verticalClass} ${horizontalClass}`,
  };
}

function estimatePinLabelBox(pin: SpatialLandmarkPin) {
  const pos = getEdgeClampedPinLabelPosition(pin);
  return computeBoxForPlacement(pin, pos.placement, pos.horizontal);
}

/**
 * Determine whether the desktop minimap should collapse static pin label chips into
 * numbered circular markers with hover/focus reveal (plus the interactive legend below).
 */
export function shouldUseCompactDesktopPins(pins: readonly SpatialLandmarkPin[]): boolean {
  if (pins.length <= 1) return false;
  if (pins.length > 4) return true;
  const boxes = pins.map(estimatePinLabelBox);
  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i];
    if (
      a.left < FRAME_EDGE_MARGIN_PX ||
      a.right > DESKTOP_REF_WIDTH - FRAME_EDGE_MARGIN_PX ||
      a.top < FRAME_EDGE_MARGIN_PX ||
      a.bottom > DESKTOP_REF_HEIGHT - FRAME_EDGE_MARGIN_PX
    ) {
      return true;
    }
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j];
      const overlapsX = a.left - COLLISION_GAP_PX < b.right && a.right + COLLISION_GAP_PX > b.left;
      const overlapsY = a.top - COLLISION_GAP_PX < b.bottom && a.bottom + COLLISION_GAP_PX > b.top;
      if (overlapsX && overlapsY) {
        return true;
      }
    }
  }
  return false;
}

interface EraMapPlateStageProps {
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
  const [hoveredLandmarkId, setHoveredLandmarkId] = useState<string | null>(null);
  const useCompactDesktopPins = !isDrawer && shouldUseCompactDesktopPins(activePlatePins);
  const activeCompactLabelId = useCompactDesktopPins
    ? hoveredLandmarkId && activePlatePins.some((p) => p.landmarkId === hoveredLandmarkId)
      ? hoveredLandmarkId
      : highlightedLandmarkId && activePlatePins.some((p) => p.landmarkId === highlightedLandmarkId)
        ? highlightedLandmarkId
        : (activePlatePins[0]?.landmarkId ?? null)
    : null;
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

        {/* Desktop panel: collision-aware numbered markers (dense eras) or permanent chips (sparse eras) */}
        {!isDrawer &&
          activePlatePins.map((pin, idx) => {
            const isActivePin = pin.landmarkId === highlightedLandmarkId;
            const isShowingLabel =
              !useCompactDesktopPins || pin.landmarkId === activeCompactLabelId;
            const clampedPos = getEdgeClampedPinLabelPosition(pin);
            return (
              <button
                key={pin.landmarkId}
                type="button"
                aria-label={`Open ${pin.label} on Full Map`}
                onClick={() => onJumpToMap?.(pin.landmarkId, activeMapHandoff)}
                onMouseEnter={
                  useCompactDesktopPins ? () => setHoveredLandmarkId(pin.landmarkId) : undefined
                }
                onMouseLeave={
                  useCompactDesktopPins
                    ? () => setHoveredLandmarkId((prev) => (prev === pin.landmarkId ? null : prev))
                    : undefined
                }
                onFocus={
                  useCompactDesktopPins ? () => setHoveredLandmarkId(pin.landmarkId) : undefined
                }
                onBlur={
                  useCompactDesktopPins
                    ? () => setHoveredLandmarkId((prev) => (prev === pin.landmarkId ? null : prev))
                    : undefined
                }
                style={{ left: `${pin.xPercent}%`, top: `${pin.yPercent}%` }}
                className={`hidden lg:inline-flex items-center justify-center min-w-[24px] min-h-[24px] absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer group focus-visible:outline-hidden ${
                  isShowingLabel ? 'z-30' : isActivePin ? 'z-20' : 'z-10'
                }`}
              >
                {useCompactDesktopPins ? (
                  <span
                    aria-hidden="true"
                    data-testid="timeline-pin-dot"
                    data-compact-pin="true"
                    className={`inline-flex items-center justify-center min-w-[22px] h-[22px] px-1 rounded-full border-2 border-white shadow-floating text-xs font-mono-ref font-semibold leading-none transition-transform motion-reduce:transition-none group-hover:scale-110 group-focus-visible:ring-2 group-focus-visible:ring-paper-bg group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ink-primary ${
                      isActivePin || pin.landmarkId === activeCompactLabelId
                        ? 'bg-potteries-brick text-scrim-espresso scale-110'
                        : 'bg-[#1F4E5F] text-scrim-espresso group-hover:bg-potteries-brick'
                    }`}
                  >
                    {idx + 1}
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    data-testid="timeline-pin-dot"
                    className={`block rounded-full border-2 border-white shadow-floating transition-transform motion-reduce:transition-none group-hover:scale-110 ${
                      isActivePin ? 'w-3.5 h-3.5 bg-potteries-brick' : 'w-3 h-3 bg-[#1F4E5F]'
                    }`}
                  />
                )}
                {isShowingLabel && (
                  <span
                    aria-hidden="true"
                    data-testid="timeline-desktop-pin-label"
                    data-placement={clampedPos.placement}
                    className={`pointer-events-none absolute ${clampedPos.classes} max-w-[200px] truncate px-1.5 py-0.5 rounded text-xs font-mono-ref font-semibold shadow-floating whitespace-nowrap transition-transform motion-reduce:transition-none group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-paper-bg group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-ink-primary ${
                      isActivePin || pin.landmarkId === activeCompactLabelId
                        ? 'bg-potteries-brick text-scrim-espresso ring-2 ring-white'
                        : 'bg-scrim-espresso/85 text-ink-primary group-hover:bg-potteries-brick'
                    }`}
                  >
                    {pin.label}
                  </span>
                )}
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
              }pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 min-w-[22px] h-[22px] px-1 rounded-full border-2 border-white shadow-floating flex items-center justify-center text-xs font-mono-ref font-semibold leading-none ${
                isActivePin
                  ? 'bg-potteries-brick text-scrim-espresso scale-110'
                  : 'bg-[#1F4E5F] text-white'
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

interface EraMapPlateNoticesProps {
  isAlternatePlateWithoutPins: boolean;
  alternatePlateCoverageNotice?: string | null;
  onReturnToPrimaryPlate?: () => void;
  primaryMapLabel?: string;
  isHighlightedLandmarkUnpinned: boolean;
  highlightedLandmark: LandmarkIndexEntry | null;
  testIdPrefix?: string;
}

export function EraMapPlateNotices({
  isAlternatePlateWithoutPins,
  alternatePlateCoverageNotice,
  onReturnToPrimaryPlate,
  primaryMapLabel,
  isHighlightedLandmarkUnpinned,
  highlightedLandmark,
  testIdPrefix = 'timeline',
}: EraMapPlateNoticesProps) {
  return (
    <>
      {isAlternatePlateWithoutPins && (
        <div
          data-testid={`${testIdPrefix}-alternate-plate-note`}
          className="text-xs text-ink-secondary bg-card-surface/90 border border-border-hairline rounded-lg px-2.5 py-2 leading-snug space-y-1.5"
        >
          <p>
            {alternatePlateCoverageNotice ?? (
              <>
                Corridor pin overlays are calibrated to the primary era map plate — use{' '}
                <strong>Full Map</strong> or <strong>Inspect map plate</strong> to explore this
                alternate plate.
              </>
            )}
          </p>
          {onReturnToPrimaryPlate && (
            <button
              type="button"
              data-testid={`${testIdPrefix}-return-primary-plate`}
              onClick={onReturnToPrimaryPlate}
              className="inline-flex items-center gap-1 text-xs font-semibold text-potteries-brick hover:underline cursor-pointer min-h-[32px]"
            >
              Return to primary pinned plate{primaryMapLabel ? ` (${primaryMapLabel})` : ''}
            </button>
          )}
        </div>
      )}

      {isHighlightedLandmarkUnpinned && highlightedLandmark && (
        <p
          role="status"
          data-testid={`${testIdPrefix}-unpinned-landmark-note`}
          className="text-xs text-ink-secondary bg-card-surface/90 border border-border-hairline rounded-lg px-2.5 py-1.5 leading-snug"
        >
          Showing overview plate —{' '}
          <strong className="text-ink-primary">{highlightedLandmark.shortTitle}</strong> is not
          pinned on this plate. Use <strong>Full Map</strong> to inspect its exact location.
        </p>
      )}
    </>
  );
}
