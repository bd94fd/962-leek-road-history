import {
  ArrowLeftRight,
  Camera,
  Check,
  ChevronDown,
  Compass,
  ExternalLink,
  Layers,
  LinkHorizontal,
  Navigation,
  Pickaxe,
  Printer,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
  TriangleExclamationPoint,
  X,
} from 'lucide-react';
import { type KeyboardEvent, memo, type RefObject } from 'react';
import { WALKING_ADVENTURES, type WalkingAdventureId } from '../../data/localStories';
import {
  ARCGIS_GEOJSON_OVERLAYS,
  BGS_BOREHOLES,
  type BgsBoreholeRecord,
  buildNlsSideBySideUrl,
  CORRIDOR_CENTER,
  GEOLOGY_WMS_OVERLAYS,
  type GuidedTour,
  HISTORIC_AERIAL_VIEWS,
  type LocalMapPlate,
  MAP_LANDMARKS,
  type MapComparisonLayerId,
  type MapLandmark,
  STATUTORY_HERITAGE_RECORDS,
  type StatutoryHeritageRecord,
} from '../../data/mapData';
import type { CanonicalWmsId } from '../../data/mapRegistry';
import { WALKTHROUGH_SUMMARIES } from '../../data/walkthroughsIndex';
import { downloadTextFile } from '../../utils/dataExport';
import {
  DISCLOSURE_REVEAL_CLASS,
  getRotatingChevronClass,
  MOBILE_DOCKED_SHEET_CLASS,
  MOBILE_SHEET_SCRIM_CLASS,
} from '../../utils/overlayPrimitives';
import {
  sanitizeExportFilename,
  serializeLandmarksToGeoJson,
  serializeLandmarksToGpx,
  serializeLandmarksToKml,
  serializeWalkthroughToGeoJson,
  serializeWalkthroughToGpx,
  serializeWalkthroughToKml,
} from '../../utils/spatialExport';
import type { ComparisonMode, SpyglassLensCoords } from '../../utils/splitClip';
import { HorizontalScrollStrip } from '../HorizontalScrollStrip';
import {
  ComparisonLayerOptions,
  SpatialExportButtons,
  TimeTravelFadeSlider,
} from './HistoricMapWidgets';
import {
  ADVENTURE_STOP_COUNTS,
  MAP_PIN_CATEGORY_COLORS,
  type MeasureMode,
  PIN_FILTER_COUNTS,
  PIN_FILTERS,
  type PinFilter,
} from './mapLeafletIcons';

interface HistoricMapToolbarProps {
  comparisonMode: ComparisonMode;
  onSelectComparisonMode: (mode: ComparisonMode) => void;
  historicOpacity: number;
  activeBaseBadgeLabel: string;
  activeHistoricBadgeLabel: string;
  activeHistoricOverlayLabel: string;
  activeHistoricOverlayShortLabel: string;
  activeHistoricOverlayEra: string;
  onPreviewOpacity: (next: number) => void;
  onCommitOpacity: (next: number) => void;
  spyglassPresets: ReadonlyArray<{ id: string; label: string; radius: number }>;
  spyglassLens: SpyglassLensCoords;
  onSelectSpyglassPreset: (radius: number) => void;
  isStackedSideBySide: boolean;
  splitPercent: number;
  tourActive: boolean;
  activeTour: GuidedTour;
  tourToggleBtnRef: RefObject<HTMLButtonElement | null>;
  onToggleTour: () => void;
  layersPopoverOpen: boolean;
  setLayersPopoverOpen: (updater: boolean | ((prev: boolean) => boolean)) => void;
  layersBtnRef: RefObject<HTMLButtonElement | null>;
  layersPopoverRef: RefObject<HTMLElement | null>;
  comparisonBarRef: RefObject<HTMLDivElement | null>;
  activeLayerFilterCount: number;
  onRecenter: () => void;
  moreMenuOpen: boolean;
  toggleMoreMenu: () => void;
  closeMoreMenu: (restoreFocus?: boolean) => void;
  moreContainerRef: RefObject<HTMLDivElement | null>;
  moreMenuRef: RefObject<HTMLDivElement | null>;
  moreBtnRef: RefObject<HTMLButtonElement | null>;
  handleMoreTriggerKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
  handleMoreMenuKeyDown: (e: KeyboardEvent<HTMLDivElement>) => void;
  copiedMapLink: boolean;
  copyMapLinkFailed: boolean;
  onCopyMapLink: () => Promise<void>;
  onPrintMap?: () => void;
  isPreparingPrint?: boolean;
  showBoreholes: boolean;
  setShowBoreholes: (updater: (prev: boolean) => boolean) => void;
  showStatutoryHeritage: boolean;
  setShowStatutoryHeritage: (updater: (prev: boolean) => boolean) => void;
  showAerialViews: boolean;
  setShowAerialViews: (updater: (prev: boolean) => boolean) => void;
  filteredLandmarks: readonly MapLandmark[];
  filteredBoreholes: readonly BgsBoreholeRecord[];
  filteredStatutoryHeritage: readonly StatutoryHeritageRecord[];
  selectedTrailId: WalkingAdventureId | null;
  onSelectTrailFilter: (trailId: WalkingAdventureId | null) => void;
  onSelectTrail?: (trailId: WalkingAdventureId | null) => void;
  liveCenter: { lat: number; lng: number } | null;
  liveZoom?: number;
  historicLayerId: MapComparisonLayerId;
  setHistoricLayerId: (id: MapComparisonLayerId) => void;
  baseLayerId: MapComparisonLayerId;
  setBaseLayerId: (id: MapComparisonLayerId) => void;
  onSwapComparisonLayers: () => void;
  activeExclusivePlate: LocalMapPlate | null;
  activePlateSheetIndex: number;
  onSelectPlateSheetIndex: (index: number) => void;
  onResetAllLayersAndFilters: () => void;
  pinFilter: PinFilter;
  onSelectThemeFilter: (filter: PinFilter, label?: string) => void;
  setLiveStatus: (status: string) => void;
  setHistoricOpacity: (opacity: number) => void;
  researchToolsOpen: boolean;
  setResearchToolsOpen: (updater: (prev: boolean) => boolean) => void;
  tileMode: 'live' | 'local';
  setTileMode: (mode: 'live' | 'local') => void;
  measureMode: MeasureMode;
  setMeasureMode: (mode: MeasureMode) => void;
  setMeasurePoints: (pts: []) => void;
  activeWmsIds: readonly CanonicalWmsId[];
  onToggleWms: (id: CanonicalWmsId) => void;
  showTerraceOutline: boolean;
  setShowTerraceOutline: (updater: (prev: boolean) => boolean) => void;
  openPlateByFilename: (filename: string) => void;
  moreToolsOpen: boolean;
  onToggleMoreTools: () => void;
  lookAroundOpen: boolean;
  onToggleLookAround: () => void;
  isMobileViewport?: boolean;
}

export const SIMPLE_MAP_THEMES: readonly {
  id: PinFilter;
  label: string;
  dotColor: string;
}[] = [
  { id: 'All', label: 'All places', dotColor: MAP_PIN_CATEGORY_COLORS.All },
  {
    id: '962 & Terrace',
    label: '962 & Terrace',
    dotColor: MAP_PIN_CATEGORY_COLORS['962 & Terrace'],
  },
  {
    id: 'Waterway & Canal',
    label: 'Caldon Canal',
    dotColor: MAP_PIN_CATEGORY_COLORS['Waterway & Canal'],
  },
  {
    id: 'Railway & Transport',
    label: 'Rail & Roads',
    dotColor: MAP_PIN_CATEGORY_COLORS['Railway & Transport'],
  },
  {
    id: 'Civic & Heritage',
    label: 'Bucknall Village',
    dotColor: MAP_PIN_CATEGORY_COLORS['Civic & Heritage'],
  },
  {
    id: 'Historic Photo',
    label: 'Historic Photos',
    dotColor: MAP_PIN_CATEGORY_COLORS['Historic Photo'],
  },
  {
    id: 'Geology & Mining',
    label: 'Coal & Geology',
    dotColor: MAP_PIN_CATEGORY_COLORS['Geology & Mining'],
  },
];

export const HistoricMapToolbar = memo(function HistoricMapToolbar({
  comparisonMode,
  onSelectComparisonMode,
  historicOpacity,
  activeBaseBadgeLabel,
  activeHistoricBadgeLabel,
  activeHistoricOverlayLabel,
  activeHistoricOverlayShortLabel,
  activeHistoricOverlayEra,
  onPreviewOpacity,
  onCommitOpacity,
  spyglassPresets,
  spyglassLens,
  onSelectSpyglassPreset,
  isStackedSideBySide,
  splitPercent,
  tourActive,
  activeTour,
  tourToggleBtnRef,
  onToggleTour,
  layersPopoverOpen,
  setLayersPopoverOpen,
  layersBtnRef,
  layersPopoverRef,
  comparisonBarRef,
  activeLayerFilterCount,
  onRecenter,
  moreMenuOpen,
  toggleMoreMenu,
  closeMoreMenu,
  moreContainerRef,
  moreMenuRef,
  moreBtnRef,
  handleMoreTriggerKeyDown,
  handleMoreMenuKeyDown,
  copiedMapLink,
  copyMapLinkFailed,
  onCopyMapLink,
  onPrintMap,
  isPreparingPrint = false,
  showBoreholes,
  setShowBoreholes,
  showStatutoryHeritage,
  setShowStatutoryHeritage,
  showAerialViews,
  setShowAerialViews,
  filteredLandmarks,
  filteredBoreholes,
  filteredStatutoryHeritage,
  selectedTrailId,
  onSelectTrailFilter,
  liveCenter,
  liveZoom,
  historicLayerId,
  setHistoricLayerId,
  baseLayerId,
  setBaseLayerId,
  onSwapComparisonLayers,
  activeExclusivePlate,
  activePlateSheetIndex,
  onSelectPlateSheetIndex,
  onResetAllLayersAndFilters,
  pinFilter,
  onSelectThemeFilter,
  setLiveStatus,
  setHistoricOpacity,
  researchToolsOpen,
  setResearchToolsOpen,
  tileMode,
  setTileMode,
  measureMode,
  setMeasureMode,
  setMeasurePoints,
  activeWmsIds,
  onToggleWms,
  showTerraceOutline,
  setShowTerraceOutline,
  openPlateByFilename,
  moreToolsOpen,
  onToggleMoreTools,
  lookAroundOpen,
  onToggleLookAround,
  isMobileViewport = false,
}: HistoricMapToolbarProps) {
  const activeExportLayers = {
    ...(showBoreholes ? { boreholes: filteredBoreholes } : {}),
    ...(showStatutoryHeritage ? { statutoryHeritage: filteredStatutoryHeritage } : {}),
    ...(showAerialViews ? { aerialViews: HISTORIC_AERIAL_VIEWS } : {}),
  };
  const totalExportableFeatures =
    filteredLandmarks.length +
    (showBoreholes ? filteredBoreholes.length : 0) +
    (showStatutoryHeritage ? filteredStatutoryHeritage.length : 0) +
    (showAerialViews ? HISTORIC_AERIAL_VIEWS.length : 0);
  const activeWalkthroughSummary = tourActive
    ? WALKTHROUGH_SUMMARIES.find((wt) => wt.guidedTourId === activeTour.id)
    : selectedTrailId
      ? WALKTHROUGH_SUMMARIES.find((wt) => wt.id === selectedTrailId)
      : undefined;
  const walkthroughExportLabel = tourActive ? 'Tour' : 'Trail';
  const nlsHref = buildNlsSideBySideUrl(
    liveCenter?.lat ?? CORRIDOR_CENTER.lat,
    liveCenter?.lng ?? CORRIDOR_CENTER.lon,
    {
      zoom: liveZoom,
      leftLayerId: historicLayerId,
      rightLayerId: baseLayerId,
    }
  );

  const isShowingTodayOnly = comparisonMode === 'fade' && historicOpacity === 0;

  if (isMobileViewport) {
    const activeToolCount = activeLayerFilterCount + (tourActive ? 1 : 0);
    return (
      <section
        aria-label="Time Travel Map Controls"
        data-testid="mobile-map-toolbar"
        className="bg-white rounded-2xl border border-border-hairline px-2 py-1.5 shadow-card relative z-30"
      >
        <div className="flex items-center justify-between gap-1.5">
          {/* One Simple "1900 vs Today" Toggle */}
          {/* biome-ignore lint/a11y/useSemanticElements: segmented toggle uses ARIA group instead of fieldset */}
          <div
            role="group"
            aria-label="1900 vs Today map view"
            className="inline-flex p-0.5 rounded-full bg-surface-muted border border-control-border shrink-0"
          >
            <button
              type="button"
              aria-pressed={!isShowingTodayOnly}
              onClick={() => {
                onSelectComparisonMode('fade');
                setHistoricLayerId('nls-6inch');
                setHistoricOpacity(85);
                setLiveStatus('Showing c. 1900 Ordnance Survey map over today.');
              }}
              className={`px-2.5 py-1.5 min-h-[44px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                !isShowingTodayOnly
                  ? 'bg-potteries-brick text-white shadow-card'
                  : 'text-ink-primary hover:bg-white/70'
              }`}
            >
              1900 Map
            </button>
            <button
              type="button"
              aria-pressed={isShowingTodayOnly}
              onClick={() => {
                onSelectComparisonMode('fade');
                setHistoricOpacity(0);
                setLiveStatus('Showing modern map of Bucknall and Leek Road.');
              }}
              className={`px-2.5 py-1.5 min-h-[44px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isShowingTodayOnly
                  ? 'bg-[#1F5E5B] text-white shadow-card'
                  : 'text-ink-primary hover:bg-white/70'
              }`}
            >
              Today
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-label="Walk — Look Around You"
              aria-expanded={lookAroundOpen}
              onClick={onToggleLookAround}
              className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[44px] rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                lookAroundOpen
                  ? 'bg-[#1F5E5B] text-white border-[#1F5E5B]'
                  : 'bg-paper-bg text-[#1F5E5B] border-control-border hover:bg-surface-muted'
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Walk</span>
            </button>

            <button
              type="button"
              aria-label={
                activeToolCount > 0 ? `More map tools ${activeToolCount} active` : 'More map tools'
              }
              aria-expanded={moreToolsOpen}
              aria-controls="historic-map-mobile-tools-drawer"
              onClick={onToggleMoreTools}
              className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[44px] rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                moreToolsOpen
                  ? 'bg-ink-primary text-white border-ink-primary'
                  : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Tools</span>
              {activeToolCount > 0 && (
                <>
                  {' '}
                  <span
                    data-testid="more-tools-active-count"
                    className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-potteries-brick text-white text-xs font-mono-ref"
                  >
                    {activeToolCount}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {comparisonMode !== 'fade' && (
          <div
            data-testid="mobile-comparison-bar"
            className="mt-1.5 pt-1.5 border-t border-border-hairline flex items-center justify-between gap-1.5 flex-wrap"
          >
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-potteries-brick/10 text-potteries-brick text-xs font-semibold whitespace-nowrap">
                {comparisonMode === 'spyglass'
                  ? 'Spyglass'
                  : comparisonMode === 'split'
                    ? 'Split Curtain'
                    : 'Dual Map'}
              </span>
              {comparisonMode === 'spyglass' && (
                /* biome-ignore lint/a11y/useSemanticElements: compact lens size preset toggle uses ARIA group */
                <div
                  role="group"
                  aria-label="Spyglass lens size"
                  className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-surface-muted border border-control-border"
                >
                  {spyglassPresets.map((preset) => {
                    const active = Math.abs(spyglassLens.radius - preset.radius) <= 10;
                    const shortLabel = preset.label.slice(0, 1);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        aria-pressed={active}
                        aria-label={`${preset.label} spyglass lens (${preset.radius}px radius)`}
                        onClick={() => onSelectSpyglassPreset(preset.radius)}
                        className={`min-w-[36px] min-h-[36px] px-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-potteries-brick text-white shadow-card'
                            : 'text-ink-primary hover:bg-white/70'
                        }`}
                      >
                        {shortLabel}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                aria-label="Swap comparison layers"
                onClick={onSwapComparisonLayers}
                className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-full text-xs font-semibold bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Swap</span>
              </button>
              <button
                type="button"
                aria-label="Exit comparison mode"
                onClick={() => {
                  onSelectComparisonMode('fade');
                  setLiveStatus('Returned to standard map view.');
                }}
                className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-full text-xs font-semibold bg-ink-primary text-white hover:bg-ink-primary/90 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Exit</span>
              </button>
            </div>
          </div>
        )}
      </section>
    );
  }

  return (
    <section
      aria-label="Time Travel Map Controls"
      className="bg-white rounded-2xl border border-border-hairline px-2.5 sm:px-4 py-2 sm:py-2.5 shadow-card relative z-30 space-y-2"
    >
      {/* Clean Default Tap & See Row: Simple 1900 vs Today Toggle, Look Around You, More Map Tools */}
      <HorizontalScrollStrip surfaceColor="#FFFFFF" nudgeLabel="map controls">
        <div className="flex flex-nowrap sm:flex-wrap items-center justify-between gap-1 sm:gap-2 min-w-full w-max sm:w-full">
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1 sm:gap-3 shrink-0">
            <h2 className="sr-only sm:not-sr-only text-base sm:text-lg font-semibold text-ink-primary leading-tight whitespace-nowrap">
              Time Travel Map<span className="sr-only"> — Bucknall &amp; Hanley</span>
            </h2>

            {/* One Simple "1900 vs Today" Toggle */}
            {/* biome-ignore lint/a11y/useSemanticElements: segmented toggle uses ARIA group instead of fieldset */}
            <div
              role="group"
              aria-label="1900 vs Today map view"
              className="inline-flex p-0.5 rounded-full bg-surface-muted border border-control-border shrink-0"
            >
              <button
                type="button"
                aria-pressed={!isShowingTodayOnly}
                onClick={() => {
                  onSelectComparisonMode('fade');
                  setHistoricLayerId('nls-6inch');
                  setHistoricOpacity(85);
                  setLiveStatus('Showing c. 1900 Ordnance Survey map over today.');
                }}
                className={`px-2 sm:px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  !isShowingTodayOnly
                    ? 'bg-potteries-brick text-white shadow-card'
                    : 'text-ink-primary hover:bg-white/70'
                }`}
              >
                1900 Map
              </button>
              <button
                type="button"
                aria-pressed={isShowingTodayOnly}
                onClick={() => {
                  onSelectComparisonMode('fade');
                  setHistoricOpacity(0);
                  setLiveStatus('Showing modern map of Bucknall and Leek Road.');
                }}
                className={`px-2 sm:px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isShowingTodayOnly
                    ? 'bg-[#1F5E5B] text-white shadow-card'
                    : 'text-ink-primary hover:bg-white/70'
                }`}
              >
                Today
              </button>
            </div>
          </div>

          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              aria-label="Look Around You"
              aria-expanded={lookAroundOpen}
              onClick={onToggleLookAround}
              className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                lookAroundOpen
                  ? 'bg-[#1F5E5B] text-white border-[#1F5E5B]'
                  : 'bg-paper-bg text-[#1F5E5B] border-control-border hover:bg-surface-muted'
              }`}
            >
              <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden" aria-hidden="true">
                Look Around
              </span>
              <span className="hidden sm:inline" aria-hidden="true">
                Look Around You
              </span>
            </button>

            <button
              type="button"
              aria-label={
                activeLayerFilterCount > 0 || tourActive
                  ? `More map tools ${activeLayerFilterCount + (tourActive ? 1 : 0)} active`
                  : 'More map tools'
              }
              aria-expanded={moreToolsOpen}
              aria-controls="historic-map-advanced-tools"
              onClick={onToggleMoreTools}
              className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                moreToolsOpen
                  ? 'bg-ink-primary text-white border-ink-primary'
                  : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="sm:hidden" aria-hidden="true">
                Tools
              </span>
              <span className="hidden sm:inline" aria-hidden="true">
                More map tools
              </span>
              {(activeLayerFilterCount > 0 || tourActive) && (
                <>
                  {' '}
                  <span
                    data-testid="more-tools-active-count"
                    className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-potteries-brick text-white text-xs font-mono-ref"
                  >
                    {activeLayerFilterCount + (tourActive ? 1 : 0)}
                  </span>
                </>
              )}
              <ChevronDown className={getRotatingChevronClass(moreToolsOpen)} aria-hidden="true" />
            </button>
          </div>
        </div>
      </HorizontalScrollStrip>

      {/* Colour-Coded Local Theme Pills */}
      <HorizontalScrollStrip
        activeKey={pinFilter}
        surfaceColor="#FFFFFF"
        nudgeLabel="map theme filters"
      >
        {/* biome-ignore lint/a11y/useSemanticElements: horizontal pill group uses ARIA group instead of fieldset */}
        <div
          role="group"
          aria-label="Filter map pins by local theme"
          className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 pb-0.5 w-max sm:w-auto"
        >
          {SIMPLE_MAP_THEMES.map((theme) => {
            const active = pinFilter === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onSelectThemeFilter(theme.id, theme.label);
                }}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-ink-primary text-white border-ink-primary shadow-card'
                    : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
                  style={{ backgroundColor: theme.dotColor }}
                  aria-hidden="true"
                />
                <span>{theme.label}</span>
              </button>
            );
          })}
        </div>
      </HorizontalScrollStrip>

      {/* Collapsed-by-Default Advanced Map Tools */}
      {moreToolsOpen && (
        <div
          id="historic-map-advanced-tools"
          className={`${DISCLOSURE_REVEAL_CLASS} pt-2 border-t border-border-hairline space-y-2`}
        >
          <div className="flex flex-wrap items-center justify-between gap-1.5 sm:gap-2 lg:gap-3">
            {/* Left: Split/Fade Toggle, Inline Opacity Slider or Split Caption */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0 flex-1">
              {/* Segmented Toggle: Split Curtain | Spyglass Lens | Fade Slider | Side-by-Side */}
              {/* biome-ignore lint/a11y/useSemanticElements: segmented toggle uses ARIA group instead of fieldset */}
              <div
                role="group"
                aria-label="Time-travel comparison mode"
                className="inline-flex p-0.5 rounded-full bg-surface-muted border border-control-border shrink-0"
              >
                <button
                  type="button"
                  aria-label="Split Curtain"
                  aria-pressed={comparisonMode === 'split'}
                  onClick={() => onSelectComparisonMode('split')}
                  className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    comparisonMode === 'split'
                      ? 'bg-potteries-brick text-white shadow-card'
                      : 'text-ink-primary hover:bg-white/70'
                  }`}
                >
                  Split
                </button>
                <button
                  type="button"
                  aria-label="Spyglass Lens"
                  aria-pressed={comparisonMode === 'spyglass'}
                  onClick={() => onSelectComparisonMode('spyglass')}
                  className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    comparisonMode === 'spyglass'
                      ? 'bg-potteries-brick text-white shadow-card'
                      : 'text-ink-primary hover:bg-white/70'
                  }`}
                >
                  Spyglass
                </button>
                <button
                  type="button"
                  aria-label="Fade Slider"
                  aria-pressed={comparisonMode === 'fade'}
                  onClick={() => onSelectComparisonMode('fade')}
                  className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    comparisonMode === 'fade'
                      ? 'bg-potteries-brick text-white shadow-card'
                      : 'text-ink-primary hover:bg-white/70'
                  }`}
                >
                  Fade
                </button>
                <button
                  type="button"
                  aria-label="Side-by-Side Dual Panes"
                  aria-pressed={comparisonMode === 'side-by-side'}
                  onClick={() => onSelectComparisonMode('side-by-side')}
                  className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    comparisonMode === 'side-by-side'
                      ? 'bg-potteries-brick text-white shadow-card'
                      : 'text-ink-primary hover:bg-white/70'
                  }`}
                >
                  Side-by-Side
                </button>
              </div>

              {comparisonMode === 'fade' ? (
                <TimeTravelFadeSlider
                  committedOpacity={historicOpacity}
                  activeBaseBadgeLabel={activeBaseBadgeLabel}
                  activeHistoricOverlayLabel={activeHistoricOverlayLabel}
                  activeHistoricOverlayShortLabel={activeHistoricOverlayShortLabel}
                  activeHistoricOverlayEra={activeHistoricOverlayEra}
                  onPreviewOpacity={onPreviewOpacity}
                  onCommitOpacity={onCommitOpacity}
                />
              ) : comparisonMode === 'spyglass' ? (
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span
                    data-testid="map-comparison-summary"
                    className="inline-flex flex-wrap items-baseline gap-x-1 gap-y-0.5 text-xs font-medium leading-snug text-ink-primary"
                  >
                    <strong className="text-potteries-brick">
                      Lens: {activeHistoricBadgeLabel}
                    </strong>
                    <span>over</span>
                    <strong>Base: {activeBaseBadgeLabel}</strong>
                  </span>
                  {/* biome-ignore lint/a11y/useSemanticElements: compact toolbar preset buttons use ARIA group */}
                  <div
                    role="group"
                    aria-label="Spyglass lens size"
                    className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-surface-muted border border-control-border shrink-0"
                  >
                    <span className="hidden sm:inline pl-2 pr-1 text-xs font-semibold text-ink-secondary">
                      Size
                    </span>
                    {spyglassPresets.map((preset) => {
                      const active = Math.abs(spyglassLens.radius - preset.radius) <= 10;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          aria-pressed={active}
                          aria-label={`${preset.label} spyglass lens (${preset.radius}px radius)`}
                          onClick={() => onSelectSpyglassPreset(preset.radius)}
                          className={`px-3 py-1 min-h-[44px] sm:min-h-[32px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-potteries-brick text-white shadow-card'
                              : 'text-ink-primary hover:bg-white/70'
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : comparisonMode === 'side-by-side' ? (
                <span
                  data-testid="map-comparison-summary"
                  className="inline-flex flex-wrap items-baseline gap-x-1 gap-y-0.5 text-xs font-medium leading-snug text-ink-primary"
                >
                  <strong className="text-potteries-brick">
                    {isStackedSideBySide ? 'Top' : 'Left'}: {activeHistoricBadgeLabel}
                  </strong>
                  <span>vs</span>
                  <strong>
                    {isStackedSideBySide ? 'Bottom' : 'Right'}: {activeBaseBadgeLabel}
                  </strong>
                </span>
              ) : (
                <span
                  data-testid="map-comparison-summary"
                  className="inline-flex flex-wrap items-baseline gap-x-1 gap-y-0.5 text-xs font-medium leading-snug text-ink-primary"
                >
                  <strong className="text-potteries-brick">
                    {activeHistoricBadgeLabel} ({splitPercent}%)
                  </strong>
                  <span>vs</span>
                  <strong>
                    {activeBaseBadgeLabel} ({100 - splitPercent}%)
                  </strong>
                </span>
              )}
            </div>

            {/* Right: Guided Era Tour, Layers & Filters Popover Trigger, Center on 962, More Menu */}
            <div className="flex flex-wrap items-center gap-1.5 w-full lg:w-auto lg:flex-nowrap lg:shrink-0">
              <button
                ref={tourToggleBtnRef}
                type="button"
                aria-pressed={tourActive}
                onClick={onToggleTour}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
                  tourActive
                    ? 'bg-ink-primary text-white hover:bg-blue-brick'
                    : 'bg-potteries-brick text-white hover:bg-potteries-brick-hover'
                }`}
              >
                {tourActive ? (
                  <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
                <span>{tourActive ? 'Exit Era Tour' : 'Guided Era Tour'}</span>
              </button>

              <button
                ref={layersBtnRef}
                type="button"
                aria-expanded={layersPopoverOpen}
                aria-controls="historic-map-layers-popover"
                onClick={() => {
                  closeMoreMenu(false);
                  setLayersPopoverOpen((prev) => !prev);
                }}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                  layersPopoverOpen
                    ? 'bg-potteries-brick/10 text-potteries-brick border-potteries-brick'
                    : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Layers &amp; Filters</span>
                {activeLayerFilterCount > 0 && (
                  <span
                    data-testid="layers-active-count"
                    className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-potteries-brick text-white text-xs font-mono-ref"
                  >
                    {activeLayerFilterCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                aria-label="Center on 962"
                onClick={onRecenter}
                className="hidden sm:inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Center on 962</span>
              </button>

              {/* Compact More Menu */}
              <div ref={moreContainerRef} className="relative">
                <button
                  ref={moreBtnRef}
                  type="button"
                  aria-expanded={moreMenuOpen}
                  aria-haspopup="menu"
                  aria-controls="historic-map-more-menu"
                  onClick={toggleMoreMenu}
                  onKeyDown={handleMoreTriggerKeyDown}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <span>More</span>
                  <ChevronDown
                    className={getRotatingChevronClass(moreMenuOpen)}
                    aria-hidden="true"
                  />
                </button>

                {moreMenuOpen && (
                  <div
                    ref={moreMenuRef}
                    id="historic-map-more-menu"
                    role="menu"
                    aria-label="More map actions"
                    onKeyDown={handleMoreMenuKeyDown}
                    className="popover-reveal absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 w-52 max-w-[calc(100vw-2rem)] rounded-xl bg-white border border-control-border shadow-floating p-1.5 space-y-1 z-50"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      onClick={() => {
                        onRecenter();
                        closeMoreMenu(false);
                      }}
                      className="sm:hidden w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-ink-primary hover:bg-paper-bg cursor-pointer transition-colors"
                    >
                      <RotateCcw
                        className="w-3.5 h-3.5 shrink-0 text-ink-secondary"
                        aria-hidden="true"
                      />
                      <span>Center on 962</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      tabIndex={-1}
                      onClick={() => {
                        void onCopyMapLink();
                      }}
                      className={`w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        copiedMapLink
                          ? 'bg-[#2B593F] text-white'
                          : copyMapLinkFailed
                            ? 'bg-potteries-brick text-white'
                            : 'text-ink-primary hover:bg-paper-bg'
                      }`}
                    >
                      {copiedMapLink ? (
                        <>
                          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Copied Link</span>
                          <span className="sr-only"> to current map view</span>
                        </>
                      ) : copyMapLinkFailed ? (
                        <>
                          <TriangleExclamationPoint
                            className="w-3.5 h-3.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>Copy failed</span>
                          <span className="sr-only"> for current map view link</span>
                        </>
                      ) : (
                        <>
                          <LinkHorizontal
                            className="w-3.5 h-3.5 shrink-0 text-ink-secondary"
                            aria-hidden="true"
                          />
                          <span>Copy Link</span>
                          <span className="sr-only"> to current map view</span>
                        </>
                      )}
                    </button>
                    {onPrintMap && (
                      <button
                        type="button"
                        role="menuitem"
                        tabIndex={-1}
                        data-testid="historic-map-print-btn"
                        disabled={isPreparingPrint}
                        onClick={() => {
                          closeMoreMenu(false);
                          onPrintMap();
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-ink-primary hover:bg-paper-bg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      >
                        <Printer
                          className="w-3.5 h-3.5 shrink-0 text-ink-secondary"
                          aria-hidden="true"
                        />
                        <span>{isPreparingPrint ? 'Preparing Print…' : 'Print Map'}</span>
                      </button>
                    )}
                    <hr className="my-1 border-0 border-t border-border-hairline" />
                    <p className="px-2.5 pt-0.5 text-xs font-mono-ref uppercase tracking-wider text-ink-secondary">
                      Export
                    </p>
                    <SpatialExportButtons
                      role="menuitem"
                      disabled={totalExportableFeatures === 0}
                      gpxLabel="Download GPS Walk Pins (GPX)"
                      geojsonLabel="Download Map Data (GeoJSON)"
                      kmlLabel="Download Google Earth Pins (KML)"
                      className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-ink-primary hover:bg-paper-bg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-colors"
                      iconClassName="w-3.5 h-3.5 shrink-0 text-ink-secondary"
                      onExportGpx={() => {
                        downloadTextFile(
                          sanitizeExportFilename('962-leek-road-landmarks', 'gpx'),
                          serializeLandmarksToGpx(filteredLandmarks, undefined, activeExportLayers),
                          'application/gpx+xml;charset=utf-8'
                        );
                        closeMoreMenu(false);
                      }}
                      onExportGeoJson={() => {
                        downloadTextFile(
                          sanitizeExportFilename('962-leek-road-landmarks', 'geojson'),
                          serializeLandmarksToGeoJson(filteredLandmarks, activeExportLayers),
                          'application/geo+json;charset=utf-8'
                        );
                        closeMoreMenu(false);
                      }}
                      onExportKml={() => {
                        downloadTextFile(
                          sanitizeExportFilename('962-leek-road-landmarks', 'kml'),
                          serializeLandmarksToKml(filteredLandmarks, undefined, activeExportLayers),
                          'application/vnd.google-earth.kml+xml;charset=utf-8'
                        );
                        closeMoreMenu(false);
                      }}
                    />
                    {activeWalkthroughSummary && (
                      <SpatialExportButtons
                        role="menuitem"
                        gpxLabel={`Download ${walkthroughExportLabel} for GPS (GPX)`}
                        geojsonLabel={`Download ${walkthroughExportLabel} Map Data (GeoJSON)`}
                        kmlLabel={`Download ${walkthroughExportLabel} Overlay (KML)`}
                        className="w-full flex items-center gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-ink-primary hover:bg-paper-bg cursor-pointer transition-colors"
                        iconClassName="w-3.5 h-3.5 shrink-0 text-ink-secondary"
                        onExportGpx={() => {
                          downloadTextFile(
                            sanitizeExportFilename(activeWalkthroughSummary.title, 'gpx'),
                            serializeWalkthroughToGpx(activeWalkthroughSummary),
                            'application/gpx+xml;charset=utf-8'
                          );
                          closeMoreMenu(false);
                        }}
                        onExportGeoJson={() => {
                          downloadTextFile(
                            sanitizeExportFilename(activeWalkthroughSummary.title, 'geojson'),
                            serializeWalkthroughToGeoJson(activeWalkthroughSummary),
                            'application/geo+json;charset=utf-8'
                          );
                          closeMoreMenu(false);
                        }}
                        onExportKml={() => {
                          downloadTextFile(
                            sanitizeExportFilename(activeWalkthroughSummary.title, 'kml'),
                            serializeWalkthroughToKml(activeWalkthroughSummary),
                            'application/vnd.google-earth.kml+xml;charset=utf-8'
                          );
                          closeMoreMenu(false);
                        }}
                      />
                    )}
                    <hr className="my-1 border-0 border-t border-border-hairline" />
                    <a
                      role="menuitem"
                      tabIndex={-1}
                      href={nlsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => closeMoreMenu(false)}
                      className="w-full flex items-center justify-between gap-2 px-2.5 py-2 min-h-[36px] rounded-lg text-xs font-semibold text-[#1F4E5F] hover:bg-paper-bg"
                    >
                      <span>Historic Maps Side-by-Side</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="sr-only"> (opens in new tab)</span>
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Direct Dual-Layer Comparison Bar (Historic-to-Historic & Historic-to-Modern) */}
          <div
            ref={comparisonBarRef}
            data-testid="map-dual-layer-bar"
            className="grid grid-cols-[minmax(0,1fr)_auto] sm:flex sm:flex-nowrap items-center gap-1.5 sm:gap-2 pt-1.5 border-t border-border-hairline"
          >
            <div className="col-start-1 row-start-1 sm:col-auto sm:row-auto flex items-center gap-1.5 min-w-0 sm:flex-1">
              <label
                htmlFor="historic-os-select"
                className="w-14 sm:w-auto text-xs font-semibold text-potteries-brick whitespace-nowrap shrink-0"
              >
                <span aria-hidden="true">
                  {comparisonMode === 'side-by-side'
                    ? isStackedSideBySide
                      ? 'Top:'
                      : 'Left:'
                    : comparisonMode === 'split'
                      ? 'Left:'
                      : 'Overlay:'}
                </span>
                <span className="sr-only">
                  {comparisonMode === 'side-by-side'
                    ? isStackedSideBySide
                      ? 'Top comparison layer (Historic OS Map Overlay)'
                      : 'Left comparison layer (Historic OS Map Overlay)'
                    : comparisonMode === 'split'
                      ? 'Left comparison layer (Historic OS Map Overlay)'
                      : 'Top overlay layer (Historic OS Map Overlay)'}
                </span>
              </label>
              <select
                id="historic-os-select"
                value={historicLayerId}
                onChange={(e) => setHistoricLayerId(e.target.value as MapComparisonLayerId)}
                className="w-full min-w-0 px-2 py-1 min-h-[36px] rounded-lg text-xs font-semibold bg-paper-bg text-ink-primary border border-control-border focus:border-blue-brick cursor-pointer truncate"
              >
                <ComparisonLayerOptions />
              </select>
            </div>

            <button
              type="button"
              onClick={onSwapComparisonLayers}
              aria-label="Swap comparison map layers"
              title="Swap left/overlay and right/base map layers"
              className="col-start-2 row-start-1 row-span-2 self-stretch sm:col-auto sm:row-auto sm:row-span-1 sm:self-auto inline-flex items-center justify-center gap-1 px-2.5 py-1 min-h-[36px] min-w-[36px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Swap</span>
            </button>

            <div className="col-start-1 row-start-2 sm:col-auto sm:row-auto flex items-center gap-1.5 min-w-0 sm:flex-1">
              <label
                htmlFor="historic-base-select"
                className="w-14 sm:w-auto text-xs font-semibold text-blue-brick whitespace-nowrap shrink-0"
              >
                <span aria-hidden="true">
                  {comparisonMode === 'side-by-side'
                    ? isStackedSideBySide
                      ? 'Bottom:'
                      : 'Right:'
                    : comparisonMode === 'split'
                      ? 'Right:'
                      : 'Base:'}
                </span>
                <span className="sr-only">
                  {comparisonMode === 'side-by-side'
                    ? isStackedSideBySide
                      ? 'Bottom comparison layer'
                      : 'Right comparison layer'
                    : comparisonMode === 'split'
                      ? 'Right comparison layer'
                      : 'Base map layer'}
                </span>
              </label>
              <select
                id="historic-base-select"
                value={baseLayerId}
                onChange={(e) => setBaseLayerId(e.target.value as MapComparisonLayerId)}
                className="w-full min-w-0 px-2 py-1 min-h-[36px] rounded-lg text-xs font-semibold bg-paper-bg text-ink-primary border border-control-border focus:border-blue-brick cursor-pointer truncate"
              >
                <ComparisonLayerOptions />
              </select>
            </div>
          </div>

          {/* Exclusive Multi-Sheet Local Plate Switcher (e.g. Hanley Park c.1897 vs c.1900) */}
          {activeExclusivePlate?.sheets && activeExclusivePlate.sheets.length > 1 && (
            <div
              data-testid="historic-map-plate-sheet-switcher"
              className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-border-hairline text-xs"
            >
              <span className="font-semibold text-ink-secondary shrink-0">Archival Sheet:</span>
              {/* biome-ignore lint/a11y/useSemanticElements: compact sheet switcher uses ARIA group */}
              <div
                role="group"
                aria-label={`${activeExclusivePlate.label} sheet selector`}
                className="flex flex-wrap items-center gap-1"
              >
                {activeExclusivePlate.sheets.map((sheet, index) => {
                  const active = index === activePlateSheetIndex;
                  return (
                    <button
                      key={sheet.imageFile}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onSelectPlateSheetIndex(index)}
                      className={`px-2.5 py-1 min-h-[44px] sm:min-h-[32px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-potteries-brick text-white border-potteries-brick'
                          : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                      }`}
                    >
                      {sheet.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Responsive Layers & Filters Sheet */}
          {layersPopoverOpen && (
            <>
              <div
                data-testid="historic-map-layers-backdrop"
                aria-hidden="true"
                onClick={() => {
                  setLayersPopoverOpen(false);
                  layersBtnRef.current?.focus();
                }}
                className={MOBILE_SHEET_SCRIM_CLASS}
              />
              <aside
                ref={layersPopoverRef}
                id="historic-map-layers-popover"
                aria-label="Layers and Filters"
                className={`${MOBILE_DOCKED_SHEET_CLASS} max-h-[min(70dvh,calc(100dvh-7.5rem))] sm:absolute sm:inset-x-auto sm:bottom-auto sm:right-2 lg:right-36 sm:top-full sm:mt-2 sm:w-[380px] sm:max-w-[calc(100vw-2rem)] sm:max-h-[min(68vh,calc(100vh-14rem))] overflow-y-auto overscroll-contain bg-white border border-control-border px-4 pb-4 pt-0 space-y-3.5`}
              >
                <div className="sticky top-0 z-10 -mx-4 px-4 pt-3 pb-2 bg-white border-b border-border-hairline flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-brick">
                    Layers &amp; Filters
                  </span>
                  <div className="flex items-center gap-1.5">
                    {activeLayerFilterCount > 0 && (
                      <button
                        type="button"
                        onClick={onResetAllLayersAndFilters}
                        className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] rounded-lg text-xs font-semibold text-potteries-brick hover:bg-paper-bg cursor-pointer"
                      >
                        Reset all
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setLayersPopoverOpen(false);
                        layersBtnRef.current?.focus();
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 min-h-[32px] rounded-lg text-xs font-semibold text-ink-secondary hover:text-ink-primary hover:bg-paper-bg cursor-pointer"
                    >
                      <span>Close</span>
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Everyday Controls: Walking Trail Routes */}
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-ink-secondary">
                    Walking Trail Routes
                  </span>
                  {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
                  <div
                    role="group"
                    aria-label="Walking trail routes"
                    className="flex flex-wrap gap-1.5"
                  >
                    <button
                      type="button"
                      aria-pressed={selectedTrailId === null}
                      onClick={() => onSelectTrailFilter(null)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-full text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                        selectedTrailId === null
                          ? 'bg-ink-primary text-white border-ink-primary'
                          : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                      }`}
                    >
                      <span>All Stops ({MAP_LANDMARKS.length})</span>
                    </button>
                    {WALKING_ADVENTURES.map((adventure) => {
                      const active = selectedTrailId === adventure.id;
                      const stopCount = ADVENTURE_STOP_COUNTS.get(adventure.id) ?? 0;
                      return (
                        <button
                          key={adventure.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => onSelectTrailFilter(active ? null : adventure.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[36px] sm:min-h-[32px] rounded-full text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                            active
                              ? 'text-white border-transparent'
                              : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                          }`}
                          style={active ? { backgroundColor: adventure.accentColor } : undefined}
                        >
                          <span
                            className="w-2 h-2 rounded-full shrink-0 border border-white/60"
                            style={{ backgroundColor: active ? '#FFFFFF' : adventure.accentColor }}
                            aria-hidden="true"
                          />
                          <span>
                            {adventure.title} ({stopCount})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Everyday Controls: Map Pin Category Filters */}
                <div className="space-y-1.5 pt-2.5 border-t border-border-hairline">
                  <span className="block text-xs font-semibold text-ink-secondary">Map Pins</span>
                  {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
                  <div
                    role="group"
                    aria-label="Map pin category filters"
                    className="flex flex-wrap gap-1.5"
                  >
                    {PIN_FILTERS.map((filter) => {
                      const active = pinFilter === filter;
                      const count = PIN_FILTER_COUNTS[filter];
                      return (
                        <button
                          key={filter}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            onSelectThemeFilter(filter);
                          }}
                          className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-potteries-brick text-white border-potteries-brick'
                              : 'bg-paper-bg text-ink-secondary border-control-border hover:bg-surface-muted'
                          }`}
                        >
                          {filter} ({count})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Everyday Controls: 1931–1937 Aerials & Fade Opacity Presets */}
                <div className="space-y-2.5 pt-2.5 border-t border-border-hairline">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-ink-secondary">
                      1931–1937 Aerials
                    </span>
                    <button
                      type="button"
                      aria-pressed={showAerialViews}
                      onClick={() => {
                        setShowAerialViews((prev) => {
                          const next = !prev;
                          setLiveStatus(
                            next
                              ? `Showing ${HISTORIC_AERIAL_VIEWS.length} 1931–1937 Britain from Above aerial viewpoints on the map.`
                              : 'Hidden 1931–1937 aerial viewpoints.'
                          );
                          return next;
                        });
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                        showAerialViews
                          ? 'bg-[#1F4E5F] text-white border-[#1F4E5F]'
                          : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                      }`}
                    >
                      <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>1931–1937 Aerials ({HISTORIC_AERIAL_VIEWS.length})</span>
                    </button>
                  </div>

                  {comparisonMode === 'fade' && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-ink-secondary">
                        Opacity Presets
                      </span>
                      {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
                      <div
                        className="flex items-center gap-1"
                        role="group"
                        aria-label="Opacity presets"
                      >
                        {[
                          { label: 'Modern 0%', value: 0 },
                          { label: 'Split 50%', value: 50 },
                          { label: 'Historic 100%', value: 100 },
                        ].map((preset) => (
                          <button
                            key={preset.value}
                            type="button"
                            onClick={() => setHistoricOpacity(preset.value)}
                            aria-pressed={historicOpacity === preset.value}
                            className={`min-h-[36px] sm:min-h-[30px] px-2 py-1 rounded-full text-xs font-semibold border whitespace-nowrap cursor-pointer transition-colors ${
                              historicOpacity === preset.value
                                ? 'bg-potteries-brick text-white border-potteries-brick'
                                : 'bg-white text-ink-secondary border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Specialist Tier: Collapsed Research & GIS Tools Disclosure */}
                <div className="pt-2.5 border-t border-border-hairline">
                  <button
                    type="button"
                    aria-expanded={researchToolsOpen}
                    aria-controls="historic-map-research-tools"
                    onClick={() => setResearchToolsOpen((prev) => !prev)}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2 min-h-[36px] rounded-lg bg-paper-bg hover:bg-surface-muted border border-control-border text-xs font-semibold text-blue-brick cursor-pointer transition-colors"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Pickaxe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Research &amp; Map Layers</span>
                    </span>
                    <ChevronDown
                      className={getRotatingChevronClass(researchToolsOpen)}
                      aria-hidden="true"
                    />
                  </button>

                  {researchToolsOpen && (
                    <div
                      id="historic-map-research-tools"
                      className={`${DISCLOSURE_REVEAL_CLASS} mt-2.5 space-y-3 pl-1`}
                    >
                      {/* Map Tile Source */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-ink-secondary">
                          Map Tile Source
                        </span>
                        {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group */}
                        <div className="flex gap-1" role="group" aria-label="Map tile source mode">
                          <button
                            type="button"
                            aria-pressed={tileMode === 'live'}
                            onClick={() => setTileMode('live')}
                            className={`px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                              tileMode === 'live'
                                ? 'bg-blue-brick text-white border-blue-brick'
                                : 'bg-paper-bg text-ink-secondary border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            Live Tiles
                          </button>
                          <button
                            type="button"
                            aria-pressed={tileMode === 'local'}
                            onClick={() => setTileMode('local')}
                            className={`px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                              tileMode === 'local'
                                ? 'bg-potteries-brick text-white border-potteries-brick'
                                : 'bg-paper-bg text-ink-secondary border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            Offline Map Scans
                          </button>
                        </div>
                      </div>

                      {/* Research Layers: BGS Boreholes & Statutory Heritage */}
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-hairline">
                        <span className="text-xs font-semibold text-ink-secondary">
                          Research Layers
                        </span>
                        {/* biome-ignore lint/a11y/useSemanticElements: research layer toggles use ARIA group */}
                        <div
                          className="flex flex-wrap justify-end gap-1"
                          role="group"
                          aria-label="Research map layers"
                        >
                          <button
                            type="button"
                            aria-pressed={showBoreholes}
                            onClick={() => {
                              setShowBoreholes((prev) => {
                                const next = !prev;
                                setLiveStatus(
                                  next
                                    ? `Showing ${BGS_BOREHOLES.length} geocoded BGS boreholes on the map.`
                                    : 'Hidden BGS boreholes layer.'
                                );
                                return next;
                              });
                            }}
                            className={`px-2 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                              showBoreholes
                                ? 'bg-[#2B593F] text-white border-[#2B593F]'
                                : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            Ground Boreholes ({BGS_BOREHOLES.length})
                          </button>
                          <button
                            type="button"
                            aria-pressed={showStatutoryHeritage}
                            onClick={() => {
                              setShowStatutoryHeritage((prev) => {
                                const next = !prev;
                                setLiveStatus(
                                  next
                                    ? `Showing ${STATUTORY_HERITAGE_RECORDS.length} statutory heritage designations on the map.`
                                    : 'Hidden statutory heritage layer.'
                                );
                                return next;
                              });
                            }}
                            className={`px-2 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                              showStatutoryHeritage
                                ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                                : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            Statutory Heritage ({STATUTORY_HERITAGE_RECORDS.length})
                          </button>
                        </div>
                      </div>

                      {/* Measure Tools */}
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-hairline">
                        <span className="text-xs font-semibold text-ink-secondary">
                          Measure on Map
                        </span>
                        {/* biome-ignore lint/a11y/useSemanticElements: measure mode toggle group uses ARIA group */}
                        <div className="flex gap-1" role="group" aria-label="Map measurement tool">
                          <button
                            type="button"
                            aria-pressed={measureMode === 'distance'}
                            onClick={() => {
                              const nextMode = measureMode === 'distance' ? 'off' : 'distance';
                              setMeasureMode(nextMode);
                              setMeasurePoints([]);
                              if (nextMode !== 'off') {
                                setLayersPopoverOpen(false);
                              }
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                              measureMode === 'distance'
                                ? 'bg-potteries-brick text-white border-potteries-brick'
                                : 'bg-paper-bg text-blue-brick border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Distance</span>
                          </button>
                          <button
                            type="button"
                            aria-pressed={measureMode === 'area'}
                            onClick={() => {
                              const nextMode = measureMode === 'area' ? 'off' : 'area';
                              setMeasureMode(nextMode);
                              setMeasurePoints([]);
                              if (nextMode !== 'off') {
                                setLayersPopoverOpen(false);
                              }
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold border whitespace-nowrap transition-colors cursor-pointer ${
                              measureMode === 'area'
                                ? 'bg-potteries-brick text-white border-potteries-brick'
                                : 'bg-paper-bg text-blue-brick border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            <span>Area</span>
                          </button>
                        </div>
                      </div>

                      {/* Underground Colliery, Geology & LiDAR Terrain Relief */}
                      <div className="space-y-2 pt-2 border-t border-border-hairline">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-brick">
                          <Pickaxe className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Underground Colliery, Geology &amp; LiDAR Terrain Relief</span>
                        </div>
                        {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
                        <div
                          className="flex flex-wrap gap-1.5"
                          role="group"
                          aria-label="Geology, mining, and LiDAR terrain relief overlays"
                        >
                          {GEOLOGY_WMS_OVERLAYS.map((overlay) => {
                            const enabled = activeWmsIds.includes(overlay.id);
                            return (
                              <button
                                key={overlay.id}
                                type="button"
                                aria-pressed={enabled}
                                onClick={() => onToggleWms(overlay.id)}
                                title={overlay.description}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                  enabled
                                    ? 'bg-blue-brick text-white border-blue-brick'
                                    : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                                }`}
                              >
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
                                  style={{ backgroundColor: overlay.legendColor }}
                                  aria-hidden="true"
                                />
                                <span>{overlay.shortLabel}</span>
                              </button>
                            );
                          })}

                          {ARCGIS_GEOJSON_OVERLAYS.map((overlay) => {
                            const enabled = activeWmsIds.includes(overlay.id);
                            return (
                              <button
                                key={overlay.id}
                                type="button"
                                aria-pressed={enabled}
                                onClick={() => onToggleWms(overlay.id)}
                                title={overlay.description}
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                                  enabled
                                    ? 'bg-blue-brick text-white border-blue-brick'
                                    : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                                }`}
                              >
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
                                  style={{ backgroundColor: overlay.legendColor }}
                                  aria-hidden="true"
                                />
                                <span>{overlay.shortLabel}</span>
                              </button>
                            );
                          })}

                          <button
                            type="button"
                            aria-pressed={showTerraceOutline}
                            onClick={() => setShowTerraceOutline((prev) => !prev)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                              showTerraceOutline
                                ? 'bg-potteries-brick text-white border-potteries-brick'
                                : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                            }`}
                          >
                            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Trent Terrace Footprint (21+20 Bays)</span>
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5 text-xs pt-0.5">
                          <button
                            type="button"
                            onClick={() => openPlateByFilename('coal_mine_entries_2026.png')}
                            className="inline-flex items-center min-h-[36px] sm:min-h-[32px] px-2 py-1 rounded text-potteries-brick hover:bg-potteries-brick/10 hover:underline font-medium cursor-pointer"
                          >
                            View 2026 Mining Remediation Authority Mine Entries Plate
                          </button>
                          <span aria-hidden="true" className="text-ink-secondary">
                            ·
                          </span>
                          <button
                            type="button"
                            onClick={() => openPlateByFilename('coal_shallow_workings_2026.png')}
                            className="inline-flex items-center min-h-[36px] sm:min-h-[32px] px-2 py-1 rounded text-potteries-brick hover:bg-potteries-brick/10 hover:underline font-medium cursor-pointer"
                          >
                            View 2026 Shallow Workings Plate
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </aside>
            </>
          )}
        </div>
      )}
    </section>
  );
});
