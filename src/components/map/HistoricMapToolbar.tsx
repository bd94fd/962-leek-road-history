import {
  ArrowLeftRight,
  Check,
  ChevronDown,
  LinkHorizontal,
  RotateCcw,
  Search,
  SlidersHorizontal,
  TriangleExclamationPoint,
  X,
} from 'lucide-react';
import { type KeyboardEvent, memo, type RefObject } from 'react';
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
import { DISCLOSURE_REVEAL_CLASS, getRotatingChevronClass } from '../../utils/overlayPrimitives';
import type { ComparisonMode, SpyglassLensCoords } from '../../utils/splitClip';
import { HorizontalScrollStrip } from '../HorizontalScrollStrip';
import { ComparisonLayerOptions, TimeTravelFadeSlider } from './HistoricMapWidgets';
import { MAP_PIN_CATEGORY_COLORS, type MeasureMode, type PinFilter } from './mapLeafletIcons';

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

function formatEraButtonLabel(era: string): string {
  const cleaned = era.replace(/^c\.\s*/i, '').trim();
  if (!cleaned || /modern/i.test(cleaned)) return '1900 Map';
  if (/1888.*1913|1900/i.test(cleaned)) return '1900 Map';
  const rangeMatch = cleaned.match(/^(\d{4})\s*[–-]\s*(\d{4})$/);
  if (rangeMatch) {
    const startYear = Number(rangeMatch[1]);
    const endYear = Number(rangeMatch[2]);
    if (startYear % 10 === 0 && endYear === startYear + 9) {
      return `${startYear}s Map`;
    }
    return `${rangeMatch[1]}–${rangeMatch[2]} Map`;
  }
  return `${cleaned} Map`;
}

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
  comparisonBarRef,
  activeLayerFilterCount,
  onRecenter,
  copiedMapLink,
  copyMapLinkFailed,
  onCopyMapLink,
  historicLayerId,
  setHistoricLayerId,
  baseLayerId,
  setBaseLayerId,
  onSwapComparisonLayers,
  activeExclusivePlate,
  activePlateSheetIndex,
  onSelectPlateSheetIndex,
  pinFilter,
  onSelectThemeFilter,
  setLiveStatus,
  setHistoricOpacity,
  tileMode,
  setTileMode,
  moreToolsOpen,
  onToggleMoreTools,
  isMobileViewport = false,
}: HistoricMapToolbarProps) {
  const isShowingTodayOnly = comparisonMode === 'fade' && historicOpacity === 0;
  const eraButtonLabel = formatEraButtonLabel(activeHistoricOverlayEra);

  const handleSelectEraMap = () => {
    onSelectComparisonMode('fade');
    if (historicOpacity === 0) {
      setHistoricOpacity(85);
    }
    setLiveStatus(`Showing ${activeHistoricOverlayLabel} over today.`);
  };

  const handleSelectTodayMap = () => {
    onSelectComparisonMode('fade');
    setHistoricOpacity(0);
    setLiveStatus('Showing modern map of Bucknall and Leek Road.');
  };

  const handleToggleSpyglass = () => {
    if (comparisonMode === 'spyglass') {
      onSelectComparisonMode('fade');
      setLiveStatus('Exited spyglass lens mode.');
    } else {
      onSelectComparisonMode('spyglass');
      setLiveStatus(`Spyglass lens active: ${activeHistoricOverlayLabel} over today.`);
    }
  };

  if (isMobileViewport) {
    return (
      <section
        aria-label="Story-Year Map Controls"
        data-testid="mobile-map-toolbar"
        className="bg-card-surface rounded-2xl border border-border-hairline px-2 py-1.5 shadow-card relative z-30"
      >
        <div className="flex items-center justify-between gap-1.5">
          {/* Era Map vs Today Toggle */}
          {/* biome-ignore lint/a11y/useSemanticElements: segmented toggle uses ARIA group instead of fieldset */}
          <div
            role="group"
            aria-label="Historic era vs Today map view"
            className="inline-flex p-0.5 rounded-full bg-surface-muted border border-control-border shrink-0"
          >
            <button
              type="button"
              aria-pressed={!isShowingTodayOnly}
              onClick={handleSelectEraMap}
              className={`px-2.5 py-1.5 min-h-[44px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                !isShowingTodayOnly
                  ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                  : 'text-ink-primary hover:bg-card-surface/70'
              }`}
            >
              {eraButtonLabel}
            </button>
            <button
              type="button"
              aria-pressed={isShowingTodayOnly}
              onClick={handleSelectTodayMap}
              className={`px-2.5 py-1.5 min-h-[44px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                isShowingTodayOnly
                  ? 'bg-ink-primary text-scrim-espresso shadow-card'
                  : 'text-ink-primary hover:bg-card-surface/70'
              }`}
            >
              Today
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-pressed={comparisonMode === 'spyglass'}
              aria-label="Spyglass lens"
              onClick={handleToggleSpyglass}
              className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[44px] rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                comparisonMode === 'spyglass'
                  ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                  : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
              }`}
            >
              <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Spyglass</span>
            </button>

            <button
              type="button"
              aria-label={
                activeLayerFilterCount > 0
                  ? `Eras and fade controls (${activeLayerFilterCount} active)`
                  : 'Eras and fade controls'
              }
              aria-expanded={moreToolsOpen}
              aria-controls="historic-map-mobile-tools-drawer"
              onClick={onToggleMoreTools}
              className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 min-h-[44px] rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                moreToolsOpen
                  ? 'bg-ink-primary text-scrim-espresso border-ink-primary'
                  : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Eras</span>
              {activeLayerFilterCount > 0 && (
                <>
                  {' '}
                  <span
                    data-testid="more-tools-active-count"
                    className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-potteries-brick text-scrim-espresso text-xs font-mono-ref"
                  >
                    {activeLayerFilterCount}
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
                            ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                            : 'text-ink-primary hover:bg-card-surface/70'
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
                className="inline-flex items-center gap-1 px-2.5 min-h-[36px] rounded-full text-xs font-semibold bg-ink-primary text-scrim-espresso hover:bg-ink-primary/90 transition-colors cursor-pointer"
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
      aria-label="Story-Year Map Controls"
      className="bg-card-surface rounded-2xl border border-border-hairline px-3 sm:px-4 py-2.5 shadow-card relative z-30 space-y-2"
    >
      {/* Clean Top Row: Story-Year Map title, Era vs Today toggle, Spyglass, Era & Tools */}
      <HorizontalScrollStrip surfaceColor="#22201D" nudgeLabel="map controls">
        <div className="flex flex-nowrap sm:flex-wrap items-center justify-between gap-2 min-w-full w-max sm:w-full">
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-2 sm:gap-3 shrink-0">
            <h2 className="sr-only sm:not-sr-only font-serif text-lg font-bold text-ink-primary leading-tight whitespace-nowrap">
              Story-Year Map<span className="sr-only"> — Bucknall &amp; Hanley</span>
            </h2>

            {/* Era Map vs Today Toggle */}
            {/* biome-ignore lint/a11y/useSemanticElements: segmented toggle uses ARIA group instead of fieldset */}
            <div
              role="group"
              aria-label="Historic era vs Today map view"
              className="inline-flex p-0.5 rounded-full bg-surface-muted border border-control-border shrink-0"
            >
              <button
                type="button"
                aria-pressed={!isShowingTodayOnly}
                onClick={handleSelectEraMap}
                className={`px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  !isShowingTodayOnly
                    ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                    : 'text-ink-primary hover:bg-card-surface/70'
                }`}
              >
                {eraButtonLabel}
              </button>
              <button
                type="button"
                aria-pressed={isShowingTodayOnly}
                onClick={handleSelectTodayMap}
                className={`px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  isShowingTodayOnly
                    ? 'bg-ink-primary text-scrim-espresso shadow-card'
                    : 'text-ink-primary hover:bg-card-surface/70'
                }`}
              >
                Today
              </button>
            </div>
          </div>

          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              aria-pressed={comparisonMode === 'spyglass'}
              aria-label="Spyglass lens"
              onClick={handleToggleSpyglass}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                comparisonMode === 'spyglass'
                  ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                  : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
              }`}
            >
              <Search className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Spyglass</span>
            </button>

            <button
              type="button"
              aria-label={
                activeLayerFilterCount > 0
                  ? `Era & Fade (${activeLayerFilterCount} active)`
                  : 'Era & Fade'
              }
              aria-expanded={moreToolsOpen}
              aria-controls="historic-map-advanced-tools"
              onClick={onToggleMoreTools}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold whitespace-nowrap border transition-colors cursor-pointer ${
                moreToolsOpen
                  ? 'bg-ink-primary text-scrim-espresso border-ink-primary'
                  : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Era &amp; Fade</span>
              {activeLayerFilterCount > 0 && (
                <>
                  {' '}
                  <span
                    data-testid="more-tools-active-count"
                    className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-potteries-brick text-scrim-espresso text-xs font-mono-ref"
                  >
                    {activeLayerFilterCount}
                  </span>
                </>
              )}
              <ChevronDown className={getRotatingChevronClass(moreToolsOpen)} aria-hidden="true" />
            </button>
          </div>
        </div>
      </HorizontalScrollStrip>

      {/* Local Theme Pills */}
      <HorizontalScrollStrip
        activeKey={pinFilter}
        surfaceColor="#22201D"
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
                    ? 'bg-ink-primary text-scrim-espresso border-ink-primary shadow-card'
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

      {/* Expandable Era Picker, Fade Slider & Spyglass Tools */}
      {moreToolsOpen && (
        <div
          id="historic-map-advanced-tools"
          className={`${DISCLOSURE_REVEAL_CLASS} pt-2 border-t border-border-hairline space-y-2.5`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Left: Comparison Mode & Fade Slider / Spyglass Size */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0 flex-1">
              {/* biome-ignore lint/a11y/useSemanticElements: segmented toggle uses ARIA group instead of fieldset */}
              <div
                role="group"
                aria-label="Time-travel comparison mode"
                className="inline-flex p-0.5 rounded-full bg-surface-muted border border-control-border shrink-0"
              >
                <button
                  type="button"
                  aria-label="Fade Slider"
                  aria-pressed={comparisonMode === 'fade'}
                  onClick={() => onSelectComparisonMode('fade')}
                  className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    comparisonMode === 'fade'
                      ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                      : 'text-ink-primary hover:bg-card-surface/70'
                  }`}
                >
                  Fade
                </button>
                <button
                  type="button"
                  aria-label="Spyglass Lens"
                  aria-pressed={comparisonMode === 'spyglass'}
                  onClick={() => onSelectComparisonMode('spyglass')}
                  className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    comparisonMode === 'spyglass'
                      ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                      : 'text-ink-primary hover:bg-card-surface/70'
                  }`}
                >
                  Spyglass
                </button>
                <button
                  type="button"
                  aria-label="Split Curtain"
                  aria-pressed={comparisonMode === 'split'}
                  onClick={() => onSelectComparisonMode('split')}
                  className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    comparisonMode === 'split'
                      ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                      : 'text-ink-primary hover:bg-card-surface/70'
                  }`}
                >
                  Split
                </button>
                <button
                  type="button"
                  aria-label="Side-by-Side Dual Panes"
                  aria-pressed={comparisonMode === 'side-by-side'}
                  onClick={() => onSelectComparisonMode('side-by-side')}
                  className={`px-2.5 py-1 min-h-[32px] rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    comparisonMode === 'side-by-side'
                      ? 'bg-potteries-brick text-scrim-espresso shadow-card'
                      : 'text-ink-primary hover:bg-card-surface/70'
                  }`}
                >
                  Dual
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
                          className={`px-3 py-1 min-h-[32px] rounded-full text-xs font-semibold transition-colors cursor-pointer ${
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

            {/* Right: Tile Source, Recenter, Copy Link */}
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              {/* biome-ignore lint/a11y/useSemanticElements: compact tile mode toggle uses ARIA group */}
              <div
                className="inline-flex p-0.5 rounded-lg bg-surface-muted border border-control-border"
                role="group"
                aria-label="Map tile source mode"
              >
                <button
                  type="button"
                  aria-pressed={tileMode === 'live'}
                  onClick={() => setTileMode('live')}
                  className={`px-2 py-1 min-h-[32px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    tileMode === 'live'
                      ? 'bg-ink-primary text-scrim-espresso'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  Live
                </button>
                <button
                  type="button"
                  aria-pressed={tileMode === 'local'}
                  onClick={() => setTileMode('local')}
                  className={`px-2 py-1 min-h-[32px] rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    tileMode === 'local'
                      ? 'bg-potteries-brick text-scrim-espresso'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  Offline
                </button>
              </div>

              <button
                type="button"
                aria-label="Recenter map"
                onClick={onRecenter}
                className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Recenter</span>
              </button>

              <button
                type="button"
                onClick={() => void onCopyMapLink()}
                className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-lg border text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  copiedMapLink
                    ? 'bg-[#2B593F] text-white border-[#2B593F]'
                    : copyMapLinkFailed
                      ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                      : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                }`}
              >
                {copiedMapLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : copyMapLinkFailed ? (
                  <>
                    <TriangleExclamationPoint className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Failed</span>
                  </>
                ) : (
                  <>
                    <LinkHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Share View</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Historic Era & Base Map Selectors */}
          <div
            ref={comparisonBarRef}
            data-testid="map-dual-layer-bar"
            className="grid grid-cols-[minmax(0,1fr)_auto] sm:flex sm:flex-nowrap items-center gap-1.5 sm:gap-2 pt-1.5 border-t border-border-hairline"
          >
            <div className="col-start-1 row-start-1 sm:col-auto sm:row-auto flex items-center gap-1.5 min-w-0 sm:flex-1">
              <label
                htmlFor="historic-os-select"
                className="w-16 sm:w-auto text-xs font-semibold text-potteries-brick whitespace-nowrap shrink-0"
              >
                Historic Era:
              </label>
              <select
                id="historic-os-select"
                value={historicLayerId}
                onChange={(e) => setHistoricLayerId(e.target.value as MapComparisonLayerId)}
                className="w-full min-w-0 px-2 py-1 min-h-[36px] rounded-lg text-xs font-semibold bg-paper-bg text-ink-primary border border-control-border cursor-pointer truncate"
              >
                <ComparisonLayerOptions />
              </select>
            </div>

            <button
              type="button"
              onClick={onSwapComparisonLayers}
              aria-label="Swap comparison map layers"
              title="Swap historic overlay and base map layers"
              className="col-start-2 row-start-1 row-span-2 self-stretch sm:col-auto sm:row-auto sm:row-span-1 sm:self-auto inline-flex items-center justify-center gap-1 px-2.5 py-1 min-h-[36px] min-w-[36px] rounded-lg bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted text-xs font-semibold whitespace-nowrap cursor-pointer shrink-0"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden md:inline">Swap</span>
            </button>

            <div className="col-start-1 row-start-2 sm:col-auto sm:row-auto flex items-center gap-1.5 min-w-0 sm:flex-1">
              <label
                htmlFor="historic-base-select"
                className="w-16 sm:w-auto text-xs font-semibold text-ink-secondary whitespace-nowrap shrink-0"
              >
                Base Map:
              </label>
              <select
                id="historic-base-select"
                value={baseLayerId}
                onChange={(e) => setBaseLayerId(e.target.value as MapComparisonLayerId)}
                className="w-full min-w-0 px-2 py-1 min-h-[36px] rounded-lg text-xs font-semibold bg-paper-bg text-ink-primary border border-control-border cursor-pointer truncate"
              >
                <ComparisonLayerOptions />
              </select>
            </div>
          </div>

          {/* Multi-Sheet Local Plate Switcher (when applicable) */}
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
                      className={`px-2.5 py-1 min-h-[32px] rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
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
        </div>
      )}
    </section>
  );
});
