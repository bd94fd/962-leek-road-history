import {
  ArrowLeftRight,
  Camera,
  Check,
  ChevronDown,
  ExternalLink,
  Layers,
  LinkHorizontal,
  List,
  Navigation,
  Pickaxe,
  Printer,
  RotateCcw,
  Ruler,
  TriangleExclamationPoint,
  X,
} from 'lucide-react';
import { memo, type ReactNode, useRef, useState } from 'react';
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
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useFocusTrap } from '../../hooks/useFocusTrap';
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
import { SIMPLE_MAP_THEMES } from './HistoricMapToolbar';
import {
  ComparisonLayerOptions,
  SpatialExportButtons,
  TimeTravelFadeSlider,
} from './HistoricMapWidgets';
import {
  ADVENTURE_STOP_COUNTS,
  type MeasureMode,
  PIN_FILTER_COUNTS,
  PIN_FILTERS,
  type PinFilter,
} from './mapLeafletIcons';

interface MobileMapToolsDrawerProps {
  open: boolean;
  onClose: () => void;
  activeLayerFilterCount: number;
  onResetAllLayersAndFilters: () => void;
  pinFilter: PinFilter;
  setPinFilter: (filter: PinFilter) => void;
  selectedTrailId: WalkingAdventureId | null;
  onSelectTrailFilter: (trailId: WalkingAdventureId | null) => void;
  onSelectTrail?: (trailId: WalkingAdventureId | null) => void;
  tourActive: boolean;
  activeTour: GuidedTour;
  onToggleTour: () => void;
  onRecenter: () => void;
  comparisonMode: ComparisonMode;
  onSelectComparisonMode: (mode: ComparisonMode) => void;
  historicOpacity: number;
  activeBaseBadgeLabel: string;
  activeHistoricOverlayLabel: string;
  activeHistoricOverlayShortLabel: string;
  activeHistoricOverlayEra: string;
  onPreviewOpacity: (next: number) => void;
  onCommitOpacity: (next: number) => void;
  spyglassPresets: ReadonlyArray<{ id: string; label: string; radius: number }>;
  spyglassLens: SpyglassLensCoords;
  onSelectSpyglassPreset: (radius: number) => void;
  historicLayerId: MapComparisonLayerId;
  setHistoricLayerId: (id: MapComparisonLayerId) => void;
  baseLayerId: MapComparisonLayerId;
  setBaseLayerId: (id: MapComparisonLayerId) => void;
  onSwapComparisonLayers: () => void;
  activeExclusivePlate: LocalMapPlate | null;
  activePlateSheetIndex: number;
  onSelectPlateSheetIndex: (index: number) => void;
  showAerialViews: boolean;
  setShowAerialViews: (updater: (prev: boolean) => boolean) => void;
  researchToolsOpen: boolean;
  setResearchToolsOpen: (updater: (prev: boolean) => boolean) => void;
  tileMode: 'live' | 'local';
  setTileMode: (mode: 'live' | 'local') => void;
  showBoreholes: boolean;
  setShowBoreholes: (updater: (prev: boolean) => boolean) => void;
  showStatutoryHeritage: boolean;
  setShowStatutoryHeritage: (updater: (prev: boolean) => boolean) => void;
  measureMode: MeasureMode;
  setMeasureMode: (mode: MeasureMode) => void;
  setMeasurePoints: (pts: []) => void;
  activeWmsIds: readonly CanonicalWmsId[];
  onToggleWms: (id: CanonicalWmsId) => void;
  showTerraceOutline: boolean;
  setShowTerraceOutline: (updater: (prev: boolean) => boolean) => void;
  openPlateByFilename: (filename: string) => void;
  setLiveStatus: (status: string) => void;
  copiedMapLink: boolean;
  copyMapLinkFailed: boolean;
  onCopyMapLink: () => Promise<void>;
  onPrintMap?: () => void;
  isPreparingPrint?: boolean;
  filteredLandmarks: readonly MapLandmark[];
  filteredBoreholes: readonly BgsBoreholeRecord[];
  filteredStatutoryHeritage: readonly StatutoryHeritageRecord[];
  liveCenter: { lat: number; lng: number } | null;
  liveZoom?: number;
  directoryContent: ReactNode;
}

export const MobileMapToolsDrawer = memo(function MobileMapToolsDrawer({
  open,
  onClose,
  activeLayerFilterCount,
  onResetAllLayersAndFilters,
  pinFilter,
  setPinFilter,
  selectedTrailId,
  onSelectTrailFilter,
  onSelectTrail,
  tourActive,
  activeTour,
  onToggleTour,
  onRecenter,
  comparisonMode,
  onSelectComparisonMode,
  historicOpacity,
  activeBaseBadgeLabel,
  activeHistoricOverlayLabel,
  activeHistoricOverlayShortLabel,
  activeHistoricOverlayEra,
  onPreviewOpacity,
  onCommitOpacity,
  spyglassPresets,
  spyglassLens,
  onSelectSpyglassPreset,
  historicLayerId,
  setHistoricLayerId,
  baseLayerId,
  setBaseLayerId,
  onSwapComparisonLayers,
  activeExclusivePlate,
  activePlateSheetIndex,
  onSelectPlateSheetIndex,
  showAerialViews,
  setShowAerialViews,
  researchToolsOpen,
  setResearchToolsOpen,
  tileMode,
  setTileMode,
  showBoreholes,
  setShowBoreholes,
  showStatutoryHeritage,
  setShowStatutoryHeritage,
  measureMode,
  setMeasureMode,
  setMeasurePoints,
  activeWmsIds,
  onToggleWms,
  showTerraceOutline,
  setShowTerraceOutline,
  openPlateByFilename,
  setLiveStatus,
  copiedMapLink,
  copyMapLinkFailed,
  onCopyMapLink,
  onPrintMap,
  isPreparingPrint = false,
  filteredLandmarks,
  filteredBoreholes,
  filteredStatutoryHeritage,
  liveCenter,
  liveZoom,
  directoryContent,
}: MobileMapToolsDrawerProps) {
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useBodyScrollLock(open);
  useFocusTrap({ active: open, containerRef: drawerRef });

  if (!open) return null;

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

  return (
    <>
      <div
        data-testid="mobile-map-tools-backdrop"
        aria-hidden="true"
        onClick={onClose}
        className={`${MOBILE_SHEET_SCRIM_CLASS} md:hidden`}
      />
      <div
        ref={drawerRef}
        id="historic-map-mobile-tools-drawer"
        data-testid="mobile-map-tools-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mobile-map-tools-drawer-title"
        className={`${MOBILE_DOCKED_SHEET_CLASS} md:hidden max-h-[min(78dvh,calc(100dvh-6.5rem))] overflow-y-auto overscroll-contain bg-white border border-control-border px-4 pb-5 pt-0 space-y-4`}
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 -mx-4 px-4 pt-3 pb-2.5 bg-white border-b border-border-hairline flex items-center justify-between gap-2">
          <h2 id="mobile-map-tools-drawer-title" className="text-sm font-bold text-ink-primary m-0">
            More map tools
          </h2>
          <div className="flex items-center gap-1.5">
            {activeLayerFilterCount > 0 && (
              <button
                type="button"
                onClick={onResetAllLayersAndFilters}
                className="inline-flex items-center px-2.5 py-1 min-h-[44px] rounded-lg text-xs font-semibold text-potteries-brick hover:bg-paper-bg cursor-pointer"
              >
                Reset all
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close map tools"
              className="inline-flex items-center gap-1 px-3 py-1 min-h-[44px] rounded-lg text-xs font-semibold text-ink-primary bg-surface-muted hover:bg-border-hairline cursor-pointer"
            >
              <span>Done</span>
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 1. Pin Theme Filters */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-ink-secondary">Filter map pins</p>
          {/* biome-ignore lint/a11y/useSemanticElements: button filter group uses ARIA group instead of fieldset */}
          <div
            role="group"
            aria-label="Filter map pins by local theme"
            className="flex flex-wrap gap-1.5"
          >
            {SIMPLE_MAP_THEMES.map((theme) => {
              const active = pinFilter === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    if (selectedTrailId) {
                      onSelectTrailFilter(null);
                      onSelectTrail?.(null);
                    }
                    setPinFilter(theme.id);
                    setLiveStatus(`Map filter: ${theme.label}.`);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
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
        </div>

        {/* 2. Walking Trails & Guided Era Tour */}
        <div className="space-y-2 pt-3 border-t border-border-hairline">
          <p className="text-xs font-semibold text-ink-secondary">Walking trails &amp; tours</p>
          {/* biome-ignore lint/a11y/useSemanticElements: flex button toggle group uses ARIA group instead of fieldset */}
          <div role="group" aria-label="Walking trail routes" className="flex flex-wrap gap-1.5">
            <button
              type="button"
              aria-pressed={selectedTrailId === null}
              onClick={() => onSelectTrailFilter(null)}
              className={`inline-flex items-center gap-1 px-3 py-1.5 min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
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
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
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

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              aria-pressed={tourActive}
              onClick={() => {
                onToggleTour();
                onClose();
              }}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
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
              type="button"
              onClick={() => {
                onRecenter();
                onClose();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Center on 962</span>
            </button>
          </div>
        </div>

        {/* 3. Compare Historic & Modern Maps */}
        <div className="space-y-2.5 pt-3 border-t border-border-hairline">
          <p className="text-xs font-semibold text-ink-secondary">Compare historic maps</p>

          {/* biome-ignore lint/a11y/useSemanticElements: segmented toggle uses ARIA group instead of fieldset */}
          <div
            role="group"
            aria-label="Time-travel comparison mode"
            className="grid grid-cols-4 p-0.5 rounded-full bg-surface-muted border border-control-border"
          >
            {(
              [
                { id: 'fade', label: 'Fade', ariaLabel: 'Fade Slider' },
                { id: 'split', label: 'Split', ariaLabel: 'Split Curtain' },
                { id: 'spyglass', label: 'Spyglass', ariaLabel: 'Spyglass Lens' },
                { id: 'side-by-side', label: 'Dual', ariaLabel: 'Side-by-Side Dual Panes' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={item.ariaLabel}
                aria-pressed={comparisonMode === item.id}
                onClick={() => {
                  onSelectComparisonMode(item.id);
                  if (item.id !== 'fade') {
                    onClose();
                  }
                }}
                className={`px-2 py-1.5 min-h-[40px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  comparisonMode === item.id
                    ? 'bg-potteries-brick text-white shadow-card'
                    : 'text-ink-primary hover:bg-white/70'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {comparisonMode === 'fade' && (
            <TimeTravelFadeSlider
              committedOpacity={historicOpacity}
              activeBaseBadgeLabel={activeBaseBadgeLabel}
              activeHistoricOverlayLabel={activeHistoricOverlayLabel}
              activeHistoricOverlayShortLabel={activeHistoricOverlayShortLabel}
              activeHistoricOverlayEra={activeHistoricOverlayEra}
              onPreviewOpacity={onPreviewOpacity}
              onCommitOpacity={onCommitOpacity}
            />
          )}

          {comparisonMode === 'spyglass' && (
            /* biome-ignore lint/a11y/useSemanticElements: compact preset buttons use ARIA group */
            <div
              role="group"
              aria-label="Spyglass lens size"
              className="inline-flex items-center gap-0.5 p-0.5 rounded-full bg-surface-muted border border-control-border"
            >
              {spyglassPresets.map((preset) => {
                const active = Math.abs(spyglassLens.radius - preset.radius) <= 10;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    aria-label={`${preset.label} spyglass lens (${preset.radius}px radius)`}
                    onClick={() => onSelectSpyglassPreset(preset.radius)}
                    className={`px-3 py-1 min-h-[40px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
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
          )}

          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-1.5">
            <div className="col-start-1 row-start-1 flex items-center gap-1.5 min-w-0">
              <label
                htmlFor="mobile-historic-os-select"
                className="w-14 text-xs font-semibold text-potteries-brick shrink-0"
              >
                Overlay:
              </label>
              <select
                id="mobile-historic-os-select"
                value={historicLayerId}
                onChange={(e) => setHistoricLayerId(e.target.value as MapComparisonLayerId)}
                className="w-full min-w-0 px-2 py-1.5 min-h-[40px] rounded-lg text-xs font-semibold bg-paper-bg text-ink-primary border border-control-border cursor-pointer truncate"
              >
                <ComparisonLayerOptions />
              </select>
            </div>
            <button
              type="button"
              onClick={onSwapComparisonLayers}
              aria-label="Swap comparison map layers"
              className="col-start-2 row-start-1 row-span-2 self-stretch inline-flex items-center justify-center px-2.5 min-w-[44px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <div className="col-start-1 row-start-2 flex items-center gap-1.5 min-w-0">
              <label
                htmlFor="mobile-historic-base-select"
                className="w-14 text-xs font-semibold text-blue-brick shrink-0"
              >
                Base:
              </label>
              <select
                id="mobile-historic-base-select"
                value={baseLayerId}
                onChange={(e) => setBaseLayerId(e.target.value as MapComparisonLayerId)}
                className="w-full min-w-0 px-2 py-1.5 min-h-[40px] rounded-lg text-xs font-semibold bg-paper-bg text-ink-primary border border-control-border cursor-pointer truncate"
              >
                <ComparisonLayerOptions />
              </select>
            </div>
          </div>

          {activeExclusivePlate?.sheets && activeExclusivePlate.sheets.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-semibold text-ink-secondary shrink-0">Archival Sheet:</span>
              {activeExclusivePlate.sheets.map((sheet, index) => (
                <button
                  key={sheet.imageFile}
                  type="button"
                  aria-pressed={index === activePlateSheetIndex}
                  onClick={() => onSelectPlateSheetIndex(index)}
                  className={`px-2.5 py-1 min-h-[40px] rounded-lg border text-xs font-semibold cursor-pointer ${
                    index === activePlateSheetIndex
                      ? 'bg-potteries-brick text-white border-potteries-brick'
                      : 'bg-paper-bg text-ink-primary border-control-border'
                  }`}
                >
                  {sheet.label}
                </button>
              ))}
            </div>
          )}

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
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
              showAerialViews
                ? 'bg-[#1F4E5F] text-white border-[#1F4E5F]'
                : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
            }`}
          >
            <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>1931–1937 Aerials ({HISTORIC_AERIAL_VIEWS.length})</span>
          </button>
        </div>

        {/* 4. Advanced Geology, Coal Seams, Heritage & Research Layers */}
        <div className="pt-3 border-t border-border-hairline">
          <button
            type="button"
            aria-expanded={researchToolsOpen}
            aria-controls="mobile-map-research-tools"
            onClick={() => setResearchToolsOpen((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 min-h-[44px] rounded-xl bg-paper-bg hover:bg-surface-muted border border-control-border text-xs font-semibold text-blue-brick cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Pickaxe className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Coal Seams, Boreholes &amp; Heritage Layers</span>
            </span>
            <ChevronDown
              className={getRotatingChevronClass(researchToolsOpen, 'w-4 h-4')}
              aria-hidden="true"
            />
          </button>

          {researchToolsOpen && (
            <div
              id="mobile-map-research-tools"
              className={`${DISCLOSURE_REVEAL_CLASS} mt-3 space-y-3`}
            >
              {/* All Pin Categories with Counts */}
              <div className="space-y-1.5">
                <span className="block text-xs font-semibold text-ink-secondary">
                  Pin Categories
                </span>
                {/* biome-ignore lint/a11y/useSemanticElements: category filter group uses ARIA group */}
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
                          if (selectedTrailId) {
                            onSelectTrailFilter(null);
                            onSelectTrail?.(null);
                          }
                          setPinFilter(filter);
                          setLiveStatus(
                            `Showing ${count} ${filter === 'All' ? 'map pins' : `${filter} pins`}.`
                          );
                        }}
                        className={`px-2.5 py-1 min-h-[36px] rounded-full text-xs font-medium border cursor-pointer ${
                          active
                            ? 'bg-potteries-brick text-white border-potteries-brick'
                            : 'bg-paper-bg text-ink-secondary border-control-border'
                        }`}
                      >
                        {filter} ({count})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Research Point Layers */}
              <div className="space-y-1.5 pt-2 border-t border-border-hairline">
                <span className="block text-xs font-semibold text-ink-secondary">
                  Boreholes &amp; Statutory Heritage
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    aria-pressed={showBoreholes}
                    onClick={() => setShowBoreholes((prev) => !prev)}
                    className={`px-3 py-1.5 min-h-[40px] rounded-lg text-xs font-semibold border cursor-pointer ${
                      showBoreholes
                        ? 'bg-[#2B593F] text-white border-[#2B593F]'
                        : 'bg-paper-bg text-ink-primary border-control-border'
                    }`}
                  >
                    Ground Boreholes ({BGS_BOREHOLES.length})
                  </button>
                  <button
                    type="button"
                    aria-pressed={showStatutoryHeritage}
                    onClick={() => setShowStatutoryHeritage((prev) => !prev)}
                    className={`px-3 py-1.5 min-h-[40px] rounded-lg text-xs font-semibold border cursor-pointer ${
                      showStatutoryHeritage
                        ? 'bg-[#6D28D9] text-white border-[#6D28D9]'
                        : 'bg-paper-bg text-ink-primary border-control-border'
                    }`}
                  >
                    Statutory Heritage ({STATUTORY_HERITAGE_RECORDS.length})
                  </button>
                </div>
              </div>

              {/* Underground Coal, Geology & LiDAR Overlays */}
              <div className="space-y-1.5 pt-2 border-t border-border-hairline">
                <span className="block text-xs font-semibold text-ink-secondary">
                  Underground Colliery, Geology &amp; LiDAR
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {GEOLOGY_WMS_OVERLAYS.map((overlay) => {
                    const enabled = activeWmsIds.includes(overlay.id);
                    return (
                      <button
                        key={overlay.id}
                        type="button"
                        aria-pressed={enabled}
                        onClick={() => onToggleWms(overlay.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-full text-xs font-medium border cursor-pointer ${
                          enabled
                            ? 'bg-blue-brick text-white border-blue-brick'
                            : 'bg-paper-bg text-ink-primary border-control-border'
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
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-full text-xs font-medium border cursor-pointer ${
                          enabled
                            ? 'bg-blue-brick text-white border-blue-brick'
                            : 'bg-paper-bg text-ink-primary border-control-border'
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
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-full text-xs font-medium border cursor-pointer ${
                      showTerraceOutline
                        ? 'bg-potteries-brick text-white border-potteries-brick'
                        : 'bg-paper-bg text-ink-primary border-control-border'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Trent Terrace Footprint</span>
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      openPlateByFilename('coal_mine_entries_2026.png');
                      onClose();
                    }}
                    className="min-h-[36px] text-potteries-brick hover:underline font-medium cursor-pointer"
                  >
                    2026 Mine Entries Plate
                  </button>
                  <span aria-hidden="true" className="text-ink-secondary">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      openPlateByFilename('coal_shallow_workings_2026.png');
                      onClose();
                    }}
                    className="min-h-[36px] text-potteries-brick hover:underline font-medium cursor-pointer"
                  >
                    2026 Shallow Workings Plate
                  </button>
                </div>
              </div>

              {/* Tile Source & Measure Tools */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border-hairline">
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    aria-pressed={tileMode === 'live'}
                    onClick={() => setTileMode('live')}
                    className={`px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border cursor-pointer ${
                      tileMode === 'live'
                        ? 'bg-blue-brick text-white border-blue-brick'
                        : 'bg-paper-bg text-ink-secondary border-control-border'
                    }`}
                  >
                    Live Tiles
                  </button>
                  <button
                    type="button"
                    aria-pressed={tileMode === 'local'}
                    onClick={() => setTileMode('local')}
                    className={`px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border cursor-pointer ${
                      tileMode === 'local'
                        ? 'bg-potteries-brick text-white border-potteries-brick'
                        : 'bg-paper-bg text-ink-secondary border-control-border'
                    }`}
                  >
                    Offline Scans
                  </button>
                </div>

                <div className="flex gap-1.5">
                  <button
                    type="button"
                    aria-pressed={measureMode === 'distance'}
                    onClick={() => {
                      const nextMode = measureMode === 'distance' ? 'off' : 'distance';
                      setMeasureMode(nextMode);
                      setMeasurePoints([]);
                      if (nextMode !== 'off') onClose();
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border cursor-pointer ${
                      measureMode === 'distance'
                        ? 'bg-potteries-brick text-white border-potteries-brick'
                        : 'bg-paper-bg text-blue-brick border-control-border'
                    }`}
                  >
                    <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Measure</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={measureMode === 'area'}
                    onClick={() => {
                      const nextMode = measureMode === 'area' ? 'off' : 'area';
                      setMeasureMode(nextMode);
                      setMeasurePoints([]);
                      if (nextMode !== 'off') onClose();
                    }}
                    className={`px-2.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border cursor-pointer ${
                      measureMode === 'area'
                        ? 'bg-potteries-brick text-white border-potteries-brick'
                        : 'bg-paper-bg text-blue-brick border-control-border'
                    }`}
                  >
                    Area
                  </button>
                </div>
              </div>

              {/* Share, Print & Spatial Export */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-border-hairline">
                <button
                  type="button"
                  onClick={() => void onCopyMapLink()}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border cursor-pointer ${
                    copiedMapLink
                      ? 'bg-[#2B593F] text-white border-[#2B593F]'
                      : copyMapLinkFailed
                        ? 'bg-potteries-brick text-white border-potteries-brick'
                        : 'bg-paper-bg text-ink-primary border-control-border'
                  }`}
                >
                  {copiedMapLink ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : copyMapLinkFailed ? (
                    <TriangleExclamationPoint className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <LinkHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>
                    {copiedMapLink
                      ? 'Copied Link'
                      : copyMapLinkFailed
                        ? 'Copy failed'
                        : 'Copy Link'}
                  </span>
                </button>
                {onPrintMap && (
                  <button
                    type="button"
                    disabled={isPreparingPrint}
                    onClick={() => {
                      onClose();
                      onPrintMap();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-ink-primary border border-control-border text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isPreparingPrint ? 'Preparing…' : 'Print'}</span>
                  </button>
                )}
                <SpatialExportButtons
                  disabled={totalExportableFeatures === 0}
                  gpxLabel="GPX"
                  geojsonLabel="GeoJSON"
                  kmlLabel="KML"
                  className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-ink-primary border border-control-border text-xs font-semibold cursor-pointer disabled:opacity-50"
                  iconClassName="w-3.5 h-3.5 shrink-0 text-ink-secondary"
                  onExportGpx={() => {
                    downloadTextFile(
                      sanitizeExportFilename('962-leek-road-landmarks', 'gpx'),
                      serializeLandmarksToGpx(filteredLandmarks, undefined, activeExportLayers),
                      'application/gpx+xml;charset=utf-8'
                    );
                  }}
                  onExportGeoJson={() => {
                    downloadTextFile(
                      sanitizeExportFilename('962-leek-road-landmarks', 'geojson'),
                      serializeLandmarksToGeoJson(filteredLandmarks, activeExportLayers),
                      'application/geo+json;charset=utf-8'
                    );
                  }}
                  onExportKml={() => {
                    downloadTextFile(
                      sanitizeExportFilename('962-leek-road-landmarks', 'kml'),
                      serializeLandmarksToKml(filteredLandmarks, undefined, activeExportLayers),
                      'application/vnd.google-earth.kml+xml;charset=utf-8'
                    );
                  }}
                />
                {activeWalkthroughSummary && (
                  <SpatialExportButtons
                    gpxLabel={`${walkthroughExportLabel} GPX`}
                    geojsonLabel={`${walkthroughExportLabel} GeoJSON`}
                    kmlLabel={`${walkthroughExportLabel} KML`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-ink-primary border border-control-border text-xs font-semibold cursor-pointer"
                    iconClassName="w-3.5 h-3.5 shrink-0 text-ink-secondary"
                    onExportGpx={() => {
                      downloadTextFile(
                        sanitizeExportFilename(activeWalkthroughSummary.title, 'gpx'),
                        serializeWalkthroughToGpx(activeWalkthroughSummary),
                        'application/gpx+xml;charset=utf-8'
                      );
                    }}
                    onExportGeoJson={() => {
                      downloadTextFile(
                        sanitizeExportFilename(activeWalkthroughSummary.title, 'geojson'),
                        serializeWalkthroughToGeoJson(activeWalkthroughSummary),
                        'application/geo+json;charset=utf-8'
                      );
                    }}
                    onExportKml={() => {
                      downloadTextFile(
                        sanitizeExportFilename(activeWalkthroughSummary.title, 'kml'),
                        serializeWalkthroughToKml(activeWalkthroughSummary),
                        'application/vnd.google-earth.kml+xml;charset=utf-8'
                      );
                    }}
                  />
                )}
                <a
                  href={nlsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-[#1F4E5F] border border-control-border text-xs font-semibold"
                >
                  <span>NLS Side-by-Side</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              </div>
            </div>
          )}
        </div>

        {/* 5. Directory Lists (Tucked Inside Drawer on Mobile) */}
        <div className="pt-3 border-t border-border-hairline">
          <button
            type="button"
            aria-expanded={directoryOpen}
            aria-controls="mobile-map-directories"
            onClick={() => setDirectoryOpen((prev) => !prev)}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 min-h-[44px] rounded-xl bg-paper-bg hover:bg-surface-muted border border-control-border text-xs font-semibold text-ink-primary cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <List className="w-4 h-4 shrink-0 text-potteries-brick" aria-hidden="true" />
              <span>Browse all places &amp; records ({filteredLandmarks.length})</span>
            </span>
            <ChevronDown
              className={getRotatingChevronClass(directoryOpen, 'w-4 h-4')}
              aria-hidden="true"
            />
          </button>

          {directoryOpen && (
            <div
              id="mobile-map-directories"
              className={`${DISCLOSURE_REVEAL_CLASS} mt-3 space-y-3`}
            >
              {directoryContent}
            </div>
          )}
        </div>
      </div>
    </>
  );
});
