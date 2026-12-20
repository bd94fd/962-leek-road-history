import { useEffect, useState } from 'react';
import { ARCHIVAL_PALETTE, MAP_DOMAIN_ACCENTS } from '../constants/archivalPalette';
import { LOCAL_MAP_PLATES, type LocalMapPlate } from '../data/mapData';
import { MAP_PLATES_BY_FILE } from '../data/mapPlatesIndex';
import { detectAvifSupport, getCachedAvifSupport } from '../utils/avifSupport';
import { resolveLocalPlateVariantUrl } from '../utils/localPlateUrl';

export interface PrintableMapPin {
  id: string;
  label: string;
  badge: string;
  lat: number;
  lon: number;
  highlighted?: boolean;
  color?: string;
}

export interface PrintableMapCoord {
  lat: number;
  lon: number;
}

export interface PrintableCorridorMapProps {
  plateKey?: LocalMapPlate['layerId'];
  sheetIndex?: number;
  pins: readonly PrintableMapPin[];
  extraPins?: readonly PrintableMapPin[];
  measurePoints?: readonly PrintableMapCoord[];
  measureMode?: 'off' | 'distance' | 'area';
  coordinatePin?: (PrintableMapCoord & { displayLabel?: string }) | null;
  showRoute?: boolean;
  routeColor?: string;
  routeDashed?: boolean;
  title?: string;
  caption?: string;
}

const SVG_WIDTH = 800;
const SVG_HEIGHT = 500;
const CLAMP_MARGIN = 18;

export interface ProjectedPinPoint {
  x: number;
  y: number;
  clamped: boolean;
}

function projectLatLonToSvg(
  lat: number,
  lon: number,
  bounds: readonly [readonly [number, number], readonly [number, number]]
): ProjectedPinPoint {
  const [[south, west], [north, east]] = bounds;
  const lonSpan = east - west;
  const latSpan = north - south;
  const rawX = lonSpan !== 0 ? ((lon - west) / lonSpan) * SVG_WIDTH : SVG_WIDTH / 2;
  const rawY = latSpan !== 0 ? ((north - lat) / latSpan) * SVG_HEIGHT : SVG_HEIGHT / 2;
  const clamped =
    rawX < CLAMP_MARGIN ||
    rawX > SVG_WIDTH - CLAMP_MARGIN ||
    rawY < CLAMP_MARGIN ||
    rawY > SVG_HEIGHT - CLAMP_MARGIN;
  const x = Math.max(CLAMP_MARGIN, Math.min(SVG_WIDTH - CLAMP_MARGIN, rawX));
  const y = Math.max(CLAMP_MARGIN, Math.min(SVG_HEIGHT - CLAMP_MARGIN, rawY));
  return { x, y, clamped };
}

function resolveOfflinePlateUrl(imageFile: string, preferAvif: boolean): string {
  const item = MAP_PLATES_BY_FILE.get(imageFile);
  return resolveLocalPlateVariantUrl(item?.variant, imageFile, preferAvif);
}

function computeScaleBar(bounds: readonly [readonly [number, number], readonly [number, number]]): {
  label: string;
  widthPx: number;
} {
  const [[south, west], [north, east]] = bounds;
  const midLatRad = (((south + north) / 2) * Math.PI) / 180;
  const widthMeters = Math.abs(east - west) * 111_320 * Math.cos(midLatRad);
  const targetMeters = widthMeters * 0.2;
  const candidates = [50, 100, 200, 250, 500, 1000, 2000];
  let chosen = candidates[0];
  for (const c of candidates) {
    if (c <= targetMeters * 1.25) chosen = c;
  }
  const widthPx =
    widthMeters > 0 ? Math.max(48, Math.min(200, (chosen / widthMeters) * SVG_WIDTH)) : 100;
  const label = chosen >= 1000 ? `${chosen / 1000} km` : `${chosen} m`;
  return { label, widthPx };
}

interface GroupedPin {
  key: string;
  x: number;
  y: number;
  clamped: boolean;
  highlighted: boolean;
  badges: string[];
  labels: string[];
}

function groupCoincidentPins(
  pins: readonly PrintableMapPin[],
  bounds: readonly [readonly [number, number], readonly [number, number]]
): { orderedPoints: ProjectedPinPoint[]; groupedPins: GroupedPin[] } {
  const orderedPoints: ProjectedPinPoint[] = [];
  const groups: GroupedPin[] = [];

  for (const pin of pins) {
    const pt = projectLatLonToSvg(pin.lat, pin.lon, bounds);
    orderedPoints.push(pt);
    const existing = groups.find((g) => Math.hypot(g.x - pt.x, g.y - pt.y) < 10);
    if (existing) {
      if (!existing.badges.includes(pin.badge)) {
        existing.badges.push(pin.badge);
      }
      if (!existing.labels.includes(pin.label)) {
        existing.labels.push(pin.label);
      }
      if (pin.highlighted) existing.highlighted = true;
      if (pt.clamped) existing.clamped = true;
    } else {
      groups.push({
        key: pin.id,
        x: pt.x,
        y: pt.y,
        clamped: pt.clamped,
        highlighted: Boolean(pin.highlighted),
        badges: [pin.badge],
        labels: [pin.label],
      });
    }
  }

  return { orderedPoints, groupedPins: groups };
}

function computeAdaptiveFrameBounds(
  plateBounds: readonly [readonly [number, number], readonly [number, number]],
  coords: readonly PrintableMapCoord[]
): {
  frameBounds: [[number, number], [number, number]];
  expanded: boolean;
} {
  if (coords.length === 0) {
    return {
      frameBounds: [
        [plateBounds[0][0], plateBounds[0][1]],
        [plateBounds[1][0], plateBounds[1][1]],
      ],
      expanded: false,
    };
  }

  const anyClamped = coords.some((c) => projectLatLonToSvg(c.lat, c.lon, plateBounds).clamped);
  if (!anyClamped) {
    return {
      frameBounds: [
        [plateBounds[0][0], plateBounds[0][1]],
        [plateBounds[1][0], plateBounds[1][1]],
      ],
      expanded: false,
    };
  }

  let south = plateBounds[0][0];
  let west = plateBounds[0][1];
  let north = plateBounds[1][0];
  let east = plateBounds[1][1];

  for (const pt of coords) {
    if (pt.lat < south) south = pt.lat;
    if (pt.lat > north) north = pt.lat;
    if (pt.lon < west) west = pt.lon;
    if (pt.lon > east) east = pt.lon;
  }

  const latPad = Math.max(0.0012, (north - south) * 0.14);
  const lonPad = Math.max(0.0018, (east - west) * 0.14);
  return {
    frameBounds: [
      [south - latPad, west - lonPad],
      [north + latPad, east + lonPad],
    ],
    expanded: true,
  };
}

function projectBoundsRect(
  inner: readonly [readonly [number, number], readonly [number, number]],
  outer: readonly [readonly [number, number], readonly [number, number]]
): { x: number; y: number; width: number; height: number } {
  const [[oSouth, oWest], [oNorth, oEast]] = outer;
  const [[iSouth, iWest], [iNorth, iEast]] = inner;
  const lonSpan = oEast - oWest || 1;
  const latSpan = oNorth - oSouth || 1;
  return {
    x: ((iWest - oWest) / lonSpan) * SVG_WIDTH,
    y: ((oNorth - iNorth) / latSpan) * SVG_HEIGHT,
    width: ((iEast - iWest) / lonSpan) * SVG_WIDTH,
    height: ((iNorth - iSouth) / latSpan) * SVG_HEIGHT,
  };
}

export function PrintableCorridorMap({
  plateKey = 'osm',
  sheetIndex = 0,
  pins,
  extraPins = [],
  measurePoints = [],
  measureMode = 'off',
  coordinatePin = null,
  showRoute = false,
  routeColor = ARCHIVAL_PALETTE.potteriesBrick,
  routeDashed = false,
  title = 'Bucknall & Trent Terrace Corridor Map',
  caption,
}: PrintableCorridorMapProps) {
  const plate = LOCAL_MAP_PLATES[plateKey] ?? LOCAL_MAP_PLATES.osm;
  const hasSheets = Boolean(plate.sheets && plate.sheets.length > 0);
  const isExclusiveSheets = hasSheets && plate.sheetMode === 'exclusive';
  const clampedSheetIdx =
    hasSheets && plate.sheets
      ? Math.max(0, Math.min(plate.sheets.length - 1, Math.floor(sheetIndex)))
      : 0;
  const activeExclusiveSheet = isExclusiveSheets ? plate.sheets?.[clampedSheetIdx] : undefined;
  const effectiveBounds = activeExclusiveSheet ? activeExclusiveSheet.bounds : plate.bounds;

  const allCoords: PrintableMapCoord[] = [
    ...pins,
    ...extraPins,
    ...measurePoints,
    ...(coordinatePin ? [coordinatePin] : []),
  ];
  const { frameBounds, expanded: isExpandedFrame } = computeAdaptiveFrameBounds(
    effectiveBounds,
    allCoords
  );
  const plateRect = projectBoundsRect(effectiveBounds, frameBounds);

  const [avifSupport, setAvifSupport] = useState<boolean | null>(() => getCachedAvifSupport());

  useEffect(() => {
    if (avifSupport !== null) return undefined;
    let cancelled = false;
    void detectAvifSupport().then((supported) => {
      if (!cancelled) {
        setAvifSupport(supported);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [avifSupport]);

  const preferAvif = avifSupport === true;

  const sheetImages: {
    key: string;
    href: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }[] = (() => {
    if (activeExclusiveSheet) {
      return [
        {
          key: activeExclusiveSheet.imageFile,
          href: resolveOfflinePlateUrl(activeExclusiveSheet.imageFile, preferAvif),
          ...plateRect,
        },
      ];
    }
    if (hasSheets && plate.sheets) {
      return plate.sheets.map((sheet, idx) => ({
        key: `${sheet.imageFile}-${idx}`,
        href: resolveOfflinePlateUrl(sheet.imageFile, preferAvif),
        ...projectBoundsRect(sheet.bounds, frameBounds),
      }));
    }
    return [
      {
        key: plate.imageFile,
        href: resolveOfflinePlateUrl(plate.imageFile, preferAvif),
        ...plateRect,
      },
    ];
  })();

  const { orderedPoints, groupedPins } = groupCoincidentPins(pins, frameBounds);
  const projectedExtraPins = extraPins.map((ep) => ({
    pin: ep,
    pt: projectLatLonToSvg(ep.lat, ep.lon, frameBounds),
  }));
  const projectedMeasurePoints = measurePoints.map((mp) =>
    projectLatLonToSvg(mp.lat, mp.lon, frameBounds)
  );
  const projectedCoordPin = coordinatePin
    ? projectLatLonToSvg(coordinatePin.lat, coordinatePin.lon, frameBounds)
    : null;
  const hasClampedPins = groupedPins.some((g) => g.clamped);
  const scaleBar = computeScaleBar(frameBounds);
  const polylinePoints = orderedPoints
    .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(' ');
  const measurePolylinePoints = projectedMeasurePoints
    .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(' ');

  return (
    <figure
      data-testid="printable-corridor-map"
      data-expanded-bounds={isExpandedFrame ? 'true' : 'false'}
      className="printable-corridor-map rounded-xl border border-border-hairline bg-paper-bg p-3 space-y-2"
    >
      <div className="relative overflow-hidden rounded-lg border border-border-hairline bg-white">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          role="img"
          aria-label={`${title} (${pins.length} plotted ${pins.length === 1 ? 'pin' : 'pins'})`}
          className="block w-full h-auto"
        >
          {isExpandedFrame && (
            <rect
              x={0}
              y={0}
              width={SVG_WIDTH}
              height={SVG_HEIGHT}
              fill={ARCHIVAL_PALETTE.paperBg}
            />
          )}

          {sheetImages.map((img) => (
            <image
              key={img.key}
              href={img.href}
              x={img.x}
              y={img.y}
              width={img.width}
              height={img.height}
              preserveAspectRatio="none"
            />
          ))}

          {isExpandedFrame && (
            <rect
              x={plateRect.x}
              y={plateRect.y}
              width={plateRect.width}
              height={plateRect.height}
              fill="none"
              stroke={ARCHIVAL_PALETTE.inkSecondary}
              strokeOpacity={0.45}
              strokeWidth={1.25}
              strokeDasharray="6 4"
            />
          )}

          {/* Subtle warm border frame */}
          <rect
            x={1}
            y={1}
            width={SVG_WIDTH - 2}
            height={SVG_HEIGHT - 2}
            fill="none"
            stroke={ARCHIVAL_PALETTE.inkPrimary}
            strokeOpacity={0.25}
            strokeWidth={2}
          />

          {/* Optional route polyline */}
          {showRoute && orderedPoints.length >= 2 && (
            <>
              <polyline
                points={polylinePoints}
                fill="none"
                stroke={ARCHIVAL_PALETTE.cardSurface}
                strokeWidth={7}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity={0.85}
              />
              <polyline
                points={polylinePoints}
                fill="none"
                stroke={routeColor}
                strokeWidth={4}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={routeDashed ? '10 7' : undefined}
              />
            </>
          )}

          {/* Optional measurement polyline / polygon */}
          {measureMode !== 'off' && projectedMeasurePoints.length >= 2 && (
            <g data-testid="printable-map-measurement">
              {measureMode === 'area' && projectedMeasurePoints.length >= 3 ? (
                <polygon
                  points={measurePolylinePoints}
                  fill={ARCHIVAL_PALETTE.potteriesBrick}
                  fillOpacity={0.2}
                  stroke={ARCHIVAL_PALETTE.potteriesBrick}
                  strokeWidth={3}
                  strokeDasharray="6 4"
                />
              ) : (
                <polyline
                  points={measurePolylinePoints}
                  fill="none"
                  stroke={ARCHIVAL_PALETTE.potteriesBrick}
                  strokeWidth={3}
                  strokeDasharray="6 4"
                />
              )}
              {projectedMeasurePoints.map((pt) => (
                <circle
                  key={`measure-pt-${pt.x.toFixed(1)}-${pt.y.toFixed(1)}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={5}
                  fill={ARCHIVAL_PALETTE.potteriesBrick}
                  stroke={ARCHIVAL_PALETTE.cardSurface}
                  strokeWidth={2}
                />
              ))}
            </g>
          )}

          {/* Optional extra GIS overlay pins (boreholes, statutory heritage, aerials) */}
          {projectedExtraPins.map(({ pin, pt }) => (
            <g
              key={pin.id}
              transform={`translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`}
              data-testid={`printable-extra-pin-${pin.id}`}
            >
              <title>{pin.label}</title>
              <rect
                x={-8}
                y={-8}
                width={16}
                height={16}
                rx={4}
                fill={pin.color ?? ARCHIVAL_PALETTE.blueBrick}
                stroke={ARCHIVAL_PALETTE.cardSurface}
                strokeWidth={1.75}
              />
              <text
                x={0}
                y={3.5}
                textAnchor="middle"
                fill={ARCHIVAL_PALETTE.cardSurface}
                fontSize={9}
                fontWeight={700}
                fontFamily="ui-monospace, monospace"
              >
                {pin.badge}
              </text>
            </g>
          ))}

          {/* Optional coordinate inspection pin */}
          {projectedCoordPin && coordinatePin && (
            <g
              data-testid="printable-map-coordinate-pin"
              transform={`translate(${projectedCoordPin.x.toFixed(1)}, ${projectedCoordPin.y.toFixed(1)})`}
            >
              <title>{coordinatePin.displayLabel ?? 'Inspection pin'}</title>
              <circle
                r={10}
                fill={ARCHIVAL_PALETTE.cardSurface}
                fillOpacity={0.9}
                stroke={ARCHIVAL_PALETTE.potteriesBrick}
                strokeWidth={2.5}
              />
              <line
                x1={-13}
                y1={0}
                x2={13}
                y2={0}
                stroke={ARCHIVAL_PALETTE.potteriesBrick}
                strokeWidth={1.75}
              />
              <line
                x1={0}
                y1={-13}
                x2={0}
                y2={13}
                stroke={ARCHIVAL_PALETTE.potteriesBrick}
                strokeWidth={1.75}
              />
            </g>
          )}

          {/* Plotted stop/landmark pins */}
          {groupedPins.map((group) => {
            const badgeText = group.badges.join(',');
            const isCombined = group.badges.length > 1;
            const pillWidth = isCombined ? Math.max(30, badgeText.length * 8 + 14) : 26;
            const fill = group.highlighted
              ? ARCHIVAL_PALETTE.potteriesBrick
              : showRoute
                ? routeColor
                : MAP_DOMAIN_ACCENTS.canalTeal;
            return (
              <g
                key={group.key}
                transform={`translate(${group.x.toFixed(1)}, ${group.y.toFixed(1)})`}
                data-clamped={group.clamped ? 'true' : 'false'}
              >
                <title>
                  {group.labels.join(' / ')}
                  {group.clamped ? ' (off-plate — clamped to corridor edge)' : ''}
                </title>
                {group.clamped && (
                  <circle
                    r={16}
                    fill="none"
                    stroke={ARCHIVAL_PALETTE.potteriesBrick}
                    strokeWidth={2}
                    strokeDasharray="3 2"
                  />
                )}
                {isCombined ? (
                  <rect
                    x={-pillWidth / 2}
                    y={-13}
                    width={pillWidth}
                    height={26}
                    rx={13}
                    fill={fill}
                    stroke={ARCHIVAL_PALETTE.cardSurface}
                    strokeWidth={2.5}
                  />
                ) : (
                  <circle
                    r={13}
                    fill={fill}
                    stroke={ARCHIVAL_PALETTE.cardSurface}
                    strokeWidth={2.5}
                  />
                )}
                <text
                  x={0}
                  y={4}
                  textAnchor="middle"
                  fill={ARCHIVAL_PALETTE.cardSurface}
                  fontSize={isCombined ? 11 : 12}
                  fontWeight={700}
                  fontFamily="ui-monospace, monospace"
                >
                  {badgeText}
                </text>
              </g>
            );
          })}

          {/* North arrow (top right) */}
          <g transform={`translate(${SVG_WIDTH - 36}, 36)`}>
            <circle
              r={20}
              fill={ARCHIVAL_PALETTE.cardSurface}
              fillOpacity={0.92}
              stroke={ARCHIVAL_PALETTE.inkPrimary}
              strokeOpacity={0.4}
              strokeWidth={1.5}
            />
            <polygon points="0,-13 5,3 0,-1 -5,3" fill={ARCHIVAL_PALETTE.potteriesBrick} />
            <text
              x={0}
              y={14}
              textAnchor="middle"
              fill={ARCHIVAL_PALETTE.inkPrimary}
              fontSize={10}
              fontWeight={700}
              fontFamily="system-ui, sans-serif"
            >
              N
            </text>
          </g>

          {/* Metric scale bar (bottom left) */}
          <g transform={`translate(16, ${SVG_HEIGHT - 40})`}>
            <rect
              x={0}
              y={0}
              width={scaleBar.widthPx + 24}
              height={26}
              rx={5}
              fill={ARCHIVAL_PALETTE.cardSurface}
              fillOpacity={0.92}
              stroke={ARCHIVAL_PALETTE.inkPrimary}
              strokeOpacity={0.35}
              strokeWidth={1}
            />
            <line
              x1={12}
              y1={18}
              x2={12 + scaleBar.widthPx}
              y2={18}
              stroke={ARCHIVAL_PALETTE.inkPrimary}
              strokeWidth={2.5}
            />
            <line
              x1={12}
              y1={13}
              x2={12}
              y2={20}
              stroke={ARCHIVAL_PALETTE.inkPrimary}
              strokeWidth={2}
            />
            <line
              x1={12 + scaleBar.widthPx}
              y1={13}
              x2={12 + scaleBar.widthPx}
              y2={20}
              stroke={ARCHIVAL_PALETTE.inkPrimary}
              strokeWidth={2}
            />
            <text
              x={12 + scaleBar.widthPx / 2}
              y={11}
              textAnchor="middle"
              fill={ARCHIVAL_PALETTE.inkPrimary}
              fontSize={10}
              fontWeight={700}
              fontFamily="ui-monospace, monospace"
            >
              {scaleBar.label}
            </text>
          </g>
        </svg>
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-secondary">
        <span>
          <strong className="text-ink-primary">{title}:</strong> {caption ?? plate.label} (offline
          corridor plate — no external tiles required).
        </span>
        {hasClampedPins && (
          <span className="font-mono-ref text-potteries-brick">
            Dashed ring = pin outside corridor frame (clamped to edge)
          </span>
        )}
      </figcaption>
    </figure>
  );
}
