// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  BGS_BOREHOLES,
  HISTORIC_AERIAL_VIEWS,
  MAP_LANDMARKS,
  STATUTORY_HERITAGE_RECORDS,
} from '../data/mapData';
import { WALKTHROUGH_SUMMARIES } from '../data/walkthroughsIndex';
import {
  sanitizeExportFilename,
  serializeLandmarksToGeoJson,
  serializeLandmarksToGpx,
  serializeLandmarksToKml,
  serializeMeasureToGeoJson,
  serializeMeasureToGpx,
  serializeWalkthroughToGeoJson,
  serializeWalkthroughToGpx,
  serializeWalkthroughToKml,
} from './spatialExport';
import { buildMultiStopWalkingDirectionsUrl } from './walkingDistance';

describe('spatialExport GPX 1.1 & GeoJSON serializers', () => {
  it('escapes XML special characters and sanitizes filenames', () => {
    const sampleWalkthrough = WALKTHROUGH_SUMMARIES[0];
    const gpxWithSpecialChars = serializeWalkthroughToGpx({
      ...sampleWalkthrough,
      title: `Trains & Canal <"Walk"> '1899'`,
    });
    expect(gpxWithSpecialChars).toContain(
      '<name>Trains &amp; Canal &lt;&quot;Walk&quot;&gt; &apos;1899&apos;</name>'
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
    expect(points[0].properties.stampId).toBe(trail.stops[0].stampId);
  });

  it('serializes corridor landmarks and Measure distance/area geometry (closing polygon rings)', () => {
    const subset = MAP_LANDMARKS.slice(0, 3);
    const lmGpx = serializeLandmarksToGpx(subset);
    expect(lmGpx).toContain('<wpt ');
    expect(lmGpx).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/);

    const lmGeo = JSON.parse(serializeLandmarksToGeoJson(subset)) as {
      type: string;
      features: Array<{
        geometry: { type: string; coordinates: [number, number] };
        properties: Record<string, unknown>;
      }>;
    };
    expect(lmGeo.type).toBe('FeatureCollection');
    expect(lmGeo.features).toHaveLength(3);
    expect(lmGeo.features[0].geometry.coordinates[0]).toBeCloseTo(subset[0].lon, 5);
    expect(lmGeo.features[0].properties.sourceIds).toEqual(subset[0].sourceIds ?? []);
    expect(lmGeo.features[0].properties.gridSquare).toBe(subset[0].gridSquare ?? null);
    expect(lmGeo.features[0].properties.isCoreLandmark).toBe(Boolean(subset[0].isCoreLandmark));
    expect(lmGeo.features[0].properties.isTarget).toBe(Boolean(subset[0].isTarget));
    expect(lmGeo.features[0].properties.imageFile).toBe(subset[0].imageFile ?? null);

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
    expect(waypoints).toHaveLength(9);
  });

  it('Wave 55: serializes boreholes, statutory heritage, and aerial views into GPX 1.1 and RFC 7946 GeoJSON with layer tags', () => {
    const layers = {
      boreholes: BGS_BOREHOLES.slice(0, 2),
      statutoryHeritage: STATUTORY_HERITAGE_RECORDS.slice(0, 2),
      aerialViews: HISTORIC_AERIAL_VIEWS.slice(0, 2),
    };
    const landmarks = MAP_LANDMARKS.slice(0, 1);

    const gpx = serializeLandmarksToGpx(landmarks, '962 Leek Road Layers & Views', layers);
    expect(gpx.match(/<wpt /g)).toHaveLength(1 + 2 + 2 + 2);
    expect(gpx).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/);
    expect(gpx).toContain(BGS_BOREHOLES[0].id);
    expect(gpx).toContain(STATUTORY_HERITAGE_RECORDS[0].name.replace(/&/g, '&amp;'));
    expect(gpx).toContain(HISTORIC_AERIAL_VIEWS[0].archiveRef);

    const geo = JSON.parse(serializeLandmarksToGeoJson(landmarks, layers)) as {
      type: string;
      features: Array<{
        geometry: { type: string; coordinates: [number, number] };
        properties: { layer: string; id: string };
      }>;
    };
    expect(geo.type).toBe('FeatureCollection');
    expect(geo.features).toHaveLength(7);

    const byLayer = (layerName: string) =>
      geo.features.filter((f) => f.properties.layer === layerName);
    expect(byLayer('landmark')).toHaveLength(1);
    expect(byLayer('borehole')).toHaveLength(2);
    expect(byLayer('statutory-heritage')).toHaveLength(2);
    expect(byLayer('aerial-view')).toHaveLength(2);

    // Verify RFC 7946 [lon, lat] coordinate order for borehole and heritage features
    expect(byLayer('borehole')[0].geometry.coordinates[0]).toBeCloseTo(BGS_BOREHOLES[0].lon, 5);
    expect(byLayer('borehole')[0].geometry.coordinates[1]).toBeCloseTo(BGS_BOREHOLES[0].lat, 5);
    expect(byLayer('statutory-heritage')[0].geometry.coordinates[0]).toBeCloseTo(
      STATUTORY_HERITAGE_RECORDS[0].lon,
      5
    );
    expect(byLayer('aerial-view')[0].geometry.coordinates[0]).toBeCloseTo(
      HISTORIC_AERIAL_VIEWS[0].lon,
      5
    );
  });

  it('Wave 65: preserves secondaryImageFiles, borehole/heritage/aerial metadata in GeoJSON and emits GPX <link> elements', () => {
    const landmarkWithSecondary =
      MAP_LANDMARKS.find((lm) => (lm.secondaryImageFiles?.length ?? 0) > 0) ?? MAP_LANDMARKS[0];
    const borehole = BGS_BOREHOLES.find((b) => Boolean(b.scanUrl)) ?? BGS_BOREHOLES[0];
    const heritage = STATUTORY_HERITAGE_RECORDS[0];
    const aerial = HISTORIC_AERIAL_VIEWS[0];
    const layers = {
      boreholes: [borehole],
      statutoryHeritage: [heritage],
      aerialViews: [aerial],
    };

    const gpx = serializeLandmarksToGpx([landmarkWithSecondary], 'Wave 65 Links', layers);
    expect(borehole.scanUrl).toBeDefined();
    expect(gpx).toContain(`<link href="${(borehole.scanUrl ?? '').replace(/&/g, '&amp;')}">`);
    expect(gpx).toContain(`<link href="${heritage.url.replace(/&/g, '&amp;')}">`);
    expect(gpx).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/);

    const geo = JSON.parse(serializeLandmarksToGeoJson([landmarkWithSecondary], layers)) as {
      features: Array<{ properties: Record<string, unknown> }>;
    };
    const byLayer = (name: string) => geo.features.find((f) => f.properties.layer === name);

    const lmProps = byLayer('landmark')?.properties;
    expect(lmProps?.secondaryImageFiles).toEqual(landmarkWithSecondary.secondaryImageFiles ?? []);

    const bhProps = byLayer('borehole')?.properties;
    expect(bhProps?.location).toBe(borehole.location);
    expect(bhProps?.accessNote).toBe(borehole.accessNote ?? null);
    expect(bhProps?.landmarkId).toBe(borehole.landmarkId ?? null);
    expect(bhProps?.sourceId).toBe(borehole.sourceId ?? null);

    const shProps = byLayer('statutory-heritage')?.properties;
    expect(shProps?.distanceNote).toBe(heritage.distanceNote);
    expect(shProps?.designatedDate).toBe(heritage.designatedDate);
    expect(shProps?.landmarkId).toBe(heritage.landmarkId ?? null);
    expect(shProps?.sourceId).toBe(heritage.sourceId ?? null);

    const avProps = byLayer('aerial-view')?.properties;
    expect(avProps?.imageFile).toBe(aerial.imageFile ?? null);

    // Wave 91: GPX landmarks emit archive <link> and <cmt> sourceIds; GeoJSON boreholes always emit null-safe scanUrl
    expect(gpx).toContain(
      '<link href="https://962-leek-road-history.bobbymichaeldean.workers.dev/#tab=map'
    );
    if (landmarkWithSecondary.sourceIds.length > 0) {
      expect(gpx).toContain('<cmt>Sources:');
    }
    const boreholeWithoutScan = BGS_BOREHOLES.find((b) => !b.scanUrl);
    if (boreholeWithoutScan) {
      const geoNoScan = JSON.parse(
        serializeLandmarksToGeoJson([], { boreholes: [boreholeWithoutScan] })
      ) as { features: Array<{ properties: Record<string, unknown> }> };
      expect(geoNoScan.features[0].properties).toHaveProperty('scanUrl', null);
    }
  });

  it('emits canonical #tab=map&item= permalinks, OSGB E/N, walkthrough kind/durationLabel, and KML ExtendedData', () => {
    const landmark = MAP_LANDMARKS[0];
    const borehole = BGS_BOREHOLES[0];
    const heritage = STATUTORY_HERITAGE_RECORDS[0];
    const aerial = HISTORIC_AERIAL_VIEWS[0];
    const layers = {
      boreholes: [borehole],
      statutoryHeritage: [heritage],
      aerialViews: [aerial],
    };

    const gpx = serializeLandmarksToGpx([landmark], 'Canonical Permalinks', layers);
    expect(gpx).toContain(`#tab=map&amp;item=${encodeURIComponent(landmark.id)}`);
    expect(gpx).not.toContain('#tab=map&amp;lm=');

    const kml = serializeLandmarksToKml([landmark], 'Canonical KML', layers);
    expect(kml).toContain('<ExtendedData>');
    expect(kml).toContain('<Data name="layer"><value>landmark</value></Data>');
    expect(kml).toContain('<Data name="layer"><value>borehole</value></Data>');
    expect(kml).toContain('<Data name="layer"><value>statutory-heritage</value></Data>');
    expect(kml).toContain('<Data name="layer"><value>aerial-view</value></Data>');
    expect(kml).toContain('<Data name="osgbEasting"><value>');
    expect(kml).toContain('<Data name="osgbNorthing"><value>');
    expect(kml).toContain(`#tab=map&amp;item=${encodeURIComponent(landmark.id)}`);
    expect(kml).not.toContain('#tab=map&amp;lm=');
    expect(kml).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/);

    const geo = JSON.parse(serializeLandmarksToGeoJson([landmark], layers)) as {
      features: Array<{ properties: Record<string, unknown> }>;
    };
    for (const f of geo.features) {
      expect(typeof f.properties.osgbEasting).toBe('number');
      expect(typeof f.properties.osgbNorthing).toBe('number');
    }
    const lmGeo = geo.features.find((f) => f.properties.layer === 'landmark');
    const avGeo = geo.features.find((f) => f.properties.layer === 'aerial-view');
    expect(lmGeo?.properties.archiveUrl).toContain(
      `#tab=map&item=${encodeURIComponent(landmark.id)}`
    );
    expect(avGeo?.properties.archiveUrl).toContain(
      `#tab=gallery&img=${encodeURIComponent(aerial.imageFile)}`
    );

    const wt = WALKTHROUGH_SUMMARIES[0];
    const wtGeo = JSON.parse(serializeWalkthroughToGeoJson(wt)) as {
      features: Array<{ geometry: { type: string }; properties: Record<string, unknown> }>;
    };
    const wtPoint = wtGeo.features.find((f) => f.geometry.type === 'Point');
    const wtLine = wtGeo.features.find((f) => f.geometry.type === 'LineString');
    expect(wtPoint?.properties.kind).toBe(wt.kind);
    expect(wtPoint?.properties.durationLabel).toBe(wt.durationLabel ?? null);
    expect(typeof wtPoint?.properties.osgbEasting).toBe('number');
    expect(typeof wtPoint?.properties.osgbNorthing).toBe('number');
    expect(wtLine?.properties.kind).toBe(wt.kind);
    expect(wtLine?.properties.durationLabel).toBe(wt.durationLabel ?? null);

    const wtKml = serializeWalkthroughToKml(wt);
    expect(wtKml).toContain('<ExtendedData>');
    expect(wtKml).toContain('<Data name="layer"><value>walkthrough-stop</value></Data>');
    expect(wtKml).toContain('<Data name="layer"><value>walkthrough-route</value></Data>');
    expect(wtKml).not.toContain('#tab=map&amp;lm=');
    expect(wtKml).not.toMatch(/&(?!amp;|lt;|gt;|quot;|apos;)/);
  });
});
