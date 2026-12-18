// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { MAP_LANDMARKS } from '../data/mapData';
import { WALKTHROUGH_SUMMARIES } from '../data/walkthroughsIndex';
import {
  escapeXml,
  sanitizeExportFilename,
  serializeLandmarksToGeoJson,
  serializeLandmarksToGpx,
  serializeMeasureToGeoJson,
  serializeMeasureToGpx,
  serializeWalkthroughToGeoJson,
  serializeWalkthroughToGpx,
} from './spatialExport';
import { buildMultiStopWalkingDirectionsUrl, MAX_GOOGLE_MAPS_WAYPOINTS } from './walkingDistance';

describe('spatialExport GPX 1.1 & GeoJSON serializers', () => {
  it('escapes XML special characters and sanitizes filenames', () => {
    expect(escapeXml(`Trains & Canal <"Walk"> '1899'`)).toBe(
      'Trains &amp; Canal &lt;&quot;Walk&quot;&gt; &apos;1899&apos;'
    );
    expect(sanitizeExportFilename('Trains & Canal Walk!', 'gpx')).toBe('trains-canal-walk.gpx');
    expect(sanitizeExportFilename('   ', 'geojson')).toBe('bucknall-archive.geojson');
  });

  it('serializes a walking trail into well-formed GPX 1.1 with escaped metadata, wpt, and rte', () => {
    const trail = WALKTHROUGH_SUMMARIES[0];
    const gpx = serializeWalkthroughToGpx(trail);

    expect(gpx).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(gpx).toContain('version="1.1"');
    expect(gpx).toContain('xmlns="http://www.topografix.com/GPX/1/1"');
    expect(gpx).toContain('<wpt ');
    expect(gpx).toContain('<rte>');
    expect(gpx).toContain('<rtept ');
    // Ampersands in trail titles (e.g. "Trains & Canal Walk") must be XML-escaped
    expect(gpx).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/);
  });

  it('serializes a walking trail into RFC 7946 GeoJSON with [lon, lat] Points and connecting LineString', () => {
    const trail = WALKTHROUGH_SUMMARIES[0];
    const parsed = JSON.parse(serializeWalkthroughToGeoJson(trail)) as {
      type: string;
      features: Array<{
        type: string;
        geometry: { type: string; coordinates: unknown };
        properties: Record<string, unknown>;
      }>;
    };

    expect(parsed.type).toBe('FeatureCollection');
    const points = parsed.features.filter((f) => f.geometry.type === 'Point');
    const lines = parsed.features.filter((f) => f.geometry.type === 'LineString');
    expect(points).toHaveLength(trail.stops.length);
    expect(lines).toHaveLength(1);

    // Verify RFC 7946 [longitude, latitude] order
    const firstCoords = points[0].geometry.coordinates as [number, number];
    expect(firstCoords[0]).toBeCloseTo(trail.stops[0].lon, 5);
    expect(firstCoords[1]).toBeCloseTo(trail.stops[0].lat, 5);
  });

  it('serializes corridor landmarks and Measure distance/area geometry (closing polygon rings)', () => {
    const subset = MAP_LANDMARKS.slice(0, 3);
    const lmGpx = serializeLandmarksToGpx(subset);
    expect(lmGpx).toContain('<wpt ');
    expect(lmGpx).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/);

    const lmGeo = JSON.parse(serializeLandmarksToGeoJson(subset)) as {
      type: string;
      features: Array<{ geometry: { type: string; coordinates: [number, number] } }>;
    };
    expect(lmGeo.type).toBe('FeatureCollection');
    expect(lmGeo.features).toHaveLength(3);
    expect(lmGeo.features[0].geometry.coordinates[0]).toBeCloseTo(subset[0].lon, 5);

    const pts: [number, number][] = [
      [53.02656, -2.15276],
      [53.0275, -2.151],
      [53.0258, -2.1505],
    ];
    const distGeo = JSON.parse(serializeMeasureToGeoJson(pts, 'distance'));
    expect(distGeo.features[0].geometry.type).toBe('LineString');
    expect(distGeo.features[0].geometry.coordinates).toHaveLength(3);

    const areaGeo = JSON.parse(serializeMeasureToGeoJson(pts, 'area'));
    expect(areaGeo.features[0].geometry.type).toBe('Polygon');
    const ring = areaGeo.features[0].geometry.coordinates[0] as [number, number][];
    expect(ring).toHaveLength(4);
    expect(ring[0]).toEqual(ring[ring.length - 1]); // closed linear ring

    const areaGpx = serializeMeasureToGpx(pts, 'area');
    expect(areaGpx.match(/<trkpt /g)).toHaveLength(4);
  });

  it('builds Google Maps multi-stop walking directions URLs and caps intermediate waypoints at 9', () => {
    expect(buildMultiStopWalkingDirectionsUrl([])).toBeNull();

    const singleUrl = buildMultiStopWalkingDirectionsUrl([{ lat: 53.02656, lon: -2.15276 }]);
    expect(singleUrl).toContain('destination=53.026560%2C-2.152760');
    expect(singleUrl).toContain('travelmode=walking');

    // 14 stops -> 1 origin + 1 destination + 12 intermediates -> capped to 9 intermediates
    const manyStops = Array.from({ length: 14 }, (_, idx) => ({
      lat: 53.02 + idx * 0.001,
      lon: -2.15 - idx * 0.001,
    }));
    const multiUrl = buildMultiStopWalkingDirectionsUrl(manyStops);
    expect(multiUrl).not.toBeNull();
    const parsedUrl = new URL(multiUrl as string);
    expect(parsedUrl.searchParams.get('travelmode')).toBe('walking');
    expect(parsedUrl.searchParams.get('origin')).toBe('53.020000,-2.150000');
    expect(parsedUrl.searchParams.get('destination')).toBe('53.033000,-2.163000');
    const waypoints = (parsedUrl.searchParams.get('waypoints') ?? '').split('|').filter(Boolean);
    expect(waypoints).toHaveLength(MAX_GOOGLE_MAPS_WAYPOINTS);
    expect(MAX_GOOGLE_MAPS_WAYPOINTS).toBe(9);
  });
});
