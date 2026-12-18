import type { MapLandmark } from '../data/mapData';
import type { WalkthroughSummary } from '../data/walkthroughsIndex';

/**
 * Escapes XML special characters so GPX text nodes remain strictly well-formed.
 */
export function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/**
 * Sanitizes a user-facing title into a safe lowercase export filename.
 */
export function sanitizeExportFilename(base: string, ext: 'gpx' | 'geojson'): string {
  const slug = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return `${slug || 'bucknall-archive'}.${ext}`;
}

function formatCoord(value: number): string {
  return value.toFixed(6);
}

/**
 * Serializes a walking trail or guided tour (`WalkthroughSummary`) into GPX 1.1 XML
 * containing ordered waypoints (`<wpt>`) and a connecting route (`<rte>`).
 */
export function serializeWalkthroughToGpx(walkthrough: WalkthroughSummary): string {
  const titleXml = escapeXml(walkthrough.title);
  const descXml = escapeXml(walkthrough.subtitle);

  const waypointsXml = walkthrough.stops
    .map((stop, idx) => {
      const name = escapeXml(`${idx + 1}. ${stop.title}`);
      const desc = escapeXml(`${stop.era} — ${stop.shortTitle}`);
      return [
        `  <wpt lat="${formatCoord(stop.lat)}" lon="${formatCoord(stop.lon)}">`,
        `    <name>${name}</name>`,
        `    <desc>${desc}</desc>`,
        `    <type>${escapeXml(stop.era)}</type>`,
        '  </wpt>',
      ].join('\n');
    })
    .join('\n');

  const routePointsXml = walkthrough.stops
    .map((stop, idx) => {
      const name = escapeXml(`${idx + 1}. ${stop.shortTitle}`);
      return [
        `    <rtept lat="${formatCoord(stop.lat)}" lon="${formatCoord(stop.lon)}">`,
        `      <name>${name}</name>`,
        '    </rtept>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="962 Leek Road Archive" xmlns="http://www.topografix.com/GPX/1/1">',
    '  <metadata>',
    `    <name>${titleXml}</name>`,
    `    <desc>${descXml}</desc>`,
    '  </metadata>',
    waypointsXml,
    '  <rte>',
    `    <name>${titleXml}</name>`,
    `    <desc>${descXml}</desc>`,
    routePointsXml,
    '  </rte>',
    '</gpx>',
    '',
  ].join('\n');
}

/**
 * Serializes a walking trail or guided tour (`WalkthroughSummary`) into RFC 7946 GeoJSON
 * (`[longitude, latitude]` coordinate order) with Point stops and a connecting LineString.
 */
export function serializeWalkthroughToGeoJson(walkthrough: WalkthroughSummary): string {
  const pointFeatures = walkthrough.stops.map((stop, idx) => ({
    type: 'Feature' as const,
    geometry: {
      type: 'Point' as const,
      coordinates: [Number(stop.lon.toFixed(6)), Number(stop.lat.toFixed(6))],
    },
    properties: {
      stopNumber: idx + 1,
      id: stop.id,
      landmarkId: stop.landmarkId,
      title: stop.title,
      shortTitle: stop.shortTitle,
      era: stop.era,
      walkthroughId: walkthrough.id,
      walkthroughTitle: walkthrough.title,
    },
  }));

  const features: unknown[] = [...pointFeatures];

  if (walkthrough.stops.length >= 2) {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'LineString',
        coordinates: walkthrough.stops.map((stop) => [
          Number(stop.lon.toFixed(6)),
          Number(stop.lat.toFixed(6)),
        ]),
      },
      properties: {
        id: walkthrough.id,
        title: walkthrough.title,
        subtitle: walkthrough.subtitle,
        kind: walkthrough.kind,
        stopCount: walkthrough.stops.length,
      },
    });
  }

  return `${JSON.stringify(
    {
      type: 'FeatureCollection',
      name: walkthrough.title,
      features,
    },
    null,
    2
  )}\n`;
}

/**
 * Serializes a collection of `MapLandmark` records into GPX 1.1 waypoints.
 */
export function serializeLandmarksToGpx(
  landmarks: readonly MapLandmark[],
  name = '962 Leek Road Corridor Landmarks'
): string {
  const waypointsXml = landmarks
    .map((lm) => {
      const desc = escapeXml(`${lm.era} · ${lm.gridRef} · ${lm.summary}`);
      return [
        `  <wpt lat="${formatCoord(lm.lat)}" lon="${formatCoord(lm.lon)}">`,
        `    <name>${escapeXml(lm.title)}</name>`,
        `    <desc>${desc}</desc>`,
        `    <type>${escapeXml(lm.category)}</type>`,
        '  </wpt>',
      ].join('\n');
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="962 Leek Road Archive" xmlns="http://www.topografix.com/GPX/1/1">',
    '  <metadata>',
    `    <name>${escapeXml(name)}</name>`,
    '  </metadata>',
    waypointsXml,
    '</gpx>',
    '',
  ].join('\n');
}

/**
 * Serializes a collection of `MapLandmark` records into RFC 7946 GeoJSON Point features.
 */
export function serializeLandmarksToGeoJson(landmarks: readonly MapLandmark[]): string {
  return `${JSON.stringify(
    {
      type: 'FeatureCollection',
      name: '962 Leek Road Corridor Landmarks',
      features: landmarks.map((lm) => ({
        type: 'Feature',
        geometry: {
          type: 'Point',
          coordinates: [Number(lm.lon.toFixed(6)), Number(lm.lat.toFixed(6))],
        },
        properties: {
          id: lm.id,
          title: lm.title,
          shortTitle: lm.shortTitle,
          category: lm.category,
          era: lm.era,
          gridRef: lm.gridRef,
          summary: lm.summary,
        },
      })),
    },
    null,
    2
  )}\n`;
}

/**
 * Serializes custom Measure-bar geometry (`[lat, lon]` points) into GPX 1.1 track XML.
 * In `area` mode, closes the loop by repeating the first vertex.
 */
export function serializeMeasureToGpx(
  points: readonly [number, number][],
  mode: 'distance' | 'area',
  name?: string
): string {
  const trackName = name ?? (mode === 'area' ? 'Measured Area Boundary' : 'Measured Walking Path');
  const ringPoints: [number, number][] =
    mode === 'area' && points.length >= 3 ? [...points, points[0]] : [...points];

  const trkptsXml = ringPoints
    .map(([lat, lon]) => `      <trkpt lat="${formatCoord(lat)}" lon="${formatCoord(lon)}" />`)
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="962 Leek Road Archive" xmlns="http://www.topografix.com/GPX/1/1">',
    '  <metadata>',
    `    <name>${escapeXml(trackName)}</name>`,
    '  </metadata>',
    '  <trk>',
    `    <name>${escapeXml(trackName)}</name>`,
    '    <trkseg>',
    trkptsXml,
    '    </trkseg>',
    '  </trk>',
    '</gpx>',
    '',
  ].join('\n');
}

/**
 * Serializes custom Measure-bar geometry (`[lat, lon]` points) into RFC 7946 GeoJSON:
 * a `LineString` in distance mode or a closed `Polygon` (repeating the first vertex) in area mode.
 */
export function serializeMeasureToGeoJson(
  points: readonly [number, number][],
  mode: 'distance' | 'area'
): string {
  const lonLatCoords = points.map(([lat, lon]) => [Number(lon.toFixed(6)), Number(lat.toFixed(6))]);

  const feature =
    mode === 'area' && lonLatCoords.length >= 3
      ? {
          type: 'Feature',
          geometry: {
            type: 'Polygon',
            coordinates: [[...lonLatCoords, lonLatCoords[0]]],
          },
          properties: {
            measureMode: 'area',
            vertexCount: points.length,
          },
        }
      : {
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: lonLatCoords,
          },
          properties: {
            measureMode: 'distance',
            vertexCount: points.length,
          },
        };

  return `${JSON.stringify(
    {
      type: 'FeatureCollection',
      features: [feature],
    },
    null,
    2
  )}\n`;
}
