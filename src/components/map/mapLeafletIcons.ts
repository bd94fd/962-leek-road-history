import L from 'leaflet';
import { ARCHIVAL_PALETTE } from '../../constants/archivalPalette';
import { getStorySummariesForLandmark, type LocalStorySummary } from '../../data/localStoriesIndex';
import {
  BGS_BOREHOLES,
  type BgsBoreholeRecord,
  GUIDED_TOURS,
  type HistoricAerialView,
  MAP_LANDMARKS,
  type MapLandmark,
  type MapPinCategory,
  type StatutoryHeritageRecord,
} from '../../data/mapData';
import { COMPOSITE_MAP_PIN_FILTERS, MAP_PIN_FILTER_IDS } from '../../data/mapRegistry';
import { prefersReducedMotion } from '../../utils/motion';
import { type ParsedCoordinateQuery, wgs84ToOsgb36GridRef } from '../../utils/osgb';
import { getWalkingDistanceFromHome, type WalkingDistanceInfo } from '../../utils/walkingDistance';
import { isStampableWalkthroughId } from '../../utils/walkPassport';

export const getBoreholeRecordId = (boreholeId: string): string => `bgs-borehole-${boreholeId}`;
export const getStatutoryHeritageRecordId = (recordId: string): string =>
  `statutory-heritage-${recordId}`;

export type MeasureMode = 'off' | 'distance' | 'area';
export type GeofenceRadiusMeters = 30 | 45 | 75;
export type PinFilter = 'All' | MapPinCategory;

const HANDS_FREE_AUDIO_STORAGE_KEY = 'leek962_hands_free_audio_v1';
export const GEOFENCE_RADIUS_OPTIONS: readonly GeofenceRadiusMeters[] = [30, 45, 75];

export function loadHandsFreeAudioPrefs(): { enabled: boolean; radius: GeofenceRadiusMeters } {
  if (typeof window === 'undefined') return { enabled: false, radius: 45 };
  try {
    const raw = window.localStorage.getItem(HANDS_FREE_AUDIO_STORAGE_KEY);
    if (!raw) return { enabled: false, radius: 45 };
    const parsed = JSON.parse(raw) as { enabled?: unknown; radius?: unknown };
    const enabled = parsed.enabled === true;
    const radius: GeofenceRadiusMeters =
      parsed.radius === 30 || parsed.radius === 45 || parsed.radius === 75 ? parsed.radius : 45;
    return { enabled, radius };
  } catch {
    return { enabled: false, radius: 45 };
  }
}

export function saveHandsFreeAudioPrefs(enabled: boolean, radius: GeofenceRadiusMeters): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(HANDS_FREE_AUDIO_STORAGE_KEY, JSON.stringify({ enabled, radius }));
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

export function buildCoordinatePinFromLatLon(lat: number, lon: number): ParsedCoordinateQuery {
  const roundedLat = Number(lat.toFixed(5));
  const roundedLon = Number(lon.toFixed(5));
  const gridRef = wgs84ToOsgb36GridRef(roundedLat, roundedLon, 8);
  return {
    kind: 'wgs84',
    lat: roundedLat,
    lon: roundedLon,
    gridRef,
    recommendedZoom: 17,
    displayLabel: gridRef
      ? `${gridRef} (${roundedLat.toFixed(5)}, ${roundedLon.toFixed(5)})`
      : `${roundedLat.toFixed(5)}, ${roundedLon.toFixed(5)}`,
  };
}

export function setMapView(
  map: L.Map | null,
  lat: number,
  lon: number,
  zoom: number,
  animate = !prefersReducedMotion()
): void {
  if (map && typeof map.setView === 'function') {
    map.setView([lat, lon], zoom, { animate });
  }
}

export function bindMarkerKeyDown(
  marker: L.Marker,
  onActivate: () => void,
  onKeyDown: (event: globalThis.KeyboardEvent) => void
): void {
  marker.on('keydown', (leafletEvent: L.LeafletKeyboardEvent) => {
    const orig = (leafletEvent as { originalEvent?: globalThis.KeyboardEvent })?.originalEvent;
    if (!orig) return;
    if (orig.key === 'Enter' || orig.key === ' ' || orig.key === 'Spacebar') {
      orig.preventDefault();
      orig.stopPropagation();
      onActivate();
      return;
    }
    onKeyDown(orig);
  });
}

export function createAerialCameraIcon(view: HistoricAerialView): L.DivIcon {
  const html = `
    <div style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;">
      <div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:#1F4E5F;color:#FFFFFF;border:2px solid #FFFFFF;box-shadow:0 2px 6px rgba(30,28,26,0.42);font-size:12px;font-weight:700;font-family:Inter,system-ui,sans-serif;" title="${view.archiveRef} (${view.year})">
        <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/>
          <circle cx="12" cy="13" r="3"/>
        </svg>
      </div>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-aerial-pin',
    html,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -22],
  });
}

export function syncAerialMarkerA11y(
  marker: L.Marker,
  view: HistoricAerialView,
  isRovingTarget: boolean
) {
  const el = marker.getElement?.();
  if (!el) return;
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', isRovingTarget ? '0' : '-1');
  el.setAttribute(
    'aria-label',
    `${view.archiveRef} (${view.year}) aerial viewpoint — ${view.title}`
  );
}

export function syncBoreholeMarkerA11y(
  marker: L.Marker,
  bh: BgsBoreholeRecord,
  isRovingTarget: boolean
) {
  const el = marker.getElement?.();
  if (!el) return;
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', isRovingTarget ? '0' : '-1');
  el.setAttribute(
    'aria-label',
    `${bh.id} (${bh.year}) BGS borehole — ${bh.series}, ${bh.depthLabel}`
  );
}

export function syncStatutoryHeritageMarkerA11y(
  marker: L.Marker,
  rec: StatutoryHeritageRecord,
  isRovingTarget: boolean
) {
  const el = marker.getElement?.();
  if (!el) return;
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', isRovingTarget ? '0' : '-1');
  el.setAttribute('aria-label', `${rec.designation} (${rec.reference}) — ${rec.name}`);
}

export function matchesPinFilter(landmark: MapLandmark, filter: PinFilter): boolean {
  if (filter === 'All') return true;
  if (filter in COMPOSITE_MAP_PIN_FILTERS) {
    const members = COMPOSITE_MAP_PIN_FILTERS[filter as keyof typeof COMPOSITE_MAP_PIN_FILTERS];
    return (members as readonly MapPinCategory[]).includes(landmark.category);
  }
  return landmark.category === filter;
}

export const PIN_FILTER_COUNTS: Readonly<Record<PinFilter, number>> = Object.fromEntries(
  MAP_PIN_FILTER_IDS.map((filter) => [
    filter,
    filter === 'All'
      ? MAP_LANDMARKS.length
      : MAP_LANDMARKS.filter((l) => matchesPinFilter(l, filter)).length,
  ])
) as Readonly<Record<PinFilter, number>>;

export const BOREHOLE_PDF_SCAN_COUNT = BGS_BOREHOLES.filter((bh) => Boolean(bh.scanUrl)).length;
export const BOREHOLE_GEORECORDS_COUNT = BGS_BOREHOLES.length - BOREHOLE_PDF_SCAN_COUNT;

export const LANDMARK_BY_ID: ReadonlyMap<string, MapLandmark> = new Map(
  MAP_LANDMARKS.map((landmark) => [landmark.id, landmark])
);

export const LANDMARK_WALK_BY_ID: ReadonlyMap<string, WalkingDistanceInfo> = new Map(
  MAP_LANDMARKS.map((landmark) => [
    landmark.id,
    getWalkingDistanceFromHome(landmark.lat, landmark.lon),
  ])
);

export const MAP_PIN_CATEGORY_COLORS: Readonly<Record<PinFilter, string>> = {
  All: ARCHIVAL_PALETTE.potteriesBrick,
  '962 & Terrace': ARCHIVAL_PALETTE.potteriesBrick,
  'Core Landmark': ARCHIVAL_PALETTE.potteriesBrick,
  'Terrace & Architecture': ARCHIVAL_PALETTE.blueBrick,
  'Waterway & Canal': '#1F5E5B',
  'Railway & Transport': '#5C4738',
  'Civic & Heritage': '#3E5C45',
  'Historic Photo': ARCHIVAL_PALETTE.blueBrick,
  'Geology & Mining': '#7C5A3B',
};

export const MAP_LEGEND_ITEMS: readonly {
  readonly id: string;
  readonly label: string;
  readonly color: string;
}[] = [
  { id: 'target', label: '962 Target', color: MAP_PIN_CATEGORY_COLORS['962 & Terrace'] },
  { id: 'core', label: 'Core Landmark', color: MAP_PIN_CATEGORY_COLORS['Core Landmark'] },
  { id: 'photo', label: 'Corridor Photo', color: MAP_PIN_CATEGORY_COLORS['Historic Photo'] },
  { id: 'civic', label: 'Civic & Heritage', color: MAP_PIN_CATEGORY_COLORS['Civic & Heritage'] },
  {
    id: 'waterway',
    label: 'Waterway & Canal',
    color: MAP_PIN_CATEGORY_COLORS['Waterway & Canal'],
  },
  {
    id: 'railway',
    label: 'Railway & Transport',
    color: MAP_PIN_CATEGORY_COLORS['Railway & Transport'],
  },
  {
    id: 'geology',
    label: 'Geology & Mining',
    color: MAP_PIN_CATEGORY_COLORS['Geology & Mining'],
  },
];

export const PUBLIC_MAP_LEGEND_ITEMS = MAP_LEGEND_ITEMS.filter((item) => item.id !== 'target');

function getPinColor(landmark: MapLandmark): string {
  if (landmark.isTarget) return MAP_PIN_CATEGORY_COLORS['962 & Terrace'];
  if (landmark.category === 'Geology & Mining') return MAP_PIN_CATEGORY_COLORS['Geology & Mining'];
  if (landmark.category === 'Waterway & Canal') return MAP_PIN_CATEGORY_COLORS['Waterway & Canal'];
  if (landmark.category === 'Railway & Transport') {
    return MAP_PIN_CATEGORY_COLORS['Railway & Transport'];
  }
  if (landmark.category === 'Civic & Heritage') return MAP_PIN_CATEGORY_COLORS['Civic & Heritage'];
  if (landmark.isCoreLandmark) return MAP_PIN_CATEGORY_COLORS['Core Landmark'];
  return MAP_PIN_CATEGORY_COLORS['Historic Photo'];
}

export function createClusterIcon(count: number, hasSelected: boolean): L.DivIcon {
  const size = count >= 10 ? 40 : 34;
  const bg = hasSelected ? ARCHIVAL_PALETTE.potteriesBrick : ARCHIVAL_PALETTE.blueBrick;
  const glow = hasSelected
    ? '0 0 12px rgba(224,159,62,0.7), 0 2px 8px rgba(20,19,17,0.6)'
    : '0 2px 8px rgba(20,19,17,0.55)';
  const html = `
    <div style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:${ARCHIVAL_PALETTE.scrimEspresso};font-weight:700;font-size:13px;font-family:Inter,system-ui,sans-serif;border:2.5px solid ${ARCHIVAL_PALETTE.paperBg};box-shadow:${glow};">
      <span>${count}</span>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-cluster-pin',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export function createBoreholeIcon(hasScan: boolean): L.DivIcon {
  const bg = hasScan ? '#2B593F' : '#8A6220';
  const html = `
    <div style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;">
      <div style="width:12px;height:12px;transform:rotate(45deg);background:${bg};border:2px solid #FFFFFF;box-shadow:0 1px 4px rgba(30,28,26,0.42);"></div>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-borehole-pin',
    html,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -14],
  });
}

export function createStatutoryHeritageIcon(
  designation:
    | 'Conservation Area'
    | 'Grade II Listed Building'
    | 'Grade II* Listed Building'
    | 'Grade II* Registered Park and Garden'
    | 'Scheduled Monument'
): L.DivIcon {
  const bg =
    designation === 'Scheduled Monument'
      ? '#6D28D9'
      : designation === 'Conservation Area'
        ? '#1F5E5B'
        : ARCHIVAL_PALETTE.potteriesBrick;
  const badge =
    designation === 'Scheduled Monument'
      ? 'SM'
      : designation === 'Conservation Area'
        ? 'CA'
        : designation === 'Grade II* Registered Park and Garden' ||
            designation === 'Grade II* Listed Building'
          ? 'II*'
          : 'II';
  const fg =
    designation === 'Scheduled Monument' || designation === 'Conservation Area'
      ? '#FFFFFF'
      : ARCHIVAL_PALETTE.scrimEspresso;
  const html = `
    <div style="display:flex;align-items:center;justify-content:center;width:44px;height:44px;">
      <div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:6px;background:${bg};color:${fg};font-weight:700;font-size:12px;font-family:Inter,system-ui,sans-serif;border:2px solid ${ARCHIVAL_PALETTE.paperBg};box-shadow:0 2px 6px rgba(20,19,17,0.55);">
        <span>${badge}</span>
      </div>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-heritage-pin',
    html,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -18],
  });
}

export function createPinIcon(landmark: MapLandmark, isSelected: boolean): L.DivIcon {
  const fill = isSelected ? ARCHIVAL_PALETTE.potteriesBrick : getPinColor(landmark);
  const size = isSelected ? 36 : landmark.isTarget ? 32 : 26;
  const visualHeight = Math.round(size * 1.2);
  const hitWidth = Math.max(44, size);
  const hitHeight = Math.max(44, visualHeight);
  const topOffset = (hitHeight - visualHeight) / 2;
  const anchorY = Math.round(topOffset + size * 1.15);
  const ring = isSelected
    ? `stroke="${ARCHIVAL_PALETTE.inkPrimary}" stroke-width="2.6"`
    : `stroke="${ARCHIVAL_PALETTE.paperBg}" stroke-width="2"`;
  const isAmberPin = fill === ARCHIVAL_PALETTE.potteriesBrick;
  const shadow =
    isSelected || landmark.isTarget
      ? 'drop-shadow(0 0 8px rgba(224,159,62,0.85)) drop-shadow(0 2px 5px rgba(20,19,17,0.72))'
      : isAmberPin
        ? 'drop-shadow(0 0 5px rgba(224,159,62,0.55)) drop-shadow(0 2px 4px rgba(20,19,17,0.6))'
        : 'drop-shadow(0 2px 4px rgba(20,19,17,0.6))';
  const dotFill = isAmberPin ? ARCHIVAL_PALETTE.scrimEspresso : ARCHIVAL_PALETTE.inkPrimary;
  const html = `
    <div style="display:flex;align-items:center;justify-content:center;width:${hitWidth}px;height:${hitHeight}px;">
      <svg viewBox="0 0 28 34" width="${size}" height="${visualHeight}" style="filter:${shadow};overflow:visible;" aria-hidden="true">
        <path d="M14 1.5C7.1 1.5 1.5 7.1 1.5 14c0 9.1 12.5 18.5 12.5 18.5S26.5 23.1 26.5 14C26.5 7.1 20.9 1.5 14 1.5z" fill="${fill}" ${ring} />
        <circle cx="14" cy="13.5" r="${landmark.isTarget ? '4.8' : '3.8'}" fill="${dotFill}" />
      </svg>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-map-pin',
    html,
    iconSize: [hitWidth, hitHeight],
    iconAnchor: [hitWidth / 2, anchorY],
    popupAnchor: [0, -Math.round(size * 1.05)],
  });
}

export function createNumberedStopIcon(
  stopNumber: number,
  accentColor: string,
  isSelected: boolean,
  isSpotted: boolean
): L.DivIcon {
  const size = isSelected ? 38 : 32;
  const ring = isSelected
    ? `box-shadow:0 0 0 4px ${ARCHIVAL_PALETTE.paperBg}, 0 0 0 6px ${ARCHIVAL_PALETTE.inkPrimary}, 0 3px 8px rgba(30,28,26,0.45);`
    : 'box-shadow:0 0 0 2.5px #FFFFFF, 0 2px 6px rgba(30,28,26,0.38);';
  const checkBadge = isSpotted
    ? '<span style="position:absolute;top:-4px;right:-4px;width:14px;height:14px;border-radius:9999px;background:#3E5C45;color:#FFFFFF;display:flex;align-items:center;justify-content:center;border:1.5px solid #FFFFFF;"><svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.2 6.3 4.8 8.9 9.8 3.4"/></svg></span>'
    : '';
  const html = `
    <div style="position:relative;display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${accentColor};color:#FFFFFF;font-weight:700;font-size:${isSelected ? '15px' : '13px'};font-family:Inter,system-ui,sans-serif;${ring}">
      <span>${stopNumber}</span>
      ${checkBadge}
    </div>
  `;
  return L.divIcon({
    className: 'leek962-trail-stop-pin',
    html,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -Math.round(size / 2)],
  });
}

export function createUserLocationIcon(heading?: number | null): L.DivIcon {
  const hasHeading = typeof heading === 'number' && Number.isFinite(heading);
  const coneHtml = hasHeading
    ? `<span style="position:absolute;inset:-4px;display:flex;align-items:flex-start;justify-content:center;transform:rotate(${Math.round(heading)}deg);pointer-events:none;"><span style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:13px solid rgba(31,94,91,0.58);"></span></span>`
    : '';
  const html = `
    <div style="position:relative;width:28px;height:28px;display:flex;align-items:center;justify-content:center;">
      ${coneHtml}
      <span class="locate-pulse-ring" style="position:absolute;inset:2px;border-radius:9999px;background:rgba(31,94,91,0.35);"></span>
      <span style="position:relative;width:14px;height:14px;border-radius:9999px;background:#1F5E5B;border:2.5px solid #FFFFFF;box-shadow:0 1px 5px rgba(30,28,26,0.4);"></span>
    </div>
  `;
  return L.divIcon({
    className: 'leek962-user-location-pin',
    html,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });
}

export function syncMarkerA11y(
  marker: L.Marker,
  landmark: MapLandmark,
  options: {
    isSelected: boolean;
    isRovingTarget: boolean;
    trailStopNumber?: number;
    extraStopNumbers?: readonly number[];
  }
) {
  const el = marker.getElement?.();
  if (!el) return;
  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', options.isRovingTarget ? '0' : '-1');
  const otherStops = (options.extraStopNumbers ?? []).filter((n) => n !== options.trailStopNumber);
  const stopPrefix = options.trailStopNumber
    ? otherStops.length > 0
      ? `Stop ${options.trailStopNumber} (also Stop ${otherStops.join(', ')}): `
      : `Stop ${options.trailStopNumber}: `
    : '';
  const label = `${stopPrefix}${landmark.title} (${landmark.era})`;
  el.setAttribute('aria-label', label);
  el.setAttribute('aria-pressed', options.isSelected ? 'true' : 'false');
}

type GpsArrivalTarget =
  | {
      kind: 'guided';
      tourId: string;
      stopId: string;
      stopIndex: number;
      stampId: string | null;
      playbackKey: string;
    }
  | {
      kind: 'story';
      story: LocalStorySummary;
      stampId: string | null;
      playbackKey: string;
    }
  | {
      kind: 'landmark';
      landmarkId: string;
      stampId: string | null;
      playbackKey: string;
    };

function resolveGuidedStopStampId(stopId: string, landmarkId: string): string | null {
  if (isStampableWalkthroughId(stopId)) return stopId;
  if (isStampableWalkthroughId(landmarkId)) return landmarkId;
  return null;
}

export function resolveGpsArrivalTarget(
  landmarkId: string,
  options: {
    tourActive: boolean;
    activeTourId: string;
    tourStepIndex?: number;
    autoPlayedKeys?: ReadonlySet<string>;
  }
): GpsArrivalTarget {
  const { tourActive, activeTourId, tourStepIndex = 0, autoPlayedKeys } = options;

  if (tourActive) {
    const activeTour = GUIDED_TOURS.find((t) => t.id === activeTourId);
    if (activeTour) {
      const matches = activeTour.stops
        .map((stop, idx) => ({ stop, idx }))
        .filter(({ stop }) => stop.landmarkId === landmarkId);
      if (matches.length > 0) {
        const keyFor = (stopId: string) => `guided:${activeTour.id}:${stopId}`;
        const currentMatch = matches.find(({ idx }) => idx === tourStepIndex);
        const preferred =
          (currentMatch && !autoPlayedKeys?.has(keyFor(currentMatch.stop.id))
            ? currentMatch
            : undefined) ??
          matches.find(
            ({ idx, stop }) => idx >= tourStepIndex && !autoPlayedKeys?.has(keyFor(stop.id))
          ) ??
          matches.find(({ stop }) => !autoPlayedKeys?.has(keyFor(stop.id))) ??
          currentMatch ??
          matches[0];
        return {
          kind: 'guided',
          tourId: activeTour.id,
          stopId: preferred.stop.id,
          stopIndex: preferred.idx,
          stampId: resolveGuidedStopStampId(preferred.stop.id, preferred.stop.landmarkId),
          playbackKey: keyFor(preferred.stop.id),
        };
      }
    }
  }

  const arrivalStories = getStorySummariesForLandmark(landmarkId);
  const arrivalStory = arrivalStories[0];
  if (arrivalStory) {
    return {
      kind: 'story',
      story: arrivalStory,
      stampId: isStampableWalkthroughId(arrivalStory.id) ? arrivalStory.id : null,
      playbackKey: `story:${arrivalStory.id}`,
    };
  }

  for (const tour of GUIDED_TOURS) {
    const stopIndex = tour.stops.findIndex((s) => s.landmarkId === landmarkId);
    if (stopIndex !== -1) {
      const stop = tour.stops[stopIndex];
      return {
        kind: 'guided',
        tourId: tour.id,
        stopId: stop.id,
        stopIndex,
        stampId: resolveGuidedStopStampId(stop.id, stop.landmarkId),
        playbackKey: `guided:${tour.id}:${stop.id}`,
      };
    }
  }

  return {
    kind: 'landmark',
    landmarkId,
    stampId: isStampableWalkthroughId(landmarkId) ? landmarkId : null,
    playbackKey: `landmark:${landmarkId}`,
  };
}
