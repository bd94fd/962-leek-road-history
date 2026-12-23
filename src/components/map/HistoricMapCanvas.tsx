import { LocateFixed, TriangleExclamationPoint } from 'lucide-react';
import { memo, type RefObject } from 'react';
import { type GuidedTourStop, MAP_LANDMARKS } from '../../data/mapData';
import type { HistoricOverlayId } from '../../data/mapRegistry';
import { prefersReducedMotion } from '../../utils/motion';
import type { ParsedCoordinateQuery } from '../../utils/osgb';
import type { ComparisonMode, SpyglassLensCoords } from '../../utils/splitClip';
import { SplitCurtainSlider } from '../SplitCurtainSlider';
import { SpyglassLensOverlay } from '../SpyglassLensOverlay';
import { StepperControls } from '../StepperControls';
import { LiveOsgbReadout, type LiveOsgbReadoutHandle } from './HistoricMapWidgets';
import { MAP_LEGEND_ITEMS, PUBLIC_MAP_LEGEND_ITEMS } from './mapLeafletIcons';

interface HistoricMapCanvasProps {
  mapWrapperRef: RefObject<HTMLDivElement | null>;
  mapContainerRef: RefObject<HTMLDivElement | null>;
  rightMapContainerRef: RefObject<HTMLDivElement | null>;
  inspectorRef: RefObject<HTMLElement | null>;
  inspectorHeadingRef: RefObject<HTMLHeadingElement | null>;
  locateMeBtnRef: RefObject<HTMLButtonElement | null>;
  osgbReadoutRef: RefObject<LiveOsgbReadoutHandle | null>;
  comparisonMode: ComparisonMode;
  isHistoricSepiaActive?: boolean;
  isSideBySide: boolean;
  isStackedSideBySide: boolean;
  activeHistoricBadgeLabel: string;
  activeBaseBadgeLabel: string;
  splitPercent: number;
  applyHistoricSplitClip: (pctOverride?: number, spyglassOverride?: SpyglassLensCoords) => void;
  setSplitPercent: (pct: number) => void;
  spyglassLens: SpyglassLensCoords;
  onPreviewSpyglass: (nextLens: SpyglassLensCoords) => void;
  setSpyglassLens: (lens: SpyglassLensCoords) => void;
  spyglassBottomSafeInset: number;
  isLocating: boolean;
  isTrackingGps: boolean;
  onLocateMe: () => void;
  tourActive: boolean;
  activeTourStop: GuidedTourStop;
  activeTourStopsLength: number;
  tourStepIndex: number;
  mobileTourNarrativeOpen: boolean;
  setMobileTourNarrativeOpen: (updater: (prev: boolean) => boolean) => void;
  applyTourStop: (index: number) => void;
  onJumpToCoordinate: (parsed: ParsedCoordinateQuery) => void;
  tileErrorLabels?: readonly string[];
  tileMode?: 'live' | 'local';
  setTileMode?: (mode: 'live' | 'local') => void;
  onClearTileErrors?: () => void;
  visibleLandmarkCount?: number;
  offlineBoundsNotice?: {
    landmarkTitle: string;
    activeLayerLabel: string;
    fallbackLayerId?: HistoricOverlayId;
    fallbackLayerLabel?: string;
  } | null;
  onSelectOfflineFallbackLayer?: (layerId: HistoricOverlayId) => void;
  includePrivate962?: boolean;
}

export const HistoricMapCanvas = memo(function HistoricMapCanvas({
  mapWrapperRef,
  mapContainerRef,
  rightMapContainerRef,
  inspectorRef,
  inspectorHeadingRef,
  locateMeBtnRef,
  osgbReadoutRef,
  comparisonMode,
  isHistoricSepiaActive = true,
  isSideBySide,
  isStackedSideBySide,
  activeHistoricBadgeLabel,
  activeBaseBadgeLabel,
  splitPercent,
  applyHistoricSplitClip,
  setSplitPercent,
  spyglassLens,
  onPreviewSpyglass,
  setSpyglassLens,
  spyglassBottomSafeInset,
  isLocating,
  isTrackingGps,
  onLocateMe,
  tourActive,
  activeTourStop,
  activeTourStopsLength,
  tourStepIndex,
  mobileTourNarrativeOpen,
  setMobileTourNarrativeOpen,
  applyTourStop,
  onJumpToCoordinate,
  tileErrorLabels = [],
  tileMode = 'live',
  setTileMode,
  onClearTileErrors,
  visibleLandmarkCount = MAP_LANDMARKS.length,
  offlineBoundsNotice = null,
  onSelectOfflineFallbackLayer,
  includePrivate962 = false,
}: HistoricMapCanvasProps) {
  const legendItems = includePrivate962 ? MAP_LEGEND_ITEMS : PUBLIC_MAP_LEGEND_ITEMS;
  return (
    <section
      aria-label="Interactive corridor map"
      className="lg:col-span-8 -mx-3.5 sm:mx-0 bg-card-surface sm:rounded-2xl border-y sm:border border-border-hairline overflow-hidden shadow-card flex flex-col lg:h-[clamp(640px,calc(100dvh-9.5rem),780px)]"
    >
      {/* biome-ignore lint/a11y/useValidAnchor: in-page landmark link prevents hash overwrite while preserving semantic anchor navigation */}
      <a
        href="#historic-map-landmark-details"
        onClick={(event) => {
          event.preventDefault();
          inspectorRef.current?.scrollIntoView?.({
            behavior: prefersReducedMotion() ? 'auto' : 'smooth',
            block: 'nearest',
          });
          (inspectorHeadingRef.current ?? inspectorRef.current)?.focus({ preventScroll: true });
        }}
        className="print-hidden sr-only focus:not-sr-only focus:inline-flex focus:items-center focus:justify-center focus:self-start focus:m-2 focus:px-3 focus:py-2 focus:min-h-[36px] focus:rounded-lg focus:bg-potteries-brick focus:text-scrim-espresso focus:text-xs focus:font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-potteries-brick"
      >
        Skip to landmark details
      </a>
      <div
        ref={mapWrapperRef}
        data-comparison-mode={comparisonMode}
        className={`relative isolate z-0 w-full h-[calc(100dvh-var(--mobile-bottom-nav-height,4.25rem)-env(safe-area-inset-bottom,0px)-10.75rem)] min-h-[340px] sm:h-[520px] sm:min-h-0 lg:h-auto lg:flex-1 lg:min-h-0 ${
          isSideBySide
            ? 'grid grid-cols-1 grid-rows-2 sm:grid-cols-2 sm:grid-rows-1 gap-1 bg-border-hairline'
            : 'bg-surface-muted'
        }`}
      >
        <div
          className={`relative w-full h-full min-h-0 ${
            isHistoricSepiaActive ? 'historic-map-sepia' : ''
          }`}
        >
          {/* biome-ignore lint/a11y/useSemanticElements: Leaflet map container div exposes ARIA region landmark */}
          <div
            ref={mapContainerRef}
            data-testid="historic-map-canvas"
            role="region"
            aria-label={
              isSideBySide
                ? `${isStackedSideBySide ? 'Top' : 'Left'} comparison map pane showing ${activeHistoricBadgeLabel}`
                : includePrivate962
                  ? 'Interactive corridor map canvas centred on 962 Leek Road'
                  : 'Interactive corridor map canvas centred on Bucknall and Leek Road'
            }
            className="w-full h-full relative z-10"
          />
          {isSideBySide && (
            <span
              data-testid="side-by-side-left-badge"
              className="pointer-events-none absolute top-2 right-2 z-20 px-2.5 py-1 rounded-full bg-scrim-espresso/90 text-ink-primary border border-border-hairline text-xs font-mono-ref font-semibold shadow-card"
            >
              {isStackedSideBySide ? 'Top' : 'Left'}: {activeHistoricBadgeLabel}
            </span>
          )}
        </div>

        {isSideBySide && (
          <div className="relative w-full h-full min-h-0">
            {/* biome-ignore lint/a11y/useSemanticElements: Secondary Leaflet comparison pane exposes ARIA region landmark */}
            <div
              ref={rightMapContainerRef}
              data-testid="historic-map-canvas-right"
              role="region"
              aria-label={`${isStackedSideBySide ? 'Bottom' : 'Right'} comparison map pane showing ${activeBaseBadgeLabel}`}
              className="w-full h-full relative z-10"
            />
            <span
              data-testid="side-by-side-right-badge"
              className="pointer-events-none absolute top-2 right-2 z-20 px-2.5 py-1 rounded-full bg-blue-brick text-scrim-espresso text-xs font-mono-ref font-semibold shadow-card"
            >
              {isStackedSideBySide ? 'Bottom' : 'Right'}: {activeBaseBadgeLabel}
            </span>
          </div>
        )}

        {comparisonMode === 'split' && (
          <SplitCurtainSlider
            value={splitPercent}
            onPreview={applyHistoricSplitClip}
            onCommit={setSplitPercent}
            containerRef={mapWrapperRef}
            leftLabel={activeHistoricBadgeLabel}
            rightLabel={activeBaseBadgeLabel}
          />
        )}

        {comparisonMode === 'spyglass' && (
          <SpyglassLensOverlay
            value={spyglassLens}
            onPreview={onPreviewSpyglass}
            onCommit={setSpyglassLens}
            containerRef={mapWrapperRef}
            lensLabel={activeHistoricBadgeLabel}
            baseLabel={activeBaseBadgeLabel}
            bottomSafeInsetPx={spyglassBottomSafeInset}
          />
        )}

        {tileErrorLabels.length > 0 && (
          <div className="print-hidden pointer-events-none absolute top-2 left-14 right-2 sm:left-16 sm:right-3 z-30 flex justify-end sm:justify-center">
            <div
              data-testid="map-tile-error-overlay"
              role="status"
              aria-live="polite"
              className="pointer-events-auto w-full max-w-xl flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-lg bg-card-surface/95 backdrop-blur-xs border border-potteries-brick/45 shadow-floating text-xs text-ink-primary"
            >
              <div className="flex items-start gap-2 min-w-0">
                <TriangleExclamationPoint
                  className="w-4 h-4 shrink-0 mt-0.5 text-potteries-brick"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-semibold leading-snug">
                    External map tile service temporarily unavailable or blocked offline
                  </p>
                  <p className="mt-0.5 leading-snug text-ink-secondary">
                    Affected layer(s): {tileErrorLabels.join(', ')}. Calibrated local archival
                    plates and all {visibleLandmarkCount} corridor landmarks remain available
                    offline.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {tileMode === 'live' && setTileMode && (
                  <button
                    type="button"
                    onClick={() => setTileMode('local')}
                    className="inline-flex items-center justify-center min-h-[36px] sm:min-h-[32px] px-3 py-1.5 rounded bg-potteries-brick text-scrim-espresso text-xs font-semibold hover:bg-potteries-brick-hover cursor-pointer"
                  >
                    Use Offline Map Scans
                  </button>
                )}
                {onClearTileErrors && (
                  <button
                    type="button"
                    onClick={onClearTileErrors}
                    className="inline-flex items-center justify-center min-h-[36px] sm:min-h-[32px] px-2.5 py-1.5 rounded text-xs font-semibold text-ink-secondary underline shrink-0 hover:bg-surface-muted hover:text-ink-primary cursor-pointer"
                  >
                    Dismiss
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {offlineBoundsNotice && (
          <div className="absolute bottom-3 left-3 right-3 z-[419] pointer-events-none flex justify-center">
            <div
              role="status"
              aria-live="polite"
              data-testid="offline-bounds-notice"
              className="pointer-events-auto w-full max-w-xl flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 sm:gap-3 p-2.5 sm:p-3 rounded-lg bg-card-surface/95 backdrop-blur-xs border border-control-border shadow-floating text-xs text-ink-primary"
            >
              <div className="min-w-0">
                <p className="font-semibold leading-snug">
                  Offline scan coverage notice for {offlineBoundsNotice.landmarkTitle}
                </p>
                <p className="mt-0.5 leading-snug text-ink-secondary">
                  This outer-corridor site sits outside the local offline plate bounds for{' '}
                  {offlineBoundsNotice.activeLayerLabel}.
                  {offlineBoundsNotice.fallbackLayerLabel
                    ? ` Switch to ${offlineBoundsNotice.fallbackLayerLabel} for offline coverage.`
                    : ' Reconnect to live online tiles to view full historic OS coverage here.'}
                </p>
              </div>
              {offlineBoundsNotice.fallbackLayerId && onSelectOfflineFallbackLayer && (
                <button
                  type="button"
                  onClick={() =>
                    onSelectOfflineFallbackLayer(
                      offlineBoundsNotice.fallbackLayerId as HistoricOverlayId
                    )
                  }
                  className="inline-flex items-center justify-center min-h-[36px] sm:min-h-[32px] px-3 py-1.5 rounded bg-potteries-brick text-scrim-espresso text-xs font-semibold hover:bg-potteries-brick-hover cursor-pointer shrink-0"
                >
                  Use {offlineBoundsNotice.fallbackLayerLabel}
                </button>
              )}
            </div>
          </div>
        )}

        <button
          ref={locateMeBtnRef}
          type="button"
          onClick={onLocateMe}
          disabled={isLocating && !isTrackingGps}
          aria-pressed={isTrackingGps}
          aria-label={isTrackingGps ? 'Stop live GPS walking mode' : 'Locate me on the map'}
          title={isTrackingGps ? 'Stop live GPS tracking' : 'Locate Me (Live GPS)'}
          className={`absolute ${
            isSideBySide
              ? 'top-14 right-3 left-auto sm:top-24 sm:left-3 sm:right-auto'
              : 'top-24 left-3'
          } z-30 w-12 h-12 rounded-full border shadow-floating flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60 ${
            isTrackingGps
              ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick hover:bg-potteries-brick-hover'
              : 'bg-card-surface text-potteries-brick border-control-border hover:bg-surface-muted hover:border-potteries-brick'
          }`}
        >
          <LocateFixed
            className={`w-5 h-5 ${isLocating ? 'animate-spin motion-reduce:animate-none' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {tourActive && (
        <nav
          aria-label="Mobile era tour controls"
          className="hidden md:block lg:hidden px-3 py-2.5 bg-paper-bg border-t-2 border-potteries-brick space-y-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex flex-wrap items-center gap-1.5 text-xs font-mono-ref">
              <span className="px-2 py-0.5 rounded bg-potteries-brick text-scrim-espresso font-semibold whitespace-nowrap">
                Stop {activeTourStop.stepNumber}/{activeTourStopsLength}
              </span>
              <span className="text-ink-primary font-semibold">{activeTourStop.era}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-expanded={mobileTourNarrativeOpen}
                onClick={() => setMobileTourNarrativeOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-card-surface border border-control-border text-xs font-semibold text-blue-brick hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <span>{mobileTourNarrativeOpen ? 'Hide' : 'Notes'}</span>
              </button>
              <StepperControls
                onPrev={() => applyTourStop(tourStepIndex - 1)}
                onNext={() => applyTourStop(tourStepIndex + 1)}
                canPrev={tourStepIndex > 0}
                canNext={tourStepIndex < activeTourStopsLength - 1}
                prevLabel="Previous"
                nextLabel="Next"
                ariaContext="tour stop"
                size="md"
                className="flex items-center gap-1.5 shrink-0"
              />
            </div>
          </div>
          {mobileTourNarrativeOpen && (
            <div className="view-reveal pt-2 border-t border-border-hairline space-y-1 text-xs text-ink-secondary">
              <p className="font-semibold text-ink-primary">{activeTourStop.title}</p>
              <p className="leading-relaxed">{activeTourStop.narrative}</p>
            </div>
          )}
        </nav>
      )}

      <div className="hidden md:block shrink-0 px-3 py-1.5 bg-paper-bg border-t border-border-hairline space-y-1 text-xs text-ink-secondary">
        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <div
            className="flex flex-wrap items-center gap-x-2.5 gap-y-1"
            data-testid="historic-map-legend"
          >
            {legendItems.map((item) => (
              <span key={item.id} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </span>
            ))}
          </div>
          <LiveOsgbReadout readoutRef={osgbReadoutRef} onJumpToCoordinate={onJumpToCoordinate} />
        </div>
        <span className="block font-mono-ref text-xs">
          <span className="fine-pointer-only">Arrow keys move pins · Enter/Space selects · </span>
          Maps: OpenStreetMap · Esri · National Library of Scotland · British Geological Survey (OGL
          v3.0)
        </span>
      </div>
    </section>
  );
});
