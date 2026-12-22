import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  LinkHorizontal,
  List,
  RotateCcw,
  TriangleExclamationPoint,
  X,
} from 'lucide-react';
import { memo, type ReactNode, useRef, useState } from 'react';
import type { WalkingAdventureId } from '../../data/localStories';
import type {
  BgsBoreholeRecord,
  GuidedTour,
  LocalMapPlate,
  MapComparisonLayerId,
  MapLandmark,
  StatutoryHeritageRecord,
} from '../../data/mapData';
import type { CanonicalWmsId } from '../../data/mapRegistry';
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import {
  DISCLOSURE_REVEAL_CLASS,
  getRotatingChevronClass,
  MOBILE_DOCKED_SHEET_CLASS,
  MOBILE_SHEET_SCRIM_CLASS,
} from '../../utils/overlayPrimitives';
import type { ComparisonMode, SpyglassLensCoords } from '../../utils/splitClip';
import { SIMPLE_MAP_THEMES } from './HistoricMapToolbar';
import {
  ComparisonLayerOptions,
  LiveMapOverlaysDisclosure,
  TimeTravelFadeSlider,
} from './HistoricMapWidgets';
import type { MeasureMode, PinFilter } from './mapLeafletIcons';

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
  tileMode,
  setTileMode,
  activeWmsIds,
  onToggleWms,
  setLiveStatus,
  copiedMapLink,
  copyMapLinkFailed,
  onCopyMapLink,
  filteredLandmarks,
  directoryContent,
}: MobileMapToolsDrawerProps) {
  const [directoryOpen, setDirectoryOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  useBodyScrollLock(open);
  useFocusTrap({ active: open, containerRef: drawerRef });

  if (!open) return null;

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
        className={`${MOBILE_DOCKED_SHEET_CLASS} md:hidden max-h-[min(78dvh,calc(100dvh-6.5rem))] overflow-y-auto overscroll-contain bg-card-surface border border-control-border px-4 pb-5 pt-0 space-y-4`}
      >
        {/* Sticky Drawer Header */}
        <div className="sticky top-0 z-10 -mx-4 px-4 pt-3 pb-2.5 bg-card-surface border-b border-border-hairline flex items-center justify-between gap-2">
          <h2
            id="mobile-map-tools-drawer-title"
            className="font-serif text-base font-bold text-ink-primary m-0"
          >
            Historic Eras &amp; Map Tools
          </h2>
          <div className="flex items-center gap-1.5">
            {activeLayerFilterCount > 0 && (
              <button
                type="button"
                onClick={onResetAllLayersAndFilters}
                className="inline-flex items-center px-2.5 py-1 min-h-[44px] rounded-lg text-xs font-semibold text-potteries-brick hover:bg-paper-bg cursor-pointer"
              >
                Reset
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

        {/* 1. Compare Historic & Modern Maps */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-ink-secondary">Compare historic maps</p>

          {/* biome-ignore lint/a11y/useSemanticElements: segmented toggle uses ARIA group instead of fieldset */}
          <div
            role="group"
            aria-label="Time-travel comparison mode"
            className="grid grid-cols-2 p-0.5 rounded-full bg-surface-muted border border-control-border"
          >
            {(
              [
                { id: 'fade', label: 'Fade', ariaLabel: 'Fade Slider' },
                { id: 'spyglass', label: 'Spyglass', ariaLabel: 'Spyglass Lens' },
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
                    ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                    : 'text-ink-primary hover:bg-card-surface/70'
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
                        ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                        : 'text-ink-primary hover:bg-card-surface/70'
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
                Era:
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
              className="col-start-2 row-start-1 row-span-2 self-stretch inline-flex items-center justify-center px-2.5 min-w-[44px] rounded-lg bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted cursor-pointer"
            >
              <ArrowLeftRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <div className="col-start-1 row-start-2 flex items-center gap-1.5 min-w-0">
              <label
                htmlFor="mobile-historic-base-select"
                className="w-14 text-xs font-semibold text-ink-secondary shrink-0"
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
                      ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                      : 'bg-paper-bg text-ink-primary border-control-border'
                  }`}
                >
                  {sheet.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 2. Pin Theme Filters */}
        <div className="space-y-2 pt-3 border-t border-border-hairline">
          <p className="text-xs font-semibold text-ink-secondary">Filter map places</p>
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
                      ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick shadow-card'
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

        {/* 3. Live Overlays (Collapsible) */}
        <LiveMapOverlaysDisclosure
          idPrefix="mobile"
          activeWmsIds={activeWmsIds}
          onToggleWms={onToggleWms}
          setLiveStatus={setLiveStatus}
          tileMode={tileMode}
          variant="mobile"
        />

        {/* 4. Map Utilities */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-border-hairline">
          <div className="flex gap-1.5">
            <button
              type="button"
              aria-pressed={tileMode === 'live'}
              onClick={() => setTileMode('live')}
              className={`px-2.5 py-1.5 min-h-[40px] rounded-lg text-xs font-semibold border cursor-pointer ${
                tileMode === 'live'
                  ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                  : 'bg-paper-bg text-ink-secondary border-control-border'
              }`}
            >
              Live Tiles
            </button>
            <button
              type="button"
              aria-pressed={tileMode === 'local'}
              onClick={() => setTileMode('local')}
              className={`px-2.5 py-1.5 min-h-[40px] rounded-lg text-xs font-semibold border cursor-pointer ${
                tileMode === 'local'
                  ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                  : 'bg-paper-bg text-ink-secondary border-control-border'
              }`}
            >
              Offline Scans
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onRecenter();
                onClose();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-lg bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Recenter</span>
            </button>
            <button
              type="button"
              onClick={() => void onCopyMapLink()}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[40px] rounded-lg text-xs font-semibold border cursor-pointer ${
                copiedMapLink
                  ? 'bg-[#2B593F] text-white border-[#2B593F]'
                  : copyMapLinkFailed
                    ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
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
              <span>{copiedMapLink ? 'Copied' : copyMapLinkFailed ? 'Failed' : 'Share'}</span>
            </button>
          </div>
        </div>

        {/* 4. Directory List */}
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
              <span>Browse all places ({filteredLandmarks.length})</span>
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
