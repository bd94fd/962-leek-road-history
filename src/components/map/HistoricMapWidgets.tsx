import { Check, ChevronDown, Copy, Download, MapPin, Pause, Volume2 } from 'lucide-react';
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
import { BASE_LAYERS, CORRIDOR_CENTER, HISTORIC_OVERLAYS } from '../../data/mapData';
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

export function SpatialExportButtons({
  onExportGpx,
  onExportGeoJson,
  onExportKml,
  className,
  iconClassName,
  gpxLabel = 'GPX',
  geojsonLabel = 'GeoJSON',
  kmlLabel = 'KML',
  role,
  disabled,
}: {
  onExportGpx: () => void;
  onExportGeoJson: () => void;
  onExportKml?: () => void;
  className: string;
  iconClassName: string;
  gpxLabel?: string;
  geojsonLabel?: string;
  kmlLabel?: string;
  role?: 'menuitem';
  disabled?: boolean;
}) {
  const itemTabIndex = role === 'menuitem' ? -1 : undefined;
  return (
    <>
      <button
        type="button"
        role={role}
        tabIndex={itemTabIndex}
        disabled={disabled}
        onClick={onExportGpx}
        className={className}
      >
        <Download className={iconClassName} aria-hidden="true" />
        <span>{gpxLabel}</span>
      </button>
      <button
        type="button"
        role={role}
        tabIndex={itemTabIndex}
        disabled={disabled}
        onClick={onExportGeoJson}
        className={className}
      >
        <Download className={iconClassName} aria-hidden="true" />
        <span>{geojsonLabel}</span>
      </button>
      {onExportKml && (
        <button
          type="button"
          role={role}
          tabIndex={itemTabIndex}
          disabled={disabled}
          onClick={onExportKml}
          className={className}
        >
          <Download className={iconClassName} aria-hidden="true" />
          <span>{kmlLabel}</span>
        </button>
      )}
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
        className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-white border border-control-border text-blue-brick hover:bg-surface-muted font-semibold cursor-pointer"
      >
        <Download className="w-3 h-3" aria-hidden="true" />
        <span>Export</span>
        <ChevronDown
          className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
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
          ? 'bg-ink-primary text-white hover:bg-potteries-brick'
          : 'bg-potteries-brick text-white hover:bg-potteries-brick-hover'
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
    <div className="inline-flex flex-wrap items-center gap-1.5 font-mono-ref text-xs bg-white px-2 py-0.5 rounded border border-border-hairline text-blue-brick">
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
            className="px-2.5 py-1 min-h-[34px] rounded bg-potteries-brick text-white text-xs font-semibold hover:bg-potteries-brick-hover cursor-pointer"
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
