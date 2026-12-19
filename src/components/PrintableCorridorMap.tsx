import { ARCHIVAL_PALETTE, MAP_DOMAIN_ACCENTS } from '../constants/archivalPalette';
import { GALLERY_BY_FILE } from '../data/galleryData';
import { LOCAL_MAP_PLATES, type LocalMapPlate } from '../data/mapData';

export interface PrintableMapPin {
  id: string;
  label: string;
  badge: string;
  lat: number;
  lon: number;
  highlighted?: boolean;
}

export interface PrintableCorridorMapProps {
  plateKey?: LocalMapPlate['layerId'];
  sheetIndex?: number;
  pins: readonly PrintableMapPin[];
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

function resolveOfflinePlateUrl(imageFile: string): string {
  const item = GALLERY_BY_FILE.get(imageFile);
  return item?.variant?.full ?? `/images/${imageFile}`;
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

export function PrintableCorridorMap({
  plateKey = 'osm',
  sheetIndex = 0,
  pins,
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
          href: resolveOfflinePlateUrl(activeExclusiveSheet.imageFile),
          x: 0,
          y: 0,
          width: SVG_WIDTH,
          height: SVG_HEIGHT,
        },
      ];
    }
    if (hasSheets && plate.sheets) {
      const [[south, west], [north, east]] = effectiveBounds;
      const lonSpan = east - west || 1;
      const latSpan = north - south || 1;
      return plate.sheets.map((sheet, idx) => {
        const [[sSouth, sWest], [sNorth, sEast]] = sheet.bounds;
        const x = ((sWest - west) / lonSpan) * SVG_WIDTH;
        const y = ((north - sNorth) / latSpan) * SVG_HEIGHT;
        const width = ((sEast - sWest) / lonSpan) * SVG_WIDTH;
        const height = ((sNorth - sSouth) / latSpan) * SVG_HEIGHT;
        return {
          key: `${sheet.imageFile}-${idx}`,
          href: resolveOfflinePlateUrl(sheet.imageFile),
          x,
          y,
          width,
          height,
        };
      });
    }
    return [
      {
        key: plate.imageFile,
        href: resolveOfflinePlateUrl(plate.imageFile),
        x: 0,
        y: 0,
        width: SVG_WIDTH,
        height: SVG_HEIGHT,
      },
    ];
  })();

  const { orderedPoints, groupedPins } = groupCoincidentPins(pins, effectiveBounds);
  const hasClampedPins = groupedPins.some((g) => g.clamped);
  const scaleBar = computeScaleBar(effectiveBounds);
  const polylinePoints = orderedPoints
    .map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(' ');

  return (
    <figure
      data-testid="printable-corridor-map"
      className="printable-corridor-map rounded-xl border border-border-hairline bg-paper-bg p-3 space-y-2"
    >
      <div className="relative overflow-hidden rounded-lg border border-border-hairline bg-white">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          role="img"
          aria-label={`${title} (${pins.length} plotted ${pins.length === 1 ? 'pin' : 'pins'})`}
          className="block w-full h-auto"
        >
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
