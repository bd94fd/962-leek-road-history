import { ARCHIVAL_PALETTE, MAP_DOMAIN_ACCENTS } from '../constants/archivalPalette';
import {
  getAdventureSummaryById,
  getStorySummariesForAdventure,
  type WalkingAdventureId,
} from '../data/localStoriesIndex';
import {
  ALL_MAP_LAYERS,
  ARCGIS_GEOJSON_OVERLAYS,
  BGS_BOREHOLES,
  type BgsBoreholeRecord,
  CORRIDOR_CENTER,
  CORRIDOR_HIGHLIGHTS,
  GEOLOGY_WMS_OVERLAYS,
  GUIDED_TOURS,
  HISTORIC_AERIAL_VIEWS,
  LOCAL_MAP_PLATES,
  type LocalMapPlate,
  MAP_LANDMARKS,
  type MapLandmark,
  STATUTORY_HERITAGE_RECORDS,
  type StatutoryHeritageRecord,
} from '../data/mapData';
import {
  computePolygonAreaSqMeters,
  computePolylineDistanceMeters,
  formatAreaMetricImperial,
  formatDistanceMetricImperial,
} from '../utils/osgb';
import type { ComparisonMode } from '../utils/splitClip';
import type { MeasureMode } from './map/mapLeafletIcons';
import {
  PrintableCorridorMap,
  type PrintableMapCoord,
  type PrintableMapPin,
} from './PrintableCorridorMap';

export interface HistoricMapPrintSummaryProps {
  baseLayerId?: string;
  historicLayerId?: string;
  historicOpacity?: number;
  comparisonMode?: ComparisonMode;
  selectedTrailId?: WalkingAdventureId | null;
  activeTourId?: string | null;
  tourActive?: boolean;
  pinFilter?: string;
  keyword?: string;
  visibleLandmarks?: readonly MapLandmark[];
  visibleBoreholes?: readonly BgsBoreholeRecord[];
  visibleStatutoryHeritage?: readonly StatutoryHeritageRecord[];
  activePlateSheetIndex?: number;
  measureMode?: MeasureMode;
  measurePoints?: readonly ([number, number] | PrintableMapCoord)[];
  coordinatePin?: (PrintableMapCoord & { displayLabel: string; gridRef?: string | null }) | null;
  activeWmsIds?: readonly string[];
  showBoreholes?: boolean;
  showStatutoryHeritage?: boolean;
  showAerialViews?: boolean;
  showTerraceOutline?: boolean;
}

function resolvePlateKey(layerId?: string): LocalMapPlate['layerId'] {
  if (layerId && layerId in LOCAL_MAP_PLATES) {
    return layerId as LocalMapPlate['layerId'];
  }
  return 'osm';
}

function getLayerLabel(layerId?: string): string {
  if (!layerId) return 'OpenStreetMap';
  const match = ALL_MAP_LAYERS.find((layer) => layer.id === layerId);
  return match?.label ?? LOCAL_MAP_PLATES[resolvePlateKey(layerId)]?.label ?? layerId;
}

function formatComparisonModeLabel(mode?: ComparisonMode): string {
  switch (mode) {
    case 'side-by-side':
      return 'Side-by-Side';
    case 'split':
      return 'Split Curtain';
    case 'spyglass':
      return 'Spyglass Lens';
    default:
      return 'Fade Overlay';
  }
}

export default function HistoricMapPrintSummary(props: HistoricMapPrintSummaryProps = {}) {
  const {
    baseLayerId,
    historicLayerId,
    historicOpacity,
    comparisonMode,
    selectedTrailId,
    activeTourId,
    tourActive = false,
    pinFilter,
    keyword,
    visibleLandmarks,
    visibleBoreholes = BGS_BOREHOLES,
    visibleStatutoryHeritage = STATUTORY_HERITAGE_RECORDS,
    activePlateSheetIndex = 0,
    measureMode = 'off',
    measurePoints = [],
    coordinatePin = null,
    activeWmsIds = [],
    showBoreholes = false,
    showStatutoryHeritage = false,
    showAerialViews = false,
    showTerraceOutline = false,
  } = props;

  const hasCustomView =
    baseLayerId !== undefined ||
    historicLayerId !== undefined ||
    comparisonMode !== undefined ||
    selectedTrailId !== undefined ||
    activeTourId !== undefined ||
    tourActive ||
    pinFilter !== undefined ||
    (keyword !== undefined && keyword.trim().length > 0) ||
    visibleLandmarks !== undefined ||
    activeWmsIds.length > 0 ||
    showBoreholes ||
    showStatutoryHeritage ||
    showAerialViews ||
    showTerraceOutline ||
    Boolean(coordinatePin) ||
    (measureMode !== 'off' && measurePoints.length > 0);

  const activeWmsLabels = activeWmsIds
    .map(
      (id) =>
        GEOLOGY_WMS_OVERLAYS.find((w) => w.id === id)?.label ??
        ARCGIS_GEOJSON_OVERLAYS.find((g) => g.id === id)?.label ??
        id
    )
    .filter(Boolean);

  const extraPins: PrintableMapPin[] = [
    ...(showBoreholes
      ? visibleBoreholes.map((bh) => ({
          id: `bh-${bh.id}`,
          label: `BGS Borehole: ${bh.location}`,
          badge: 'B',
          lat: bh.lat,
          lon: bh.lon,
          color: ARCHIVAL_PALETTE.blueBrick,
        }))
      : []),
    ...(showStatutoryHeritage
      ? visibleStatutoryHeritage.map((sh) => ({
          id: `sh-${sh.id}`,
          label: `Statutory Heritage: ${sh.name}`,
          badge: 'H',
          lat: sh.lat,
          lon: sh.lon,
          color: MAP_DOMAIN_ACCENTS.canalTeal,
        }))
      : []),
    ...(showAerialViews
      ? HISTORIC_AERIAL_VIEWS.map((av) => ({
          id: `av-${av.id}`,
          label: `Historic Aerial: ${av.title}`,
          badge: 'A',
          lat: av.lat,
          lon: av.lon,
          color: ARCHIVAL_PALETTE.potteriesBrick,
        }))
      : []),
  ];

  const normalizedMeasureCoords: PrintableMapCoord[] = measurePoints.map((pt) =>
    Array.isArray(pt) ? { lat: pt[0], lon: pt[1] } : pt
  );
  const measureTuples: [number, number][] = normalizedMeasureCoords.map((pt) => [pt.lat, pt.lon]);

  const measureSummary = (() => {
    if (measureMode === 'off' || measureTuples.length < 2) return null;
    if (measureMode === 'area' && measureTuples.length >= 3) {
      const sqM = computePolygonAreaSqMeters(measureTuples);
      return `Area (${measureTuples.length} vertices): ${formatAreaMetricImperial(sqM)}`;
    }
    const meters = computePolylineDistanceMeters(measureTuples);
    return `Distance (${measureTuples.length} points): ${formatDistanceMetricImperial(meters)}`;
  })();

  const activeLayerToggleLabels = [
    showBoreholes ? `Ground Boreholes (BGS, ${visibleBoreholes.length})` : null,
    showStatutoryHeritage ? `Statutory Heritage (${visibleStatutoryHeritage.length})` : null,
    showAerialViews ? `Historic Aerials (${HISTORIC_AERIAL_VIEWS.length})` : null,
    showTerraceOutline ? 'Trent Terrace Footprint' : null,
  ].filter((x): x is string => Boolean(x));

  const landmarkById = new Map(MAP_LANDMARKS.map((lm) => [lm.id, lm]));
  const activeTour =
    tourActive && activeTourId ? (GUIDED_TOURS.find((t) => t.id === activeTourId) ?? null) : null;
  const activeAdventure =
    !activeTour && selectedTrailId ? getAdventureSummaryById(selectedTrailId) : null;

  // Build pins & route configuration
  let plottedPins: PrintableMapPin[];
  let showRoute = false;
  let routeColor: string = ARCHIVAL_PALETTE.potteriesBrick;
  let routeDashed = false;

  if (activeTour) {
    showRoute = true;
    routeColor = activeTour.routeColor;
    routeDashed = Boolean(activeTour.routeDashed);
    plottedPins = activeTour.stops
      .map((stop, idx): PrintableMapPin | null => {
        const lm = landmarkById.get(stop.landmarkId);
        if (!lm) return null;
        return {
          id: `${stop.id}-${idx}`,
          label: `${stop.stepNumber}. ${stop.title}`,
          badge: String(stop.stepNumber),
          lat: lm.lat,
          lon: lm.lon,
          highlighted: Boolean(lm.isTarget),
        };
      })
      .filter((pin): pin is PrintableMapPin => pin !== null);
  } else if (activeAdventure && selectedTrailId) {
    showRoute = true;
    routeColor = activeAdventure.accentColor;
    routeDashed = true;
    const trailStories = getStorySummariesForAdventure(selectedTrailId);
    plottedPins = trailStories
      .map((story, idx): PrintableMapPin | null => {
        const lm = landmarkById.get(story.landmarkId);
        if (!lm) return null;
        return {
          id: `${story.id}-${idx}`,
          label: `${idx + 1}. ${story.title}`,
          badge: String(idx + 1),
          lat: lm.lat,
          lon: lm.lon,
          highlighted: Boolean(lm.isTarget),
        };
      })
      .filter((pin): pin is PrintableMapPin => pin !== null);
  } else if (visibleLandmarks !== undefined) {
    plottedPins = visibleLandmarks.map((lm, index) => ({
      id: lm.id,
      label: lm.title,
      badge: lm.isTarget ? '★' : String(index + 1),
      lat: lm.lat,
      lon: lm.lon,
      highlighted: Boolean(lm.isTarget),
    }));
  } else {
    const coreLandmarks = MAP_LANDMARKS.filter((lm) => lm.isCoreLandmark || lm.isTarget);
    const plottedLandmarks = coreLandmarks.length > 0 ? coreLandmarks : MAP_LANDMARKS.slice(0, 12);
    plottedPins = plottedLandmarks.map((lm, index) => ({
      id: lm.id,
      label: lm.title,
      badge: lm.isTarget ? '★' : String(index + 1),
      lat: lm.lat,
      lon: lm.lon,
      highlighted: Boolean(lm.isTarget),
    }));
  }

  const resolvedBasePlate = resolvePlateKey(baseLayerId);
  const resolvedHistoricPlate = resolvePlateKey(historicLayerId);
  const isDualMode =
    comparisonMode === 'side-by-side' ||
    comparisonMode === 'split' ||
    comparisonMode === 'spyglass';
  const showDualPlates = isDualMode && resolvedBasePlate !== resolvedHistoricPlate;
  const singlePlateKey: LocalMapPlate['layerId'] = !hasCustomView
    ? 'osm'
    : isDualMode
      ? resolvedHistoricPlate
      : comparisonMode === 'fade' && historicOpacity === 0
        ? resolvedBasePlate
        : historicLayerId !== undefined
          ? resolvedHistoricPlate
          : resolvedBasePlate;

  const tableLandmarks = visibleLandmarks ?? MAP_LANDMARKS;
  const trimmedKeyword = keyword?.trim() ?? '';

  return (
    <section
      data-testid="historic-map-print-summary"
      className="bg-card-surface rounded-2xl border border-border-hairline p-6 space-y-4"
    >
      <h2 className="text-xl font-bold">
        Interactive Historic Map — Plotted Corridor Landmarks ({CORRIDOR_CENTER.gridRef})
      </h2>
      <p className="text-sm text-ink-secondary">
        Centred on 962 Leek Road / Trent Terrace ({CORRIDOR_CENTER.lat.toFixed(5)}°N,{' '}
        {Math.abs(CORRIDOR_CENTER.lon).toFixed(5)}°W · OS Grid {CORRIDOR_CENTER.gridRef} ·{' '}
        {CORRIDOR_CENTER.postcode}). Interactive NLS Ordnance Survey, OpenStreetMap, Esri Aerial,
        and British Geological Survey geology layers are available in the live web archive.
      </p>

      {hasCustomView && (
        <div
          data-testid="historic-map-print-legend"
          className="rounded-xl border border-border-hairline bg-paper-bg px-3.5 py-2.5 text-xs text-ink-primary flex flex-wrap gap-x-4 gap-y-1"
        >
          <span>
            <strong>Base layer:</strong> {getLayerLabel(baseLayerId)}
          </span>
          {historicLayerId && (
            <span>
              <strong>Historic layer:</strong> {getLayerLabel(historicLayerId)}
            </span>
          )}
          {comparisonMode && (
            <span>
              <strong>Comparison:</strong> {formatComparisonModeLabel(comparisonMode)}
              {comparisonMode === 'fade' && typeof historicOpacity === 'number'
                ? ` (${Math.round(historicOpacity)}% opacity)`
                : ''}
            </span>
          )}
          {activeTour && (
            <span>
              <strong>Active tour:</strong> {activeTour.title}
            </span>
          )}
          {activeAdventure && (
            <span>
              <strong>Active trail:</strong> {activeAdventure.title}
            </span>
          )}
          {pinFilter && pinFilter !== 'All' && (
            <span>
              <strong>Pin filter:</strong> {pinFilter}
            </span>
          )}
          {trimmedKeyword && (
            <span>
              <strong>Keyword:</strong> “{trimmedKeyword}”
            </span>
          )}
          {activeWmsLabels.length > 0 && (
            <span>
              <strong>Geological &amp; Research Map Layers:</strong> {activeWmsLabels.join(', ')}
            </span>
          )}
          {activeLayerToggleLabels.length > 0 && (
            <span>
              <strong>Overlays:</strong> {activeLayerToggleLabels.join(', ')}
            </span>
          )}
          {measureSummary && (
            <span>
              <strong>Measurement:</strong> {measureSummary}
            </span>
          )}
          {coordinatePin && (
            <span>
              <strong>Inspection pin:</strong> {coordinatePin.displayLabel} (
              {coordinatePin.lat.toFixed(5)}°N, {Math.abs(coordinatePin.lon).toFixed(5)}°W)
            </span>
          )}
        </div>
      )}

      {showDualPlates ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <PrintableCorridorMap
            plateKey={resolvedHistoricPlate}
            sheetIndex={activePlateSheetIndex}
            title={`Historic Layer — ${getLayerLabel(historicLayerId)}`}
            pins={plottedPins}
            extraPins={extraPins}
            corridorOutlines={showTerraceOutline ? CORRIDOR_HIGHLIGHTS : undefined}
            measurePoints={normalizedMeasureCoords}
            measureMode={measureMode}
            coordinatePin={coordinatePin}
            showRoute={showRoute}
            routeColor={routeColor}
            routeDashed={routeDashed}
          />
          <PrintableCorridorMap
            plateKey={resolvedBasePlate}
            title={`Base Layer — ${getLayerLabel(baseLayerId)}`}
            pins={plottedPins}
            extraPins={extraPins}
            corridorOutlines={showTerraceOutline ? CORRIDOR_HIGHLIGHTS : undefined}
            measurePoints={normalizedMeasureCoords}
            measureMode={measureMode}
            coordinatePin={coordinatePin}
            showRoute={showRoute}
            routeColor={routeColor}
            routeDashed={routeDashed}
          />
        </div>
      ) : (
        <div className="space-y-2">
          <PrintableCorridorMap
            plateKey={singlePlateKey}
            sheetIndex={singlePlateKey === resolvedHistoricPlate ? activePlateSheetIndex : 0}
            title={
              hasCustomView
                ? `${getLayerLabel(
                    singlePlateKey === resolvedHistoricPlate && historicLayerId
                      ? historicLayerId
                      : (baseLayerId ?? singlePlateKey)
                  )} — Bucknall Corridor`
                : '962 Leek Road & Bucknall Corridor Overview'
            }
            pins={plottedPins}
            extraPins={extraPins}
            corridorOutlines={showTerraceOutline ? CORRIDOR_HIGHLIGHTS : undefined}
            measurePoints={normalizedMeasureCoords}
            measureMode={measureMode}
            coordinatePin={coordinatePin}
            showRoute={showRoute}
            routeColor={routeColor}
            routeDashed={routeDashed}
          />
          {isDualMode && resolvedBasePlate === resolvedHistoricPlate && (
            <p className="text-xs text-ink-secondary">
              Both the active historic and base layers resolve to the same bundled corridor plate (
              {LOCAL_MAP_PLATES[singlePlateKey].label}), so a single map plate is printed above.
            </p>
          )}
        </div>
      )}

      {tableLandmarks.length === 0 ? (
        <p
          data-testid="historic-map-print-empty-filter"
          className="rounded-xl border border-border-hairline bg-paper-bg px-4 py-3 text-xs text-ink-secondary"
        >
          No corridor landmarks match the active map filter
          {pinFilter && pinFilter !== 'All' ? ` (${pinFilter})` : ''}
          {trimmedKeyword ? ` for “${trimmedKeyword}”` : ''}.
        </p>
      ) : (
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-border-hairline text-ink-secondary">
              <th className="py-1.5 pr-3">Landmark</th>
              <th className="py-1.5 pr-3">Era</th>
              <th className="py-1.5 pr-3">Grid Ref</th>
              <th className="py-1.5">Coordinates</th>
            </tr>
          </thead>
          <tbody>
            {tableLandmarks.map((lm) => (
              <tr key={lm.id} className="border-b border-border-hairline/60">
                <td className="py-1.5 pr-3 font-medium">{lm.title}</td>
                <td className="py-1.5 pr-3">{lm.era}</td>
                <td className="py-1.5 pr-3 font-mono-ref">{lm.gridRef}</td>
                <td className="py-1.5 font-mono-ref">
                  {lm.lat.toFixed(5)}, {lm.lon.toFixed(5)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className="pt-4 border-t border-border-hairline space-y-5">
        {GUIDED_TOURS.map((tour) => (
          <div key={tour.id} className="space-y-2.5">
            <div>
              <h3 className="text-base font-bold text-ink-primary">
                {tour.title} ({tour.stops.length} Stops)
              </h3>
              <p className="text-xs text-ink-secondary">{tour.subtitle}</p>
            </div>
            <ol className="space-y-2.5 text-xs text-ink-primary">
              {tour.stops.map((stop) => (
                <li
                  key={stop.id}
                  className="border-l-2 pl-3 space-y-0.5"
                  style={{ borderColor: tour.routeColor }}
                >
                  <p className="font-semibold">
                    {stop.stepNumber}. {stop.era} · {stop.title}
                  </p>
                  <p className="text-ink-secondary">{stop.narrative}</p>
                  <p className="font-mono-ref text-xs text-ink-secondary">
                    Map Preset: {stop.layerNote}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
