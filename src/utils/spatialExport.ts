import type {
  BgsBoreholeRecord,
  HistoricAerialView,
  MapLandmark,
  StatutoryHeritageRecord,
} from '../data/mapData';
import type { WalkthroughSummary } from '../data/walkthroughsIndex';

interface SpatialExportLayers {
  boreholes?: readonly BgsBoreholeRecord[];
  statutoryHeritage?: readonly StatutoryHeritageRecord[];
  aerialViews?: readonly HistoricAerialView[];
}

/**
 * Escapes XML special characters so GPX text nodes remain strictly well-formed.
 */
function escapeXml(value: string): string {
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
      stampId: stop.stampId,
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
 * Serializes a collection of `MapLandmark` records (plus optional active borehole,
 * statutory heritage, and historic aerial viewpoint layers) into GPX 1.1 waypoints.
 */
export function serializeLandmarksToGpx(
  landmarks: readonly MapLandmark[],
  name = '962 Leek Road Corridor Landmarks',
  layers?: SpatialExportLayers
): string {
  const waypointBlocks: string[] = landmarks.map((lm) => {
    const desc = escapeXml(`${lm.era} · ${lm.gridRef} · ${lm.summary}`);
    const archiveHref = `https://bd94fd.github.io/962-leek-road-history/#tab=map&lm=${encodeURIComponent(lm.id)}`;
    const wptLines = [
      `  <wpt lat="${formatCoord(lm.lat)}" lon="${formatCoord(lm.lon)}">`,
      `    <name>${escapeXml(lm.title)}</name>`,
    ];
    if (lm.sourceIds && lm.sourceIds.length > 0) {
      wptLines.push(`    <cmt>${escapeXml(`Sources: ${lm.sourceIds.join(', ')}`)}</cmt>`);
    }
    wptLines.push(
      `    <desc>${desc}</desc>`,
      `    <link href="${escapeXml(archiveHref)}"><text>962 Leek Road Archive</text></link>`,
      `    <type>${escapeXml(lm.category)}</type>`,
      '  </wpt>'
    );
    return wptLines.join('\n');
  });

  for (const bh of layers?.boreholes ?? []) {
    const desc = escapeXml(`${bh.series} · ${bh.depthLabel}`);
    const wptLines = [
      `  <wpt lat="${formatCoord(bh.lat)}" lon="${formatCoord(bh.lon)}">`,
      `    <name>${escapeXml(`${bh.id} (${bh.year})`)}</name>`,
    ];
    if (bh.sourceId) {
      wptLines.push(`    <cmt>${escapeXml(`Sources: ${bh.sourceId}`)}</cmt>`);
    }
    wptLines.push(`    <desc>${desc}</desc>`);
    if (bh.scanUrl) {
      wptLines.push(
        `    <link href="${escapeXml(bh.scanUrl)}"><text>BGS SOBI Borehole Scan</text></link>`
      );
    }
    wptLines.push('    <type>BGS Borehole</type>', '  </wpt>');
    waypointBlocks.push(wptLines.join('\n'));
  }

  for (const rec of layers?.statutoryHeritage ?? []) {
    const desc = escapeXml(`${rec.designation} · ${rec.reference} · ${rec.authority}`);
    const wptLines = [
      `  <wpt lat="${formatCoord(rec.lat)}" lon="${formatCoord(rec.lon)}">`,
      `    <name>${escapeXml(rec.name)}</name>`,
    ];
    if (rec.sourceId) {
      wptLines.push(`    <cmt>${escapeXml(`Sources: ${rec.sourceId}`)}</cmt>`);
    }
    wptLines.push(`    <desc>${desc}</desc>`);
    if (rec.url) {
      wptLines.push(
        `    <link href="${escapeXml(rec.url)}"><text>${escapeXml(rec.authority)}</text></link>`
      );
    }
    wptLines.push(`    <type>${escapeXml(rec.designation)}</type>`, '  </wpt>');
    waypointBlocks.push(wptLines.join('\n'));
  }

  for (const view of layers?.aerialViews ?? []) {
    const desc = escapeXml(`${view.viewDirection} · ${view.title} (${view.year})`);
    const archiveHref = `https://bd94fd.github.io/962-leek-road-history/#tab=gallery&img=${encodeURIComponent(view.imageFile)}`;
    const wptLines = [
      `  <wpt lat="${formatCoord(view.lat)}" lon="${formatCoord(view.lon)}">`,
      `    <name>${escapeXml(`${view.archiveRef} (${view.year}) — ${view.title}`)}</name>`,
    ];
    if (view.sourceId) {
      wptLines.push(`    <cmt>${escapeXml(`Sources: ${view.sourceId}`)}</cmt>`);
    }
    wptLines.push(
      `    <desc>${desc}</desc>`,
      `    <link href="${escapeXml(archiveHref)}"><text>962 Leek Road Archive</text></link>`,
      '    <type>Historic Aerial Viewpoint</type>',
      '  </wpt>'
    );
    waypointBlocks.push(wptLines.join('\n'));
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<gpx version="1.1" creator="962 Leek Road Archive" xmlns="http://www.topografix.com/GPX/1/1">',
    '  <metadata>',
    `    <name>${escapeXml(name)}</name>`,
    '  </metadata>',
    waypointBlocks.join('\n'),
    '</gpx>',
    '',
  ].join('\n');
}

/**
 * Serializes a collection of `MapLandmark` records (plus optional active borehole,
 * statutory heritage, and historic aerial viewpoint layers) into RFC 7946 GeoJSON Point features.
 */
export function serializeLandmarksToGeoJson(
  landmarks: readonly MapLandmark[],
  layers?: SpatialExportLayers
): string {
  const features: Array<{
    type: 'Feature';
    geometry: { type: 'Point'; coordinates: [number, number] };
    properties: Record<string, unknown>;
  }> = landmarks.map((lm) => ({
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [Number(lm.lon.toFixed(6)), Number(lm.lat.toFixed(6))],
    },
    properties: {
      layer: 'landmark',
      id: lm.id,
      title: lm.title,
      shortTitle: lm.shortTitle,
      category: lm.category,
      era: lm.era,
      gridRef: lm.gridRef,
      gridSquare: lm.gridSquare ?? null,
      isCoreLandmark: Boolean(lm.isCoreLandmark),
      isTarget: Boolean(lm.isTarget),
      imageFile: lm.imageFile,
      secondaryImageFiles: lm.secondaryImageFiles ?? [],
      sourceIds: lm.sourceIds,
      summary: lm.summary,
    },
  }));

  for (const bh of layers?.boreholes ?? []) {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [Number(bh.lon.toFixed(6)), Number(bh.lat.toFixed(6))],
      },
      properties: {
        layer: 'borehole',
        id: bh.id,
        year: bh.year,
        series: bh.series,
        location: bh.location,
        depthLabel: bh.depthLabel,
        depthRecorded: bh.depthRecorded,
        scanUrl: bh.scanUrl ?? null,
        accessNote: bh.accessNote,
        landmarkId: bh.landmarkId,
        sourceId: bh.sourceId,
      },
    });
  }

  for (const rec of layers?.statutoryHeritage ?? []) {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [Number(rec.lon.toFixed(6)), Number(rec.lat.toFixed(6))],
      },
      properties: {
        layer: 'statutory-heritage',
        id: rec.id,
        name: rec.name,
        designation: rec.designation,
        reference: rec.reference,
        distanceNote: rec.distanceNote,
        designatedDate: rec.designatedDate ?? null,
        authority: rec.authority,
        url: rec.url,
        landmarkId: rec.landmarkId ?? null,
        sourceId: rec.sourceId,
      },
    });
  }

  for (const view of layers?.aerialViews ?? []) {
    features.push({
      type: 'Feature',
      geometry: {
        type: 'Point',
        coordinates: [Number(view.lon.toFixed(6)), Number(view.lat.toFixed(6))],
      },
      properties: {
        layer: 'aerial-view',
        id: view.id,
        archiveRef: view.archiveRef,
        year: view.year,
        title: view.title,
        viewDirection: view.viewDirection,
        imageFile: view.imageFile,
        sourceId: view.sourceId,
      },
    });
  }

  return `${JSON.stringify(
    {
      type: 'FeatureCollection',
      name: '962 Leek Road Corridor Landmarks',
      features,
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
