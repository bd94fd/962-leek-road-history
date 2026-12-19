import { LocateFixed } from 'lucide-react';
import type { RefObject } from 'react';
import type { GuidedTourStop } from '../../data/mapData';
import { prefersReducedMotion } from '../../utils/motion';
import type { ParsedCoordinateQuery } from '../../utils/osgb';
import type { ComparisonMode, SpyglassLensCoords } from '../../utils/splitClip';
import { SplitCurtainSlider } from '../SplitCurtainSlider';
import { SpyglassLensOverlay } from '../SpyglassLensOverlay';
import { StepperControls } from '../StepperControls';
import { LiveOsgbReadout, type LiveOsgbReadoutHandle } from './HistoricMapWidgets';

export interface HistoricMapCanvasProps {
  mapWrapperRef: RefObject<HTMLDivElement | null>;
  mapContainerRef: RefObject<HTMLDivElement | null>;
  rightMapContainerRef: RefObject<HTMLDivElement | null>;
  inspectorRef: RefObject<HTMLElement | null>;
  inspectorHeadingRef: RefObject<HTMLHeadingElement | null>;
  locateMeBtnRef: RefObject<HTMLButtonElement | null>;
  osgbReadoutRef: RefObject<LiveOsgbReadoutHandle | null>;
  comparisonMode: ComparisonMode;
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
}

export function HistoricMapCanvas({
  mapWrapperRef,
  mapContainerRef,
  rightMapContainerRef,
  inspectorRef,
  inspectorHeadingRef,
  locateMeBtnRef,
  osgbReadoutRef,
  comparisonMode,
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
}: HistoricMapCanvasProps) {
  return (
    <section
      aria-label="Interactive corridor map"
      className="lg:col-span-8 bg-white rounded-2xl border border-border-hairline overflow-hidden shadow-card flex flex-col lg:h-[clamp(480px,calc(100dvh-18rem),646px)]"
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
        className="print-hidden sr-only focus:not-sr-only focus:inline-flex focus:items-center focus:justify-center focus:self-start focus:m-2 focus:px-3 focus:py-2 focus:min-h-[36px] focus:rounded-lg focus:bg-blue-brick focus:text-white focus:text-xs focus:font-semibold focus:outline-2 focus:outline-offset-2 focus:outline-potteries-brick"
      >
        Skip to landmark details
      </a>
      <div
        ref={mapWrapperRef}
        data-comparison-mode={comparisonMode}
        className={`relative isolate z-0 w-full h-[clamp(360px,56svh,490px)] sm:h-[500px] lg:h-auto lg:flex-1 lg:min-h-0 ${
          isSideBySide
            ? 'grid grid-cols-1 grid-rows-2 sm:grid-cols-2 sm:grid-rows-1 gap-1 bg-border-hairline'
            : 'bg-surface-muted'
        }`}
      >
        <div
          className={
            isSideBySide
              ? 'relative w-full h-full min-h-0'
              : 'relative w-full h-[clamp(360px,56svh,490px)] sm:h-[520px] md:h-[560px] min-h-0'
          }
        >
          {/* biome-ignore lint/a11y/useSemanticElements: Leaflet map container div exposes ARIA region landmark */}
          <div
            ref={mapContainerRef}
            data-testid="historic-map-canvas"
            role="region"
            aria-label={
              isSideBySide
                ? `${isStackedSideBySide ? 'Top' : 'Left'} comparison map pane showing ${activeHistoricBadgeLabel}`
                : 'Interactive corridor map canvas centred on 962 Leek Road'
            }
            className="w-full h-full relative z-10"
          />
          {isSideBySide && (
            <span
              data-testid="side-by-side-left-badge"
              className="pointer-events-none absolute top-2 right-2 z-20 px-2.5 py-1 rounded-full bg-ink-primary/85 text-white text-xs font-mono-ref font-semibold shadow-card"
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
              className="pointer-events-none absolute top-2 right-2 z-20 px-2.5 py-1 rounded-full bg-blue-brick/90 text-white text-xs font-mono-ref font-semibold shadow-card"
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
              ? 'bg-[#1F5E5B] text-white border-[#1F5E5B] hover:bg-[#174846]'
              : 'bg-paper-bg text-[#1F5E5B] border-control-border hover:bg-white hover:border-[#1F5E5B]'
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
          className="lg:hidden px-3 py-2.5 bg-paper-bg border-t-2 border-potteries-brick space-y-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0 flex flex-wrap items-center gap-1.5 text-xs font-mono-ref">
              <span className="px-2 py-0.5 rounded bg-potteries-brick text-white font-semibold whitespace-nowrap">
                Stop {activeTourStop.stepNumber}/{activeTourStopsLength}
              </span>
              <span className="text-ink-primary font-semibold">{activeTourStop.era}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                aria-expanded={mobileTourNarrativeOpen}
                onClick={() => setMobileTourNarrativeOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-white border border-control-border text-xs font-semibold text-blue-brick hover:bg-surface-muted transition-colors cursor-pointer"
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

      <div className="shrink-0 px-4 py-2.5 bg-paper-bg border-t border-border-hairline space-y-1.5 text-xs text-ink-secondary">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-potteries-brick" aria-hidden="true" />
              <span>962 Target</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-brick" aria-hidden="true" />
              <span>Core Landmark</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#4A6378]" aria-hidden="true" />
              <span>Corridor Photo</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#7C5A3B]" aria-hidden="true" />
              <span>Colliery / Mining</span>
            </span>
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
}
