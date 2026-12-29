import {
  ArrowRight,
  Check,
  ChevronDown,
  Compass,
  Copy,
  ExternalLink,
  Footprints,
  LinkHorizontal,
  LocateFixed,
  MapPin,
  Navigation,
  Play,
  RotateCcw,
  Ruler,
  Stamp,
  TriangleExclamationPoint,
  Undo2,
  Volume2,
  X,
} from 'lucide-react';
import { memo, type RefObject, useState } from 'react';
import type { AudioTourActionsContextValue } from '../../contexts/audioTourTypes';
import {
  getStorySummariesForAdventure,
  type LocalStorySummary,
} from '../../data/localStoriesIndex';
import {
  BGS_BOREHOLES,
  HISTORIC_AERIAL_VIEWS,
  type LocalMapPlate,
  MAP_LANDMARKS,
  type MapLandmark,
  STATUTORY_HERITAGE_RECORDS,
} from '../../data/mapData';
import { useKeyedCopyFeedback } from '../../hooks/useCopyFeedback';
import {
  computeMeasureSegments,
  computePolygonAreaSqMeters,
  computePolygonPerimeterMeters,
  computePolylineDistanceMeters,
  formatAreaMetricImperial,
  formatDistanceMetricImperial,
  formatOsgbEastNorth,
  type ParsedCoordinateQuery,
  wgs84ToOsgb36GridRef,
} from '../../utils/osgb';
import { filterPublicLandmarks } from '../../utils/publicVisibility';
import {
  sanitizeExportFilename,
  serializeMeasureToGeoJson,
  serializeMeasureToGpx,
  serializeMeasureToKml,
} from '../../utils/spatialExport';
import {
  buildGoogleMapsDirectionsUrl,
  computeBearingDegrees,
  computeDistanceMeters,
  formatCardinalDirection,
  formatPlainDistance,
  getWalkingDistanceFromHome,
  type WalkingDistanceInfo,
} from '../../utils/walkingDistance';
import { CopyActionButton } from '../CopyActionButton';
import { MapStatusBanner } from '../MapStatusBanner';
import { MeasureExportMenu } from './HistoricMapWidgets';
import {
  GEOFENCE_RADIUS_OPTIONS,
  type GeofenceRadiusMeters,
  type MeasureMode,
  resolveGpsArrivalTarget,
  saveHandsFreeAudioPrefs,
} from './mapLeafletIcons';

export type NextArrivalStopInfo =
  | {
      isFinalStop: false;
      landmark: MapLandmark;
      label: string;
      walk: WalkingDistanceInfo;
      bearingDeg: number;
      cardinal: string;
    }
  | {
      isFinalStop: true;
      trailTitle: string;
    };

export interface StoryMapSpotlightBannerData {
  story: LocalStorySummary & { landmark: MapLandmark };
  yearLabel: string;
  eraWhy: string;
  whereToLook: string;
}

interface HistoricMapBannersProps {
  storySpotlight?: StoryMapSpotlightBannerData | null;
  onRecenterStorySpotlight?: () => void;
  onDismissStorySpotlight?: () => void;
  measureMode: MeasureMode;
  measurePoints: readonly [number, number][];
  setMeasurePoints: (
    updater: [number, number][] | ((prev: [number, number][]) => [number, number][])
  ) => void;
  setMeasureMode: (mode: MeasureMode) => void;
  copiedMeasure: boolean;
  copyMeasureFailed: boolean;
  onCopyMeasure: (summary: string) => void;
  plottedPackLandmarkSet: ReadonlySet<string> | null;
  plottedPackTitle: string | null;
  filteredLandmarksCount: number;
  onClearPlottedPack?: () => void;
  offViewportPlate: LocalMapPlate | null;
  onFitPlateExtent: () => void;
  onReturnTo962: () => void;
  coordinatePin: ParsedCoordinateQuery | null;
  setCoordinatePin: (pin: ParsedCoordinateQuery | null) => void;
  copiedPinLink: boolean;
  copyPinLinkFailed: boolean;
  onCopyCoordinatePinLink: () => Promise<void>;
  onSelectLandmark: (landmark: MapLandmark, opts?: { scrollAndFocus?: boolean }) => void;
  openPlateByFilename: (filename: string) => void;
  arrivalBannerStop: { stop: MapLandmark; walk: WalkingDistanceInfo } | null;
  nextArrivalStop?: NextArrivalStopInfo | null;
  onAdvanceToNextStop?: () => void;
  tourActive: boolean;
  activeTourId: string;
  tourStepIndex: number;
  audioTour: AudioTourActionsContextValue | null;
  isSpotted: (id: string) => boolean;
  toggleSpotted: (id: string) => void;
  onDismissArrivalBanner: (landmarkId: string) => void;
  locationStatus: string | null;
  setLocationStatus: (status: string | null) => void;
  locateMeBtnRef: RefObject<HTMLButtonElement | null>;
  userLocation: { lat: number; lon: number; accuracy?: number; heading?: number | null } | null;
  compassPermissionState?: 'prompt' | 'granted' | 'denied' | 'unsupported';
  onRequestCompassPermission?: () => Promise<unknown>;
  nearestStop: { stop: MapLandmark; walk: WalkingDistanceInfo } | null;
  gpsFollowPaused: boolean;
  handsFreeAudio: boolean;
  setHandsFreeAudio: (enabled: boolean) => void;
  geofenceRadius: GeofenceRadiusMeters;
  setGeofenceRadius: (radius: GeofenceRadiusMeters) => void;
  setLiveStatus: (status: string) => void;
  onRecenterOnUser: () => void;
  includePrivate962?: boolean;
}

export const HistoricMapBanners = memo(function HistoricMapBanners({
  storySpotlight = null,
  onRecenterStorySpotlight,
  onDismissStorySpotlight,
  measureMode,
  measurePoints,
  setMeasurePoints,
  setMeasureMode,
  copiedMeasure,
  copyMeasureFailed,
  onCopyMeasure,
  plottedPackLandmarkSet,
  plottedPackTitle,
  filteredLandmarksCount,
  onClearPlottedPack,
  offViewportPlate,
  onFitPlateExtent,
  onReturnTo962,
  coordinatePin,
  setCoordinatePin,
  copiedPinLink,
  copyPinLinkFailed,
  onCopyCoordinatePinLink,
  onSelectLandmark,
  openPlateByFilename,
  arrivalBannerStop,
  nextArrivalStop = null,
  onAdvanceToNextStop,
  tourActive,
  activeTourId,
  tourStepIndex,
  audioTour,
  isSpotted,
  toggleSpotted,
  onDismissArrivalBanner,
  locationStatus,
  setLocationStatus,
  locateMeBtnRef,
  userLocation,
  compassPermissionState,
  onRequestCompassPermission,
  nearestStop,
  gpsFollowPaused,
  handsFreeAudio,
  setHandsFreeAudio,
  geofenceRadius,
  setGeofenceRadius,
  setLiveStatus,
  onRecenterOnUser,
  includePrivate962 = false,
}: HistoricMapBannersProps) {
  const {
    isCopied: isCoordCopied,
    isFailed: isCoordCopyFailed,
    copy: copyCoordValue,
  } = useKeyedCopyFeedback<'grid' | 'eastnorth' | 'latlon'>({
    successDurationMs: 1800,
    failureDurationMs: 2200,
  });
  const [coordCopyAnnouncement, setCoordCopyAnnouncement] = useState<string>('');
  const [expandedSpotlightStoryId, setExpandedSpotlightStoryId] = useState<string | null>(null);
  const spotlightDetailsExpanded =
    Boolean(storySpotlight) && expandedSpotlightStoryId === storySpotlight?.story.id;
  const measureSegments =
    measureMode !== 'off' && measurePoints.length >= 2
      ? computeMeasureSegments(measurePoints, measureMode === 'area' && measurePoints.length >= 3)
      : [];
  const polygonPerimeterMeters =
    measureMode === 'area' && measurePoints.length >= 3
      ? computePolygonPerimeterMeters(measurePoints)
      : 0;

  return (
    <>
      {/* Story-to-Map Context & Visual Spotlight Banner ("Why & Where to Look") */}
      {storySpotlight &&
        (() => {
          const spotlightMeters = userLocation
            ? computeDistanceMeters(
                userLocation.lat,
                userLocation.lon,
                storySpotlight.story.landmark.lat,
                storySpotlight.story.landmark.lon
              )
            : storySpotlight.story.walk.meters;
          const spotlightDistanceText = userLocation
            ? `${formatPlainDistance(spotlightMeters)} from you`
            : formatPlainDistance(spotlightMeters);
          const spotlightDirectionsUrl = buildGoogleMapsDirectionsUrl(
            storySpotlight.story.landmark.lat,
            storySpotlight.story.landmark.lon,
            userLocation
          );
          return (
            <section
              aria-label={`Story map spotlight: ${storySpotlight.story.title}`}
              data-testid="story-map-spotlight-banner"
              className="print-hidden rounded-xl bg-card-surface border border-potteries-brick/70 shadow-card px-3 py-2.5 sm:px-4 sm:py-3.5 text-xs text-ink-primary space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="inline-flex items-center gap-1 text-micro-label text-potteries-brick font-sans">
                      <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {storySpotlight.yearLabel} <span className="hidden sm:inline">Map </span>
                        Spotlight
                      </span>
                    </span>
                    <span
                      data-testid="story-map-spotlight-distance"
                      className="text-xs font-semibold text-ink-secondary tabular-nums"
                    >
                      · {spotlightDistanceText}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-semibold text-ink-primary leading-snug m-0">
                    {storySpotlight.story.title}
                  </h3>
                </div>
                {onDismissStorySpotlight && (
                  <button
                    type="button"
                    data-testid="story-map-spotlight-dismiss"
                    onClick={onDismissStorySpotlight}
                    aria-label="Dismiss story map spotlight"
                    className="shrink-0 inline-flex items-center justify-center gap-1 p-1.5 sm:px-2.5 sm:py-1.5 min-h-[34px] min-w-[34px] rounded-lg bg-surface-muted text-ink-secondary hover:text-ink-primary border border-control-border font-semibold cursor-pointer transition-colors"
                  >
                    <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="hidden sm:inline">Dismiss</span>
                  </button>
                )}
              </div>

              <div
                className={`${
                  spotlightDetailsExpanded ? 'grid' : 'hidden md:grid'
                } grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-3 pt-2 border-t border-border-hairline text-xs md:text-copy-secondary leading-relaxed`}
              >
                <p className="m-0 text-ink-primary">
                  <strong className="text-potteries-brick font-semibold">
                    Why this {storySpotlight.yearLabel} map matters:{' '}
                  </strong>
                  {storySpotlight.eraWhy}
                </p>
                <p className="m-0 text-ink-secondary">
                  <strong className="text-ink-primary font-semibold">Where to look: </strong>
                  {storySpotlight.whereToLook}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-border-hairline/70 md:border-t-0 md:pt-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  {onRecenterStorySpotlight && (
                    <button
                      type="button"
                      data-testid="story-map-spotlight-recenter"
                      onClick={onRecenterStorySpotlight}
                      aria-label="Center on spot"
                      className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 min-h-[36px] rounded-lg bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <LocateFixed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Center on spot</span>
                    </button>
                  )}
                  <a
                    data-testid="story-map-spotlight-directions"
                    href={spotlightDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1.5 sm:px-3 min-h-[36px] rounded-lg bg-surface-muted text-ink-primary border border-control-border hover:bg-paper-bg hover:border-potteries-brick text-xs font-semibold transition-colors"
                  >
                    <Navigation
                      className="w-3.5 h-3.5 shrink-0 text-potteries-brick"
                      aria-hidden="true"
                    />
                    <span>Get directions</span>
                    <ExternalLink
                      className="w-3 h-3 shrink-0 text-ink-secondary"
                      aria-hidden="true"
                    />
                    <span className="sr-only"> (opens in new tab)</span>
                  </a>
                </div>

                <button
                  type="button"
                  data-testid="story-map-spotlight-details-toggle"
                  aria-expanded={spotlightDetailsExpanded}
                  onClick={() =>
                    setExpandedSpotlightStoryId((prev) =>
                      prev === storySpotlight.story.id ? null : storySpotlight.story.id
                    )
                  }
                  className="md:hidden inline-flex items-center gap-1 px-2 py-1.5 min-h-[44px] text-micro-label text-potteries-brick hover:underline font-sans cursor-pointer"
                >
                  <span>{spotlightDetailsExpanded ? 'Hide guide' : 'Why & where to look'}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${spotlightDetailsExpanded ? 'rotate-180' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </section>
          );
        })()}

      {/* Active Measure Tool Readout Bar */}
      {measureMode !== 'off' && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-potteries-brick/10 border border-potteries-brick/35 text-xs text-ink-primary"
        >
          <div className="flex flex-wrap items-center gap-2">
            <Ruler className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
            <span className="font-semibold">
              {measureMode === 'distance' ? 'Distance Measure' : 'Area Measure'}:
            </span>
            <span className="font-mono-ref text-blue-brick">
              {measureMode === 'distance'
                ? measurePoints.length >= 2
                  ? formatDistanceMetricImperial(computePolylineDistanceMeters(measurePoints))
                  : 'Click two or more points on the map'
                : measurePoints.length >= 3
                  ? `${formatAreaMetricImperial(computePolygonAreaSqMeters(measurePoints))} · Perimeter ${formatDistanceMetricImperial(polygonPerimeterMeters)}`
                  : 'Click three or more points to enclose an area'}
            </span>
            {measureSegments.length > 0 && (
              <span
                data-testid="measure-segments-summary"
                className="text-xs font-mono-ref text-ink-secondary"
              >
                {measureSegments
                  .slice(0, 4)
                  .map((seg) => `Seg ${seg.index}: ${Math.round(seg.meters)} m`)
                  .join(' · ')}
                {measureSegments.length > 4 ? ` · +${measureSegments.length - 4} more` : ''}
              </span>
            )}
            <span className="text-xs font-mono-ref text-ink-secondary">
              ({measurePoints.length} pt{measurePoints.length === 1 ? '' : 's'} · drag vertices to
              adjust · Esc to exit)
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={measurePoints.length === 0}
              onClick={() => setMeasurePoints((prev) => prev.slice(0, -1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-card-surface border border-control-border text-blue-brick hover:bg-surface-muted disabled:opacity-45 cursor-pointer"
            >
              <Undo2 className="w-3 h-3" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              disabled={measurePoints.length === 0}
              onClick={() => setMeasurePoints([])}
              className="inline-flex items-center px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-card-surface border border-control-border text-blue-brick hover:bg-surface-muted disabled:opacity-45 cursor-pointer"
            >
              Clear
            </button>
            {((measureMode === 'distance' && measurePoints.length >= 2) ||
              (measureMode === 'area' && measurePoints.length >= 3)) && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const summary =
                      measureMode === 'distance'
                        ? formatDistanceMetricImperial(computePolylineDistanceMeters(measurePoints))
                        : `${formatAreaMetricImperial(computePolygonAreaSqMeters(measurePoints))} (Perimeter: ${formatDistanceMetricImperial(polygonPerimeterMeters)})`;
                    onCopyMeasure(summary);
                  }}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded text-white cursor-pointer transition-colors ${
                    copyMeasureFailed
                      ? 'bg-potteries-brick hover:bg-potteries-brick-hover'
                      : 'bg-blue-brick hover:bg-blue-brick-hover'
                  }`}
                >
                  {copiedMeasure ? (
                    <Check className="w-3 h-3" aria-hidden="true" />
                  ) : copyMeasureFailed ? (
                    <TriangleExclamationPoint className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>
                    {copiedMeasure ? 'Copied' : copyMeasureFailed ? 'Copy failed' : 'Copy'}
                  </span>
                </button>
                <MeasureExportMenu
                  onExportGpx={() => {
                    void import('../../utils/dataExport').then(({ downloadTextFile }) =>
                      downloadTextFile(
                        sanitizeExportFilename(`measured-${measureMode}`, 'gpx'),
                        serializeMeasureToGpx(measurePoints, measureMode),
                        'application/gpx+xml;charset=utf-8'
                      )
                    );
                  }}
                  onExportGeoJson={() => {
                    void import('../../utils/dataExport').then(({ downloadTextFile }) =>
                      downloadTextFile(
                        sanitizeExportFilename(`measured-${measureMode}`, 'geojson'),
                        serializeMeasureToGeoJson(measurePoints, measureMode),
                        'application/geo+json;charset=utf-8'
                      )
                    );
                  }}
                  onExportKml={() => {
                    void import('../../utils/dataExport').then(({ downloadTextFile }) =>
                      downloadTextFile(
                        sanitizeExportFilename(`measured-${measureMode}`, 'kml'),
                        serializeMeasureToKml(measurePoints, measureMode),
                        'application/vnd.google-earth.kml+xml;charset=utf-8'
                      )
                    );
                  }}
                />
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setMeasureMode('off');
                setMeasurePoints([]);
              }}
              className="inline-flex items-center px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-potteries-brick text-scrim-espresso font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      )}

      {/* Plotted Research Pack Banner */}
      {plottedPackLandmarkSet && (
        <div
          role="status"
          aria-live="polite"
          data-testid="plotted-pack-banner"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-paper-bg border border-blue-brick/35 text-xs text-ink-primary shadow-card"
        >
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
            <span className="font-semibold truncate">
              Plotted pack: {plottedPackTitle || 'Saved Collection'} ({filteredLandmarksCount}{' '}
              {filteredLandmarksCount === 1 ? 'place' : 'places'})
            </span>
          </div>
          {onClearPlottedPack && (
            <button
              type="button"
              onClick={onClearPlottedPack}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[30px] rounded-lg bg-card-surface text-ink-primary border border-control-border hover:bg-surface-muted font-semibold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Show all places</span>
            </button>
          )}
        </div>
      )}

      {/* Local-Only Plate Extent Feedback Banner */}
      {offViewportPlate && (
        <div
          role="status"
          aria-live="polite"
          data-testid="historic-map-plate-extent-banner"
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-card-surface border border-potteries-brick/45 text-xs text-ink-primary"
        >
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
            <span className="truncate">
              Viewing local archival plate <strong>{offViewportPlate.label}</strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onFitPlateExtent}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[32px] rounded-lg bg-card-surface text-blue-brick border border-control-border hover:bg-paper-bg font-semibold cursor-pointer"
            >
              <span>Fit plate extent</span>
            </button>
            <button
              type="button"
              onClick={onReturnTo962}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[32px] rounded-lg bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>
                {includePrivate962 ? 'Return to 962 Leek Road' : 'Return to corridor centre'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Dismissible "What's Here" Spatial Lookup Card */}
      {coordinatePin &&
        (() => {
          const grid8 =
            coordinatePin.gridRef ?? wgs84ToOsgb36GridRef(coordinatePin.lat, coordinatePin.lon, 8);
          const grid10 = wgs84ToOsgb36GridRef(coordinatePin.lat, coordinatePin.lon, 10);
          const eastNorth = formatOsgbEastNorth(coordinatePin.lat, coordinatePin.lon);
          const latLonText = `${coordinatePin.lat.toFixed(5)}, ${coordinatePin.lon.toFixed(5)}`;
          const walkFromHome = getWalkingDistanceFromHome(coordinatePin.lat, coordinatePin.lon);
          const nearestLandmarks = filterPublicLandmarks(MAP_LANDMARKS, includePrivate962)
            .map((lm) => ({
              lm,
              meters: Math.round(
                computeDistanceMeters(coordinatePin.lat, coordinatePin.lon, lm.lat, lm.lon)
              ),
            }))
            .sort((a, b) => a.meters - b.meters)
            .slice(0, 3);
          const nearestBoreholes = BGS_BOREHOLES.map((bh) => ({
            bh,
            meters: Math.round(
              computeDistanceMeters(coordinatePin.lat, coordinatePin.lon, bh.lat, bh.lon)
            ),
          }))
            .sort((a, b) => a.meters - b.meters)
            .slice(0, 2);
          const nearestHeritage = STATUTORY_HERITAGE_RECORDS.map((rec) => ({
            rec,
            meters: Math.round(
              computeDistanceMeters(coordinatePin.lat, coordinatePin.lon, rec.lat, rec.lon)
            ),
          }))
            .sort((a, b) => a.meters - b.meters)
            .slice(0, 2);
          const nearestAerials = HISTORIC_AERIAL_VIEWS.map((view) => ({
            view,
            meters: Math.round(
              computeDistanceMeters(coordinatePin.lat, coordinatePin.lon, view.lat, view.lon)
            ),
          }))
            .sort((a, b) => a.meters - b.meters)
            .slice(0, 2);

          return (
            <section
              aria-label="What's here spatial lookup"
              data-testid="coordinate-pin-card"
              className="print-hidden rounded-xl bg-card-surface border border-potteries-brick/45 shadow-card px-3.5 py-2.5 text-xs text-ink-primary space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
                  <span className="font-semibold">What’s Here:</span>
                  {grid8 && (
                    <span className="font-mono-ref font-semibold text-blue-brick">{grid8}</span>
                  )}
                  {grid10 && grid10 !== grid8 && (
                    <span className="font-mono-ref text-xs text-ink-secondary">
                      (10-fig {grid10})
                    </span>
                  )}
                  {eastNorth && (
                    <span
                      data-testid="coordinate-pin-eastnorth"
                      className="font-mono-ref text-ink-primary tabular-nums"
                    >
                      {eastNorth}
                    </span>
                  )}
                  <span className="font-mono-ref text-ink-secondary tabular-nums">
                    ({latLonText})
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-paper-bg border border-border-hairline text-xs text-ink-secondary">
                    <Footprints
                      className="w-3 h-3 text-potteries-brick shrink-0"
                      aria-hidden="true"
                    />
                    {walkFromHome.label}{' '}
                    {includePrivate962 ? 'from 962 Leek Rd' : 'from Leek Rd corridor'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {grid8 && (
                    <CopyActionButton
                      copied={isCoordCopied('grid')}
                      copyFailed={isCoordCopyFailed('grid')}
                      idleLabel="Copy Grid"
                      idleContext={`OS Grid reference ${grid8}`}
                      copiedContext={`OS Grid reference ${grid8}`}
                      failedContext="OS Grid reference"
                      idleIcon={<Copy className="w-3 h-3" aria-hidden="true" />}
                      copiedIcon={
                        <Check className="w-3 h-3 text-potteries-brick" aria-hidden="true" />
                      }
                      onClick={() => {
                        void copyCoordValue('grid', grid8, {
                          onSuccess: () => setCoordCopyAnnouncement(`Copied OS Grid ${grid8}.`),
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 min-h-[36px] sm:min-h-[30px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted font-semibold cursor-pointer"
                    />
                  )}
                  {eastNorth && (
                    <CopyActionButton
                      copied={isCoordCopied('eastnorth')}
                      copyFailed={isCoordCopyFailed('eastnorth')}
                      idleLabel="Copy E/N"
                      idleContext={`OSGB36 Easting and Northing ${eastNorth}`}
                      copiedContext={`OSGB36 Easting and Northing ${eastNorth}`}
                      failedContext="OSGB36 Easting and Northing"
                      idleIcon={<Copy className="w-3 h-3" aria-hidden="true" />}
                      copiedIcon={
                        <Check className="w-3 h-3 text-potteries-brick" aria-hidden="true" />
                      }
                      onClick={() => {
                        void copyCoordValue('eastnorth', eastNorth, {
                          onSuccess: () =>
                            setCoordCopyAnnouncement(`Copied Easting/Northing ${eastNorth}.`),
                        });
                      }}
                      className="inline-flex items-center gap-1 px-2 py-1 min-h-[36px] sm:min-h-[30px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted font-semibold cursor-pointer"
                    />
                  )}
                  <CopyActionButton
                    copied={isCoordCopied('latlon')}
                    copyFailed={isCoordCopyFailed('latlon')}
                    idleLabel="Copy Lat/Lon"
                    idleContext={`WGS84 coordinates ${latLonText}`}
                    copiedContext={`WGS84 coordinates ${latLonText}`}
                    failedContext="WGS84 coordinates"
                    idleIcon={<Copy className="w-3 h-3" aria-hidden="true" />}
                    copiedIcon={
                      <Check className="w-3 h-3 text-potteries-brick" aria-hidden="true" />
                    }
                    onClick={() => {
                      void copyCoordValue('latlon', latLonText, {
                        onSuccess: () => setCoordCopyAnnouncement(`Copied Lat/Lon ${latLonText}.`),
                      });
                    }}
                    className="inline-flex items-center gap-1 px-2 py-1 min-h-[36px] sm:min-h-[30px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted font-semibold cursor-pointer"
                  />
                  <span role="status" aria-live="polite" className="sr-only">
                    {coordCopyAnnouncement}
                  </span>
                  <button
                    type="button"
                    onClick={() => void onCopyCoordinatePinLink()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted font-semibold cursor-pointer"
                  >
                    {copiedPinLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-potteries-brick" aria-hidden="true" />
                        <span>Copied Link</span>
                      </>
                    ) : copyPinLinkFailed ? (
                      <>
                        <TriangleExclamationPoint
                          className="w-3.5 h-3.5 text-potteries-brick"
                          aria-hidden="true"
                        />
                        <span>Copy failed</span>
                      </>
                    ) : (
                      <>
                        <LinkHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCoordinatePin(null)}
                    aria-label="Dismiss coordinate pin"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] rounded-lg bg-surface-muted text-ink-primary hover:bg-border-hairline font-semibold cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Dismiss</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2 border-t border-border-hairline">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary mb-1">
                    Nearest Landmarks
                  </p>
                  <ul className="space-y-1">
                    {nearestLandmarks.map(({ lm, meters }) => (
                      <li key={lm.id}>
                        <button
                          type="button"
                          onClick={() => onSelectLandmark(lm, { scrollAndFocus: false })}
                          className="w-full text-left flex items-center justify-between gap-1.5 px-2 py-1 rounded hover:bg-paper-bg text-ink-primary cursor-pointer"
                        >
                          <span className="truncate font-medium">{lm.shortTitle}</span>
                          <span className="font-mono-ref text-xs text-ink-secondary shrink-0">
                            {meters} m
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary mb-1">
                    Nearest Ground Boreholes (BGS)
                  </p>
                  <ul className="space-y-1">
                    {nearestBoreholes.map(({ bh, meters }) => (
                      <li
                        key={bh.id}
                        className="flex items-center justify-between gap-1.5 px-2 py-1"
                      >
                        {bh.scanUrl ? (
                          <a
                            href={bh.scanUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="truncate text-blue-brick hover:underline font-medium"
                          >
                            {bh.id} ({bh.year}) ↗
                          </a>
                        ) : (
                          <span className="truncate text-ink-primary font-medium">
                            {bh.id} ({bh.year})
                          </span>
                        )}
                        <span className="font-mono-ref text-xs text-ink-secondary shrink-0">
                          {meters} m
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary mb-1">
                    Nearest Statutory Heritage
                  </p>
                  <ul className="space-y-1">
                    {nearestHeritage.map(({ rec, meters }) => (
                      <li
                        key={rec.id}
                        className="flex items-center justify-between gap-1.5 px-2 py-1"
                      >
                        <a
                          href={rec.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="truncate text-blue-brick hover:underline font-medium"
                        >
                          {rec.name} ↗
                        </a>
                        <span className="font-mono-ref text-xs text-ink-secondary shrink-0">
                          {meters} m
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-ink-secondary mb-1">
                    Nearest 1930s Aerials
                  </p>
                  <ul className="space-y-1">
                    {nearestAerials.map(({ view, meters }) => (
                      <li key={view.id}>
                        <button
                          type="button"
                          onClick={() => openPlateByFilename(view.imageFile)}
                          className="w-full text-left flex items-center justify-between gap-1.5 px-2 py-1 rounded hover:bg-paper-bg text-ink-primary cursor-pointer"
                        >
                          <span className="truncate font-medium">
                            {view.archiveRef} ({view.year})
                          </span>
                          <span className="font-mono-ref text-xs text-ink-secondary shrink-0">
                            {meters} m
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          );
        })()}

      {/* GPS Proximity Arrival Banner */}
      {arrivalBannerStop &&
        (() => {
          const arrivalTarget = resolveGpsArrivalTarget(arrivalBannerStop.stop.id, {
            tourActive,
            activeTourId,
            tourStepIndex,
          });
          const stampTargetId = arrivalTarget.stampId;
          const stamped = stampTargetId ? isSpotted(stampTargetId) : false;
          const hasAudio = arrivalTarget.kind === 'guided' || arrivalTarget.kind === 'story';
          return (
            <div
              role="status"
              aria-live="polite"
              data-testid="gps-arrival-banner"
              className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-card-surface border border-potteries-brick/55 text-xs text-ink-primary shadow-card"
            >
              <div className="flex items-center gap-2 min-w-0">
                <LocateFixed className="w-4 h-4 text-potteries-brick shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-semibold text-ink-primary truncate">
                    Arrived near {arrivalBannerStop.stop.shortTitle} (
                    {arrivalBannerStop.walk.meters} m away)
                  </p>
                  <p className="text-xs text-ink-secondary truncate">
                    {arrivalBannerStop.stop.era}
                    {nextArrivalStop && !nextArrivalStop.isFinalStop && (
                      <span>
                        {' '}
                        · Next:{' '}
                        <strong className="text-ink-primary">{nextArrivalStop.label}</strong> (
                        {formatPlainDistance(nextArrivalStop.walk.meters)}{' '}
                        {nextArrivalStop.cardinal})
                      </span>
                    )}
                    {nextArrivalStop?.isFinalStop && (
                      <span className="text-potteries-brick font-semibold">
                        {' '}
                        · Final stop of {nextArrivalStop.trailTitle} reached
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {nextArrivalStop && !nextArrivalStop.isFinalStop && onAdvanceToNextStop && (
                  <button
                    type="button"
                    data-testid="gps-arrival-next-stop"
                    onClick={onAdvanceToNextStop}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-[#1F5E5B] text-white hover:bg-[#174846] font-semibold cursor-pointer"
                  >
                    <span>Next Stop</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                )}
                {hasAudio && audioTour?.speechAvailable && (
                  <button
                    type="button"
                    onClick={() => {
                      if (arrivalTarget.kind === 'guided') {
                        void audioTour.playGuidedStop(arrivalTarget.tourId, arrivalTarget.stopId);
                      } else if (arrivalTarget.kind === 'story') {
                        const trailQueue = getStorySummariesForAdventure(
                          arrivalTarget.story.adventureId
                        ).map((s) => s.id);
                        void audioTour.playStoryById(arrivalTarget.story.id, trailQueue);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover font-semibold cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Play Audio</span>
                  </button>
                )}
                {stampTargetId ? (
                  <button
                    type="button"
                    aria-pressed={stamped}
                    onClick={() => toggleSpotted(stampTargetId)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg font-semibold border transition-colors cursor-pointer ${
                      stamped
                        ? 'bg-[#3E5C45] text-white border-[#3E5C45]'
                        : 'bg-card-surface text-potteries-brick border-potteries-brick/55 hover:bg-paper-bg'
                    }`}
                  >
                    <Stamp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{stamped ? 'Stamped ✓' : 'Stamp Passport'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      onSelectLandmark(arrivalBannerStop.stop, { scrollAndFocus: false })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-card-surface text-blue-brick border border-control-border hover:bg-paper-bg font-semibold cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Inspect Landmark</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDismissArrivalBanner(arrivalBannerStop.stop.id)}
                  aria-label="Dismiss arrival notification"
                  className="inline-flex items-center justify-center px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-card-surface text-ink-secondary border border-control-border hover:bg-paper-bg font-semibold cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          );
        })()}

      {/* Friendly Geolocation Status Banner + Nearest Stop & Recenter Chips */}
      <MapStatusBanner
        message={locationStatus}
        onDismiss={() => setLocationStatus(null)}
        returnFocusRef={locateMeBtnRef}
      />

      {userLocation &&
        (nearestStop || gpsFollowPaused) &&
        (() => {
          const bearingDeg = nearestStop
            ? computeBearingDegrees(
                userLocation.lat,
                userLocation.lon,
                nearestStop.stop.lat,
                nearestStop.stop.lon
              )
            : null;
          const cardinalDir = bearingDeg !== null ? formatCardinalDirection(bearingDeg) : null;
          const liveHeading =
            typeof userLocation.heading === 'number' && Number.isFinite(userLocation.heading)
              ? userLocation.heading
              : null;
          const arrowAngle =
            bearingDeg !== null
              ? liveHeading !== null
                ? Math.round((bearingDeg - liveHeading + 360) % 360)
                : Math.round(bearingDeg)
              : null;
          return (
            <section
              aria-label="Live location controls"
              className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-lg bg-surface-muted border border-blue-brick/30 text-xs"
            >
              {nearestStop && (
                <button
                  type="button"
                  onClick={() => onSelectLandmark(nearestStop.stop, { scrollAndFocus: false })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-card-surface text-blue-brick border border-blue-brick/55 hover:bg-paper-bg font-semibold cursor-pointer"
                >
                  <Footprints className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Nearest stop: {nearestStop.stop.shortTitle} (
                    {formatPlainDistance(nearestStop.walk.meters)})
                  </span>
                  {bearingDeg !== null && arrowAngle !== null && cardinalDir && (
                    <span
                      data-testid="nearest-stop-bearing"
                      data-compass-live={liveHeading !== null ? 'true' : 'false'}
                      className="inline-flex items-center gap-0.5 pl-1 border-l border-blue-brick/30 font-mono-ref text-xs"
                      title={
                        liveHeading !== null
                          ? `Live compass: bearing ${Math.round(bearingDeg)}° (${cardinalDir}), heading ${Math.round(liveHeading)}°`
                          : `Bearing ${Math.round(bearingDeg)}° (${cardinalDir})`
                      }
                    >
                      <Navigation
                        className="w-3 h-3 shrink-0 motion-reduce:transition-none transition-transform"
                        style={{ transform: `rotate(${arrowAngle}deg)` }}
                        aria-hidden="true"
                      />
                      <span>{cardinalDir}</span>
                    </span>
                  )}
                </button>
              )}

              {compassPermissionState === 'prompt' && onRequestCompassPermission && (
                <button
                  type="button"
                  data-testid="map-enable-compass"
                  onClick={() => void onRequestCompassPermission()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[36px] rounded-full bg-card-surface text-potteries-brick border border-potteries-brick/45 hover:bg-paper-bg font-semibold cursor-pointer"
                >
                  <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Enable Compass</span>
                </button>
              )}

              {audioTour?.speechAvailable && (
                <div className="inline-flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={handsFreeAudio}
                    onClick={() => {
                      const next = !handsFreeAudio;
                      setHandsFreeAudio(next);
                      saveHandsFreeAudioPrefs(next, geofenceRadius);
                      if (next) {
                        audioTour.primeAudioForHandsFree?.();
                        setLiveStatus(
                          `Hands-Free Audio enabled (auto-plays within ${geofenceRadius} m).`
                        );
                      } else {
                        setLiveStatus('Hands-Free Audio disabled.');
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full border font-semibold transition-colors cursor-pointer ${
                      handsFreeAudio
                        ? 'bg-potteries-brick text-scrim-espresso border-potteries-brick'
                        : 'bg-card-surface text-ink-primary border-control-border hover:bg-paper-bg'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Hands-Free Audio: {handsFreeAudio ? 'On' : 'Off'}</span>
                  </button>

                  {handsFreeAudio && (
                    <fieldset
                      aria-label="Geofence trigger radius"
                      className="inline-flex items-center rounded-full bg-card-surface border border-control-border p-0.5 m-0"
                    >
                      {GEOFENCE_RADIUS_OPTIONS.map((radius) => (
                        <button
                          key={radius}
                          type="button"
                          aria-pressed={geofenceRadius === radius}
                          onClick={() => {
                            setGeofenceRadius(radius);
                            saveHandsFreeAudioPrefs(handsFreeAudio, radius);
                            setLiveStatus(
                              `Hands-Free Audio trigger radius set to ${radius} metres.`
                            );
                          }}
                          className={`px-2 py-1 min-h-[30px] rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                            geofenceRadius === radius
                              ? 'bg-[#1F5E5B] text-white'
                              : 'text-ink-secondary hover:bg-paper-bg'
                          }`}
                        >
                          {radius}m
                        </button>
                      ))}
                    </fieldset>
                  )}
                </div>
              )}

              {gpsFollowPaused && (
                <button
                  type="button"
                  onClick={onRecenterOnUser}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-[#1F5E5B] text-white hover:bg-[#174846] font-semibold cursor-pointer"
                >
                  <LocateFixed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Recenter on me</span>
                </button>
              )}
            </section>
          );
        })()}
    </>
  );
});
