import { Check, ChevronDown, Copy, Download, Layers, MapPin, Pause, Volume2 } from 'lucide-react';
import {
  memo,
  type RefObject,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  useAudioTourActionsOptional,
  useAudioTourPlaybackOptional,
} from '../../contexts/audioTourTypes';
import {
  ARCGIS_GEOJSON_OVERLAYS,
  BASE_LAYERS,
  CORRIDOR_CENTER,
  GEOLOGY_WMS_OVERLAYS,
  HISTORIC_OVERLAYS,
} from '../../data/mapData';
import type { CanonicalWmsId } from '../../data/mapRegistry';
import { useActionMenu } from '../../hooks/useActionMenu';
import { useCopyFeedback } from '../../hooks/useCopyFeedback';
import {
  formatOsgbEastNorth,
  type ParsedCoordinateQuery,
  parseCoordinateQuery,
  wgs84ToOsgb36GridRef,
} from '../../utils/osgb';
import {
  DISCLOSURE_REVEAL_CLASS,
  DROPDOWN_MENU_SURFACE_CLASS,
  getRotatingChevronClass,
} from '../../utils/overlayPrimitives';
import { CopyActionButton } from '../CopyActionButton';

export function ComparisonLayerOptions() {
  return (
    <>
      <optgroup label="Historic Maps">
        {HISTORIC_OVERLAYS.map((layer) => (
          <option key={layer.id} value={layer.id}>
            {layer.label}
          </option>
        ))}
      </optgroup>
      <optgroup label="Modern Maps">
        {BASE_LAYERS.map((layer) => (
          <option key={layer.id} value={layer.id}>
            {layer.label}
          </option>
        ))}
      </optgroup>
    </>
  );
}

export function MeasureExportMenu({
  onExportGpx,
  onExportGeoJson,
  onExportKml,
}: {
  onExportGpx: () => void;
  onExportGeoJson: () => void;
  onExportKml?: () => void;
}) {
  const {
    open,
    closeMenu,
    toggleMenu,
    containerRef,
    menuRef,
    triggerRef,
    handleTriggerKeyDown,
    handleMenuKeyDown,
  } = useActionMenu();

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls="measure-export-menu"
        onClick={toggleMenu}
        onKeyDown={handleTriggerKeyDown}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-card-surface border border-control-border text-blue-brick hover:bg-surface-muted font-semibold cursor-pointer"
      >
        <Download className="w-3 h-3" aria-hidden="true" />
        <span>Export</span>
        <ChevronDown className={getRotatingChevronClass(open, 'w-3 h-3')} aria-hidden="true" />
      </button>
      {open && (
        <div
          ref={menuRef}
          id="measure-export-menu"
          role="menu"
          aria-label="Export measurement"
          onKeyDown={handleMenuKeyDown}
          className={`${DROPDOWN_MENU_SURFACE_CLASS} absolute right-0 top-full mt-1 w-40 p-1 space-y-0.5 z-50`}
        >
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              onExportGpx();
              closeMenu(false);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 min-h-[32px] rounded text-xs font-semibold text-ink-primary hover:bg-paper-bg cursor-pointer"
          >
            <Download className="w-3 h-3 shrink-0 text-ink-secondary" aria-hidden="true" />
            <span>Export GPX</span>
          </button>
          <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              onExportGeoJson();
              closeMenu(false);
            }}
            className="w-full flex items-center gap-2 px-2.5 py-1.5 min-h-[32px] rounded text-xs font-semibold text-ink-primary hover:bg-paper-bg cursor-pointer"
          >
            <Download className="w-3 h-3 shrink-0 text-ink-secondary" aria-hidden="true" />
            <span>Export GeoJSON</span>
          </button>
          {onExportKml && (
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                onExportKml();
                closeMenu(false);
              }}
              className="w-full flex items-center gap-2 px-2.5 py-1.5 min-h-[32px] rounded text-xs font-semibold text-ink-primary hover:bg-paper-bg cursor-pointer"
            >
              <Download className="w-3 h-3 shrink-0 text-ink-secondary" aria-hidden="true" />
              <span>Export KML</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export function GuidedTourStopAudioButton({
  activeTourId,
  activeTourStopId,
}: {
  activeTourId: string;
  activeTourStopId: string;
}) {
  const audioPlayback = useAudioTourPlaybackOptional();
  const audioActions = useAudioTourActionsOptional();

  if (!audioActions?.speechAvailable || !audioPlayback) return null;

  const isThisStopMatched =
    audioPlayback.activeGuidedStop?.tourId === activeTourId &&
    audioPlayback.activeGuidedStop?.stopId === activeTourStopId;
  const isThisStopPlaying = isThisStopMatched && audioPlayback.isPlaying && !audioPlayback.isPaused;
  const isThisStopActive = isThisStopMatched && audioPlayback.isPlaying;

  return (
    <button
      type="button"
      data-testid="guided-tour-listen-btn"
      aria-pressed={isThisStopActive}
      onClick={() => {
        if (isThisStopActive) {
          audioActions.toggleMiniPlayPause();
          return;
        }
        audioActions.setAutoAdvance(true);
        void audioActions.playGuidedStop(activeTourId, activeTourStopId);
      }}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
        isThisStopActive
          ? 'bg-ink-primary text-scrim-espresso hover:bg-potteries-brick'
          : 'bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover'
      }`}
    >
      {isThisStopPlaying ? (
        <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      <span>
        {isThisStopPlaying ? 'Pause Audio' : isThisStopActive ? 'Resume Audio' : 'Listen'}
      </span>
    </button>
  );
}

export interface LiveOsgbReadoutHandle {
  setCoords: (lat: number, lon: number) => void;
}

export const LiveOsgbReadout = memo(function LiveOsgbReadout({
  readoutRef,
  onJumpToCoordinate,
}: {
  readoutRef: RefObject<LiveOsgbReadoutHandle | null>;
  onJumpToCoordinate?: (parsed: ParsedCoordinateQuery) => void;
}) {
  const [coords, setCoords] = useState<{ lat: number; lon: number }>({
    lat: CORRIDOR_CENTER.lat,
    lon: CORRIDOR_CENTER.lon,
  });
  const coordsRef = useRef(coords);
  coordsRef.current = coords;
  const {
    copied: copiedCoords,
    failed: copyCoordsFailed,
    copy: copyCoords,
  } = useCopyFeedback({
    successDurationMs: 1800,
    failureDurationMs: 2200,
  });
  const [gotoOpen, setGotoOpen] = useState(false);
  const [gotoInput, setGotoInput] = useState('');
  const [gotoError, setGotoError] = useState<string | null>(null);

  useImperativeHandle(
    readoutRef,
    () => ({
      setCoords: (lat: number, lon: number) => {
        coordsRef.current = { lat, lon };
        setCoords({ lat, lon });
      },
    }),
    []
  );

  const gridRef = wgs84ToOsgb36GridRef(coords.lat, coords.lon, 8) ?? CORRIDOR_CENTER.gridRef;
  const eastNorth = formatOsgbEastNorth(coords.lat, coords.lon);

  const handleSubmitGoto = () => {
    const parsed = parseCoordinateQuery(gotoInput);
    if (!parsed) {
      setGotoError(
        'Enter an OS grid ref (SJ 906 471), Easting/Northing (389824, 347714), or lat, lon.'
      );
      return;
    }
    setGotoError(null);
    setGotoOpen(false);
    setGotoInput('');
    onJumpToCoordinate?.(parsed);
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 font-mono-ref text-xs bg-card-surface px-2 py-0.5 rounded border border-border-hairline text-blue-brick">
      <span data-testid="live-osgb-readout">
        OS Grid: <strong>{gridRef}</strong>
      </span>
      {eastNorth && (
        <>
          <span className="text-ink-secondary hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span data-testid="live-osgb-eastnorth" className="hidden sm:inline tabular-nums">
            {eastNorth}
          </span>
        </>
      )}
      <span className="text-ink-secondary" aria-hidden="true">
        ·
      </span>
      <span className="tabular-nums">
        {coords.lat.toFixed(5)}, {coords.lon.toFixed(5)}
      </span>
      <CopyActionButton
        copied={copiedCoords}
        copyFailed={copyCoordsFailed}
        idleLabel="Copy"
        idleContext="National Grid reference and coordinates"
        copiedContext="National Grid reference and coordinates"
        failedContext="National Grid reference and coordinates"
        idleIcon={<Copy className="w-3 h-3" aria-hidden="true" />}
        copiedIcon={<Check className="w-3 h-3 text-[#2B593F]" aria-hidden="true" />}
        onClick={() => {
          const latest = coordsRef.current;
          const grid = wgs84ToOsgb36GridRef(latest.lat, latest.lon, 8) ?? CORRIDOR_CENTER.gridRef;
          const en = formatOsgbEastNorth(latest.lat, latest.lon);
          const text = en
            ? `${grid} · ${en} (${latest.lat.toFixed(5)}, ${latest.lon.toFixed(5)})`
            : `${grid} (${latest.lat.toFixed(5)}, ${latest.lon.toFixed(5)})`;
          void copyCoords(text);
        }}
        className="inline-flex items-center gap-0.5 min-h-[32px] sm:min-h-[28px] px-2 sm:px-1.5 py-0.5 rounded bg-paper-bg hover:bg-surface-muted text-blue-brick cursor-pointer"
      />
      {onJumpToCoordinate && (
        <button
          type="button"
          aria-expanded={gotoOpen}
          onClick={() => {
            setGotoOpen((prev) => !prev);
            setGotoError(null);
          }}
          className="print-hidden inline-flex items-center gap-0.5 min-h-[32px] sm:min-h-[28px] px-2 sm:px-1.5 py-0.5 rounded bg-paper-bg hover:bg-surface-muted text-potteries-brick font-semibold cursor-pointer"
        >
          <MapPin className="w-3 h-3" aria-hidden="true" />
          <span>Go to</span>
        </button>
      )}
      {gotoOpen && onJumpToCoordinate && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            handleSubmitGoto();
          }}
          className={`${DISCLOSURE_REVEAL_CLASS} print-hidden w-full flex flex-wrap items-center gap-1.5 pt-1 border-t border-border-hairline`}
        >
          <label htmlFor="osgb-goto-input" className="sr-only">
            OS grid reference or decimal coordinates
          </label>
          <input
            id="osgb-goto-input"
            type="text"
            value={gotoInput}
            onChange={(e) => {
              setGotoInput(e.target.value);
              if (gotoError) setGotoError(null);
            }}
            placeholder="SJ 906 471, 389824 347714, or 53.0265, -2.1527"
            className="flex-1 min-w-[170px] px-2 py-1 min-h-[34px] rounded bg-paper-bg border border-control-border text-xs text-ink-primary"
          />
          <button
            type="submit"
            className="px-2.5 py-1 min-h-[34px] rounded bg-potteries-brick text-scrim-espresso text-xs font-semibold hover:bg-potteries-brick-hover cursor-pointer"
          >
            Jump
          </button>
          {gotoError && (
            <span role="alert" className="w-full text-xs text-potteries-brick font-sans">
              {gotoError}
            </span>
          )}
        </form>
      )}
    </div>
  );
});

export const TimeTravelFadeSlider = memo(function TimeTravelFadeSlider({
  committedOpacity,
  activeBaseBadgeLabel,
  activeHistoricOverlayLabel,
  activeHistoricOverlayShortLabel,
  activeHistoricOverlayEra,
  onPreviewOpacity,
  onCommitOpacity,
}: {
  committedOpacity: number;
  activeBaseBadgeLabel: string;
  activeHistoricOverlayLabel: string;
  activeHistoricOverlayShortLabel: string;
  activeHistoricOverlayEra: string;
  onPreviewOpacity: (next: number) => void;
  onCommitOpacity: (next: number) => void;
}) {
  const [displayOpacity, setDisplayOpacity] = useState<number>(committedOpacity);
  const displayOpacityRef = useRef<number>(committedOpacity);
  displayOpacityRef.current = displayOpacity;
  const pendingCommitRef = useRef<number | null>(null);
  const commitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCommitTimer = useCallback(() => {
    if (commitTimerRef.current !== null) {
      clearTimeout(commitTimerRef.current);
      commitTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    clearCommitTimer();
    pendingCommitRef.current = null;
    displayOpacityRef.current = committedOpacity;
    setDisplayOpacity(committedOpacity);
  }, [committedOpacity, clearCommitTimer]);

  useEffect(() => clearCommitTimer, [clearCommitTimer]);

  const flushCommit = useCallback(() => {
    clearCommitTimer();
    if (pendingCommitRef.current !== null) {
      const valueToCommit = pendingCommitRef.current;
      pendingCommitRef.current = null;
      onCommitOpacity(valueToCommit);
    }
  }, [clearCommitTimer, onCommitOpacity]);

  const handleChange = (next: number) => {
    const prev = displayOpacityRef.current;
    displayOpacityRef.current = next;
    setDisplayOpacity(next);
    onPreviewOpacity(next);

    // Commit immediately when crossing between 0% and >0% so historic tile detach/reattach is instant
    if ((prev === 0 && next > 0) || (prev > 0 && next === 0)) {
      clearCommitTimer();
      pendingCommitRef.current = null;
      onCommitOpacity(next);
      return;
    }

    pendingCommitRef.current = next;
    clearCommitTimer();
    commitTimerRef.current = setTimeout(() => {
      commitTimerRef.current = null;
      if (pendingCommitRef.current !== null) {
        const valueToCommit = pendingCommitRef.current;
        pendingCommitRef.current = null;
        onCommitOpacity(valueToCommit);
      }
    }, 150);
  };

  return (
    <div className="flex items-center gap-2 min-w-0 sm:min-w-[260px] basis-full sm:basis-auto sm:flex-1 sm:max-w-[320px]">
      <label htmlFor="time-travel-slider" className="sr-only">
        Time-Travel Opacity ({activeBaseBadgeLabel} to {activeHistoricOverlayLabel})
      </label>
      <span className="text-xs font-semibold text-ink-secondary whitespace-nowrap shrink-0 max-w-[92px] truncate">
        {activeBaseBadgeLabel}
      </span>
      <input
        id="time-travel-slider"
        type="range"
        min={0}
        max={100}
        step={5}
        value={displayOpacity}
        onChange={(e) => handleChange(Number(e.target.value))}
        onPointerUp={flushCommit}
        onKeyUp={flushCommit}
        onBlur={flushCommit}
        aria-valuetext={`${displayOpacity}% ${activeHistoricOverlayShortLabel}, ${100 - displayOpacity}% ${activeBaseBadgeLabel}`}
        className="w-full min-w-[72px] min-h-[36px] sm:min-h-[32px] py-1 accent-potteries-brick cursor-pointer"
      />
      <span className="text-xs font-semibold text-ink-secondary whitespace-nowrap shrink-0 max-w-[92px] truncate">
        {activeHistoricOverlayEra}
      </span>
      <span className="text-xs font-bold text-potteries-brick tabular-nums w-8 text-right shrink-0">
        {displayOpacity}%
      </span>
    </div>
  );
});

interface LiveOverlayItem {
  readonly id: CanonicalWmsId;
  readonly shortLabel: string;
  readonly description: string;
  readonly legendColor: string;
}

const LIVE_OVERLAY_BY_ID: ReadonlyMap<CanonicalWmsId, LiveOverlayItem> = new Map([
  ...GEOLOGY_WMS_OVERLAYS.map((layer): readonly [CanonicalWmsId, LiveOverlayItem] => [
    layer.id,
    {
      id: layer.id,
      shortLabel: layer.shortLabel,
      description: layer.description,
      legendColor: layer.legendColor,
    },
  ]),
  ...ARCGIS_GEOJSON_OVERLAYS.map((layer): readonly [CanonicalWmsId, LiveOverlayItem] => [
    layer.id,
    {
      id: layer.id,
      shortLabel: layer.shortLabel,
      description: layer.description,
      legendColor: layer.legendColor,
    },
  ]),
]);

const LIVE_OVERLAY_GROUPS: ReadonlyArray<{
  readonly title: string;
  readonly ids: readonly CanonicalWmsId[];
}> = [
  {
    title: 'Coal & Geology',
    ids: [
      'coal-authority-dev-high-risk',
      'bgs-bedrock',
      'bgs-superficial',
      'bgs-linear',
      'bgs-artificial',
      'bgs-borehole-records',
    ],
  },
  {
    title: 'Terrain & Flood',
    ids: [
      'ea-lidar-dtm-1m-hillshade',
      'ea-lidar-dsm-1m-hillshade',
      'ea-flood-zones-2-3',
      'ea-surface-water-1in100',
      'ea-statutory-main-river',
      'ea-spatial-flood-defences',
    ],
  },
  {
    title: 'Heritage & Risk',
    ids: [
      'historic-england-nhle',
      'historic-england-conservation-areas',
      'historic-england-heritage-at-risk-2026',
      'ea-historic-landfill',
    ],
  },
];

export const LiveMapOverlaysDisclosure = memo(function LiveMapOverlaysDisclosure({
  idPrefix,
  activeWmsIds,
  onToggleWms,
  setLiveStatus,
  tileMode,
  variant = 'desktop',
}: {
  idPrefix: 'desktop' | 'mobile';
  activeWmsIds: readonly CanonicalWmsId[];
  onToggleWms: (id: CanonicalWmsId) => void;
  setLiveStatus: (status: string) => void;
  tileMode: 'live' | 'local';
  variant?: 'desktop' | 'mobile';
}) {
  const [open, setOpen] = useState(false);
  const panelId = `${idPrefix}-live-overlays-panel`;
  const isMobile = variant === 'mobile';
  const totalCount = LIVE_OVERLAY_BY_ID.size;

  return (
    <div
      className={
        isMobile
          ? 'pt-3 border-t border-border-hairline space-y-2'
          : 'pt-1.5 border-t border-border-hairline space-y-2'
      }
    >
      <button
        type="button"
        data-testid={`${idPrefix}-live-overlays-toggle`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((prev) => !prev)}
        className={`w-full flex items-center justify-between gap-2 px-3 rounded-xl bg-paper-bg hover:bg-surface-muted border border-control-border text-xs font-semibold text-ink-primary cursor-pointer transition-colors ${
          isMobile ? 'py-2.5 min-h-[44px]' : 'py-1.5 min-h-[36px]'
        }`}
      >
        <span className="inline-flex items-center gap-2 min-w-0">
          <Layers className="w-3.5 h-3.5 shrink-0 text-potteries-brick" aria-hidden="true" />
          <span>Live Overlays (Geology, Flood &amp; Heritage)</span>
          <span
            className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-semibold tabular-nums ${
              activeWmsIds.length > 0
                ? 'bg-potteries-brick text-scrim-espresso'
                : 'bg-surface-muted text-ink-secondary'
            }`}
          >
            {activeWmsIds.length > 0 ? `${activeWmsIds.length} active` : `${totalCount}`}
          </span>
        </span>
        <ChevronDown
          className={getRotatingChevronClass(open, 'w-4 h-4 shrink-0')}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id={panelId}
          data-testid={`${idPrefix}-live-overlays-panel`}
          className={`${DISCLOSURE_REVEAL_CLASS} space-y-2.5 px-1 pt-0.5`}
        >
          {tileMode === 'local' && (
            <p className="text-xs text-ink-secondary m-0">
              Switch to <strong>Live Tiles</strong> to display live BGS, Environment Agency, Coal
              Authority, and Historic England overlays.
            </p>
          )}
          <div className={isMobile ? 'space-y-3' : 'grid grid-cols-1 md:grid-cols-3 gap-2.5'}>
            {LIVE_OVERLAY_GROUPS.map((group) => (
              <div key={group.title} className="space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary m-0">
                  {group.title}
                </p>
                {/* biome-ignore lint/a11y/useSemanticElements: overlay toggle buttons use ARIA group instead of fieldset */}
                <div
                  role="group"
                  aria-label={`${group.title} live overlays`}
                  className="flex flex-wrap gap-1.5"
                >
                  {group.ids.map((id) => {
                    const item = LIVE_OVERLAY_BY_ID.get(id);
                    if (!item) return null;
                    const active = activeWmsIds.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        data-testid={`${idPrefix}-wms-${id}`}
                        aria-pressed={active}
                        title={item.description}
                        onClick={() => {
                          onToggleWms(id);
                          setLiveStatus(
                            `${active ? 'Hidden' : 'Shown'} live overlay: ${item.shortLabel}.`
                          );
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                          isMobile ? 'py-1.5 min-h-[40px]' : 'py-1 min-h-[32px]'
                        } ${
                          active
                            ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick shadow-card'
                            : 'bg-paper-bg text-ink-primary border-control-border hover:bg-surface-muted'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
                          style={{ backgroundColor: item.legendColor }}
                          aria-hidden="true"
                        />
                        <span>{item.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});
