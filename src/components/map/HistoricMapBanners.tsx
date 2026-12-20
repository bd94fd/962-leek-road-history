import {
  AlertTriangle,
  Check,
  Copy,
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
import { memo, type RefObject } from 'react';
import type { AudioTourActionsContextValue } from '../../contexts/audioTourTypes';
import { getStoriesForAdventure } from '../../data/localStories';
import {
  BGS_BOREHOLES,
  HISTORIC_AERIAL_VIEWS,
  type LocalMapPlate,
  MAP_LANDMARKS,
  type MapLandmark,
  STATUTORY_HERITAGE_RECORDS,
} from '../../data/mapData';
import { downloadTextFile } from '../../utils/dataExport';
import {
  computePolygonAreaSqMeters,
  computePolylineDistanceMeters,
  formatAreaMetricImperial,
  formatDistanceMetricImperial,
  type ParsedCoordinateQuery,
  wgs84ToOsgb36GridRef,
} from '../../utils/osgb';
import {
  sanitizeExportFilename,
  serializeMeasureToGeoJson,
  serializeMeasureToGpx,
} from '../../utils/spatialExport';
import {
  computeBearingDegrees,
  computeDistanceMeters,
  formatCardinalDirection,
  type GeoPoint,
  getWalkingDistanceFromHome,
  type WalkingDistanceInfo,
} from '../../utils/walkingDistance';
import { MapStatusBanner } from '../MapStatusBanner';
import { MeasureExportMenu } from './HistoricMapWidgets';
import {
  GEOFENCE_RADIUS_OPTIONS,
  type GeofenceRadiusMeters,
  type MeasureMode,
  resolveGpsArrivalTarget,
  saveHandsFreeAudioPrefs,
} from './mapLeafletIcons';

export interface HistoricMapBannersProps {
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
  tourActive: boolean;
  activeTourId: string;
  tourStepIndex: number;
  audioTour: AudioTourActionsContextValue | null;
  isSpotted: (id: string) => boolean;
  toggleSpotted: (id: string) => void;
  onDismissArrivalBanner: (landmarkId: string) => void;
  tileErrorLabels: readonly string[];
  tileMode: 'live' | 'local';
  setTileMode: (mode: 'live' | 'local') => void;
  onClearTileErrors: () => void;
  locationStatus: string | null;
  setLocationStatus: (status: string | null) => void;
  locateMeBtnRef: RefObject<HTMLButtonElement | null>;
  userLocation: GeoPoint | null;
  nearestStop: { stop: MapLandmark; walk: WalkingDistanceInfo } | null;
  gpsFollowPaused: boolean;
  handsFreeAudio: boolean;
  setHandsFreeAudio: (enabled: boolean) => void;
  geofenceRadius: GeofenceRadiusMeters;
  setGeofenceRadius: (radius: GeofenceRadiusMeters) => void;
  setLiveStatus: (status: string) => void;
  onRecenterOnUser: () => void;
}

export const HistoricMapBanners = memo(function HistoricMapBanners({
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
  tourActive,
  activeTourId,
  tourStepIndex,
  audioTour,
  isSpotted,
  toggleSpotted,
  onDismissArrivalBanner,
  tileErrorLabels,
  tileMode,
  setTileMode,
  onClearTileErrors,
  locationStatus,
  setLocationStatus,
  locateMeBtnRef,
  userLocation,
  nearestStop,
  gpsFollowPaused,
  handsFreeAudio,
  setHandsFreeAudio,
  geofenceRadius,
  setGeofenceRadius,
  setLiveStatus,
  onRecenterOnUser,
}: HistoricMapBannersProps) {
  return (
    <>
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
                  ? formatAreaMetricImperial(computePolygonAreaSqMeters(measurePoints))
                  : 'Click three or more points to enclose an area'}
            </span>
            <span className="text-xs font-mono-ref text-ink-secondary">
              ({measurePoints.length} pt{measurePoints.length === 1 ? '' : 's'} · Esc to exit)
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={measurePoints.length === 0}
              onClick={() => setMeasurePoints((prev) => prev.slice(0, -1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-white border border-control-border text-blue-brick hover:bg-surface-muted disabled:opacity-45 cursor-pointer"
            >
              <Undo2 className="w-3 h-3" aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              disabled={measurePoints.length === 0}
              onClick={() => setMeasurePoints([])}
              className="inline-flex items-center px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-white border border-control-border text-blue-brick hover:bg-surface-muted disabled:opacity-45 cursor-pointer"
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
                        : formatAreaMetricImperial(computePolygonAreaSqMeters(measurePoints));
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
                    <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3 h-3" aria-hidden="true" />
                  )}
                  <span>
                    {copiedMeasure ? 'Copied' : copyMeasureFailed ? 'Copy failed' : 'Copy'}
                  </span>
                </button>
                <MeasureExportMenu
                  onExportGpx={() =>
                    downloadTextFile(
                      sanitizeExportFilename(`measured-${measureMode}`, 'gpx'),
                      serializeMeasureToGpx(measurePoints, measureMode),
                      'application/gpx+xml;charset=utf-8'
                    )
                  }
                  onExportGeoJson={() =>
                    downloadTextFile(
                      sanitizeExportFilename(`measured-${measureMode}`, 'geojson'),
                      serializeMeasureToGeoJson(measurePoints, measureMode),
                      'application/geo+json;charset=utf-8'
                    )
                  }
                />
              </>
            )}
            <button
              type="button"
              onClick={() => {
                setMeasureMode('off');
                setMeasurePoints([]);
              }}
              className="inline-flex items-center px-2.5 py-1.5 min-h-[36px] sm:min-h-[32px] rounded bg-potteries-brick text-white font-semibold cursor-pointer"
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
              {filteredLandmarksCount === 1 ? 'stop' : 'stops'})
            </span>
          </div>
          {onClearPlottedPack && (
            <button
              type="button"
              onClick={onClearPlottedPack}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[36px] sm:min-h-[30px] rounded-lg bg-white text-ink-primary border border-control-border hover:bg-surface-muted font-semibold cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Show all stops</span>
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
          className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-lg bg-[#EEF4F0] border border-[#3E5C45]/35 text-xs text-ink-primary"
        >
          <div className="flex items-center gap-2 min-w-0">
            <MapPin className="w-4 h-4 text-[#2B593F] shrink-0" aria-hidden="true" />
            <span className="truncate">
              Viewing local archival plate <strong>{offViewportPlate.label}</strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onFitPlateExtent}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[32px] rounded-lg bg-white text-blue-brick border border-control-border hover:bg-paper-bg font-semibold cursor-pointer"
            >
              <span>Fit plate extent</span>
            </button>
            <button
              type="button"
              onClick={onReturnTo962}
              className="inline-flex items-center gap-1 px-2.5 py-1 min-h-[44px] sm:min-h-[32px] rounded-lg bg-potteries-brick text-white hover:bg-potteries-brick-hover font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>Return to 962 Leek Road</span>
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
          const walkFromHome = getWalkingDistanceFromHome(coordinatePin.lat, coordinatePin.lon);
          const nearestLandmarks = MAP_LANDMARKS.map((lm) => ({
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
              className="print-hidden rounded-xl bg-white border border-potteries-brick/45 shadow-card px-3.5 py-2.5 text-xs text-ink-primary space-y-2.5"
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
                  <span className="font-mono-ref text-ink-secondary tabular-nums">
                    ({coordinatePin.lat.toFixed(5)}, {coordinatePin.lon.toFixed(5)})
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-paper-bg border border-border-hairline text-xs text-ink-secondary">
                    <Footprints
                      className="w-3 h-3 text-potteries-brick shrink-0"
                      aria-hidden="true"
                    />
                    {walkFromHome.label} from 962 Leek Rd
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void onCopyCoordinatePinLink()}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[44px] sm:min-h-[32px] rounded-lg bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted font-semibold cursor-pointer"
                  >
                    {copiedPinLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#2B593F]" aria-hidden="true" />
                        <span>Copied Link</span>
                      </>
                    ) : copyPinLinkFailed ? (
                      <>
                        <AlertTriangle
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
              className="print-hidden flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[#EEF4F0] border border-[#3E5C45]/45 text-xs text-ink-primary shadow-card"
            >
              <div className="flex items-center gap-2 min-w-0">
                <LocateFixed className="w-4 h-4 text-[#2B593F] shrink-0" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-semibold text-[#1F3A26] truncate">
                    Arrived near {arrivalBannerStop.stop.shortTitle} (
                    {arrivalBannerStop.walk.meters} m away)
                  </p>
                  <p className="text-xs text-ink-secondary truncate">
                    {arrivalBannerStop.stop.era}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                {hasAudio && audioTour?.speechAvailable && (
                  <button
                    type="button"
                    onClick={() => {
                      if (arrivalTarget.kind === 'guided') {
                        void audioTour.playGuidedStop(arrivalTarget.tourId, arrivalTarget.stopId);
                      } else if (arrivalTarget.kind === 'story') {
                        const trailQueue = getStoriesForAdventure(
                          arrivalTarget.story.adventureId
                        ).map((s) => s.id);
                        audioTour.playStory(arrivalTarget.story, trailQueue);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-potteries-brick text-white hover:bg-potteries-brick-hover font-semibold cursor-pointer"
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
                        : 'bg-white text-[#2B593F] border-[#3E5C45] hover:bg-paper-bg'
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
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-white text-blue-brick border border-control-border hover:bg-paper-bg font-semibold cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Inspect Landmark</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDismissArrivalBanner(arrivalBannerStop.stop.id)}
                  aria-label="Dismiss arrival notification"
                  className="inline-flex items-center justify-center px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] rounded-lg bg-white text-ink-secondary border border-control-border hover:bg-paper-bg font-semibold cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          );
        })()}

      {/* Graceful Fallback Notice if an External Tile/WMS Endpoint Fails */}
      {tileErrorLabels.length > 0 && (
        <div
          role="status"
          aria-live="polite"
          className="flex items-start justify-between gap-3 p-3 rounded-lg bg-[#FDF3E7] border border-[#E7D09D] text-xs text-[#5C3A14]"
        >
          <div className="flex items-start gap-2">
            <TriangleExclamationPoint
              className="w-4 h-4 shrink-0 mt-0.5 text-potteries-brick"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">
                External map tile service temporarily unavailable or blocked offline
              </p>
              <p className="mt-0.5">
                Affected layer(s): {tileErrorLabels.join(', ')}. Calibrated local archival plates
                and all {MAP_LANDMARKS.length} corridor landmarks remain available offline.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {tileMode === 'live' && (
              <button
                type="button"
                onClick={() => setTileMode('local')}
                className="inline-flex items-center justify-center min-h-[36px] sm:min-h-[32px] px-3 py-1.5 rounded bg-potteries-brick text-white text-xs font-semibold hover:bg-potteries-brick-hover cursor-pointer"
              >
                Use Offline Map Scans
              </button>
            )}
            <button
              type="button"
              onClick={onClearTileErrors}
              className="inline-flex items-center justify-center min-h-[36px] sm:min-h-[32px] px-2.5 py-1.5 rounded text-xs font-semibold underline shrink-0 hover:bg-[#5C3A14]/10 cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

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
          return (
            <section
              aria-label="Live walking controls"
              className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-lg bg-[#1F5E5B]/10 border border-[#1F5E5B]/30 text-xs"
            >
              {nearestStop && (
                <button
                  type="button"
                  onClick={() => onSelectLandmark(nearestStop.stop, { scrollAndFocus: false })}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full bg-white text-[#1F5E5B] border border-[#1F5E5B] hover:bg-paper-bg font-semibold cursor-pointer"
                >
                  <Footprints className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    Nearest stop: {nearestStop.stop.shortTitle} ({nearestStop.walk.label})
                  </span>
                  {bearingDeg !== null && cardinalDir && (
                    <span
                      data-testid="nearest-stop-bearing"
                      className="inline-flex items-center gap-0.5 pl-1 border-l border-[#1F5E5B]/30 font-mono-ref text-xs"
                      title={`Bearing ${Math.round(bearingDeg)}° (${cardinalDir})`}
                    >
                      <Navigation
                        className="w-3 h-3 shrink-0 motion-reduce:transition-none transition-transform"
                        style={{ transform: `rotate(${Math.round(bearingDeg)}deg)` }}
                        aria-hidden="true"
                      />
                      <span>{cardinalDir}</span>
                    </span>
                  )}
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
                        ? 'bg-potteries-brick text-white border-potteries-brick'
                        : 'bg-white text-ink-primary border-control-border hover:bg-paper-bg'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Hands-Free Audio: {handsFreeAudio ? 'On' : 'Off'}</span>
                  </button>

                  {handsFreeAudio && (
                    <fieldset
                      aria-label="Geofence trigger radius"
                      className="inline-flex items-center rounded-full bg-white border border-control-border p-0.5 m-0"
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
