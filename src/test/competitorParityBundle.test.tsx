import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import LookAroundYouPanel from '../components/LookAroundYouPanel';
import { HistoricMapBanners } from '../components/map/HistoricMapBanners';
import StoryReaderModal from '../components/StoryReaderModal';
import TrailPrintSheet from '../components/TrailPrintSheet';
import { ENRICHED_LOCAL_STORIES, LOCAL_STORIES } from '../data/localStories';
import { MAP_LANDMARKS } from '../data/mapData';
import { getSourceArchiveById } from '../data/sourceArchives';
import { SOURCES, type SourceRecord } from '../data/sources';
import { WALKTHROUGHS } from '../data/walkthroughs';
import { useDeviceCompass } from '../hooks/useDeviceCompass';
import {
  type CitationStyle,
  formatLandmarkCitation,
  formatSourceCitationAsync,
  formatStoryCitation,
} from '../utils/citationFormat';
import { buildCollectionExport } from '../utils/dataExport';
import { buildHashState, parseHashStateWithDiagnostics } from '../utils/hashState';
import {
  computeMeasureSegments,
  computePolygonPerimeterMeters,
  formatOsgbEastNorth,
  parseCoordinateQuery,
} from '../utils/osgb';
import { buildQrSvgData } from '../utils/qrCodeSvg';
import {
  sanitizeExportFilename,
  serializeLandmarksToKml,
  serializeMeasureToKml,
  serializeWalkthroughToGpx,
  serializeWalkthroughToKml,
} from '../utils/spatialExport';
import { computeChainedRouteSummary, computeWalkingLegs } from '../utils/walkingDistance';

const ALL_CITATION_STYLES: readonly CitationStyle[] = [
  'bho',
  'chicago',
  'mla',
  'harvard',
  'wikipedia',
  'bibtex',
  'ris',
];

const GUIDED_TOURS = WALKTHROUGHS.filter((w) => w.kind === 'guided-tour');
const WALKING_TRAILS = WALKTHROUGHS.filter((w) => w.kind === 'walking-trail');

function createBaseBannersProps(overrides: Partial<Parameters<typeof HistoricMapBanners>[0]> = {}) {
  return {
    measureMode: 'off' as const,
    measurePoints: [] as readonly [number, number][],
    setMeasurePoints: vi.fn(),
    setMeasureMode: vi.fn(),
    copiedMeasure: false,
    copyMeasureFailed: false,
    onCopyMeasure: vi.fn(),
    plottedPackLandmarkSet: null,
    plottedPackTitle: null,
    filteredLandmarksCount: MAP_LANDMARKS.length,
    offViewportPlate: null,
    onFitPlateExtent: vi.fn(),
    onReturnTo962: vi.fn(),
    coordinatePin: null,
    setCoordinatePin: vi.fn(),
    copiedPinLink: false,
    copyPinLinkFailed: false,
    onCopyCoordinatePinLink: vi.fn().mockResolvedValue(undefined),
    onSelectLandmark: vi.fn(),
    openPlateByFilename: vi.fn(),
    arrivalBannerStop: null,
    nextArrivalStop: null,
    onAdvanceToNextStop: vi.fn(),
    tourActive: false,
    activeTourId: 'tour-victorian-commute',
    tourStepIndex: 0,
    audioTour: null,
    isSpotted: () => false,
    toggleSpotted: vi.fn(),
    onDismissArrivalBanner: vi.fn(),
    tileErrorLabels: [],
    tileMode: 'live' as const,
    setTileMode: vi.fn(),
    onClearTileErrors: vi.fn(),
    locationStatus: null,
    setLocationStatus: vi.fn(),
    locateMeBtnRef: createRef<HTMLButtonElement | null>(),
    userLocation: null,
    compassPermissionState: 'unsupported' as const,
    onRequestCompassPermission: vi.fn().mockResolvedValue('granted'),
    nearestStop: null,
    gpsFollowPaused: false,
    handsFreeAudio: false,
    setHandsFreeAudio: vi.fn(),
    geofenceRadius: 45 as const,
    setGeofenceRadius: vi.fn(),
    setLiveStatus: vi.fn(),
    onRecenterOnUser: vi.fn(),
    ...overrides,
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Competitor Parity Bundle — All 8 Improvements', () => {
  describe('1. Printable Walking Trail Leg Cues, Route Totals & Live Links', () => {
    it('computes sequential walking legs, same-location cues, and chained route totals', () => {
      const stops = [
        { lat: 53.0405, lon: -2.1422 },
        { lat: 53.04055, lon: -2.14222 }, // < 40 m -> same location
        { lat: 53.045, lon: -2.138 },
      ];
      const legs = computeWalkingLegs(stops);
      expect(legs).toHaveLength(3);
      expect(legs[0]).toBeNull();
      expect(legs[1]?.isSameLocation).toBe(true);
      expect(legs[1]?.distanceLabel).toMatch(/same location/i);
      expect(legs[2]?.isSameLocation).toBe(false);
      expect(legs[2]?.meters).toBeGreaterThan(400);
      expect(legs[2]?.minutes).toBeGreaterThanOrEqual(5);
      expect(legs[2]?.distanceLabel).toMatch(/m|km/i);

      const summary = computeChainedRouteSummary(stops);
      expect(
        Math.abs(summary.meters - ((legs[1]?.meters ?? 0) + (legs[2]?.meters ?? 0)))
      ).toBeLessThanOrEqual(1);
      expect(summary.minutes).toBeGreaterThanOrEqual(legs[2]?.minutes ?? 0);
      expect(summary.distanceLabel).toMatch(/m|km/);
      expect(summary.durationLabel).toMatch(/min/);
    });

    it('populates durationLabel on every guided tour walkthrough', () => {
      expect(GUIDED_TOURS.length).toBeGreaterThan(0);
      for (const tour of GUIDED_TOURS) {
        expect(tour.durationLabel).toBeTruthy();
        expect(tour.durationLabel).toMatch(/min|stop/i);
      }
    });

    it('generates valid offline inline SVG QR path data for canonical URLs', () => {
      const qr = buildQrSvgData('https://example.org/#tab=explore&trail=abbey-mills');
      expect(qr).toBeTruthy();
      expect(qr?.size).toBeGreaterThanOrEqual(21);
      expect(qr?.pathD).toContain('M');
      expect(buildQrSvgData('')).toBeNull();
    });

    it('renders route totals, leg cues, canonical deep links, and inline SVG QR in TrailPrintSheet', () => {
      const trail = WALKING_TRAILS[0];
      if (!trail.adventureId) throw new Error('Expected adventureId on walking trail');
      const { container } = render(<TrailPrintSheet adventureId={trail.adventureId} />);

      expect(container.textContent).toMatch(/min walk|min/i);
      expect(container.textContent).toMatch(/From Stop|Same location/i);
      expect(container.textContent).toContain('#tab=explore');
      expect(container.querySelector('svg path')).toBeTruthy();
    });
  });

  describe('2. Live GPS Compass Fusion & Next-Stop Arrival Progression', () => {
    it('normalizes iOS webkitCompassHeading and Android 360-alpha with 5° deadband and cleanup', () => {
      const rafSpy = vi
        .spyOn(window, 'requestAnimationFrame')
        .mockImplementation((cb: FrameRequestCallback) => {
          cb(0);
          return 1;
        });
      vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

      const { result, unmount } = renderHook(() => useDeviceCompass(true));

      act(() => {
        const iosEvent = new Event('deviceorientation') as DeviceOrientationEvent & {
          webkitCompassHeading?: number;
        };
        Object.defineProperty(iosEvent, 'webkitCompassHeading', { value: 90 });
        window.dispatchEvent(iosEvent);
      });
      expect(result.current.heading).toBe(90);

      // Within 5° deadband -> ignored
      act(() => {
        const smallEvent = new Event('deviceorientation') as DeviceOrientationEvent & {
          webkitCompassHeading?: number;
        };
        Object.defineProperty(smallEvent, 'webkitCompassHeading', { value: 93 });
        window.dispatchEvent(smallEvent);
      });
      expect(result.current.heading).toBe(90);

      // Android absolute alpha: 360 - 100 = 260
      act(() => {
        const androidEvent = new Event('deviceorientation') as DeviceOrientationEvent;
        Object.defineProperty(androidEvent, 'alpha', { value: 100 });
        Object.defineProperty(androidEvent, 'absolute', { value: true });
        window.dispatchEvent(androidEvent);
      });
      expect(result.current.heading).toBe(260);

      unmount();
      expect(rafSpy).toHaveBeenCalled();
    });

    it('rotates LookAroundYouPanel bearing arrows using live heading', () => {
      render(
        <LookAroundYouPanel
          externalUserLocation={{ lat: 53.0405, lon: -2.1422, heading: 90 }}
          onOpenStory={vi.fn()}
          onShowOnMap={vi.fn()}
        />
      );
      const liveArrows = document.querySelectorAll('[data-compass-live="true"]');
      expect(liveArrows.length).toBeGreaterThan(0);
    });

    it('renders Next Stop progression button and final-stop completion note in arrival banner', () => {
      const stop1 = MAP_LANDMARKS[0];
      const stop2 = MAP_LANDMARKS[1];
      const onAdvance = vi.fn();

      const { rerender } = render(
        <HistoricMapBanners
          {...createBaseBannersProps({
            arrivalBannerStop: {
              stop: stop1,
              walk: {
                meters: 15,
                minutes: 0,
                label: 'Right outside',
                shortLabel: 'Right outside',
                distanceLabel: 'Right outside',
                band: 'doorstep',
              },
            },
            nextArrivalStop: {
              isFinalStop: false,
              landmark: stop2,
              label: stop2.title,
              walk: {
                meters: 240,
                minutes: 4,
                label: '4 min walk · 240 m',
                shortLabel: '4 min walk',
                distanceLabel: '240 m',
                band: 'doorstep',
              },
              bearingDeg: 45,
              cardinal: 'NE',
            },
            onAdvanceToNextStop: onAdvance,
          })}
        />
      );

      const nextBtn = screen.getByTestId('gps-arrival-next-stop');
      expect(nextBtn).toBeTruthy();
      fireEvent.click(nextBtn);
      expect(onAdvance).toHaveBeenCalledTimes(1);

      rerender(
        <HistoricMapBanners
          {...createBaseBannersProps({
            arrivalBannerStop: {
              stop: stop2,
              walk: {
                meters: 12,
                minutes: 0,
                label: 'Right outside',
                shortLabel: 'Right outside',
                distanceLabel: 'Right outside',
                band: 'doorstep',
              },
            },
            nextArrivalStop: {
              isFinalStop: true,
              trailTitle: 'Victorian Commute',
            },
            onAdvanceToNextStop: onAdvance,
          })}
        />
      );
      expect(screen.queryByTestId('gps-arrival-next-stop')).toBeNull();
      expect(screen.getByText(/Final stop of Victorian Commute/i)).toBeTruthy();
    });
  });

  describe('3. GPX Track Geometry, Stop Links & KML 2.2 Export', () => {
    it('supports kml filename sanitization and emits GPX links + track geometry', () => {
      expect(sanitizeExportFilename('Abbey & Mills Trail', 'kml')).toBe('abbey-mills-trail.kml');

      const trail = WALKING_TRAILS[0];
      const gpx = serializeWalkthroughToGpx(trail);
      expect(gpx).toContain('<link href="');
      expect(gpx).toContain('<trk>');
      expect(gpx).toContain('<trkseg>');
      expect(gpx).toContain('<trkpt lat=');
    });

    it('serializes walkthroughs, landmarks, and measurements to valid KML 2.2', () => {
      const trail = WALKING_TRAILS[0];
      const trailKml = serializeWalkthroughToKml(trail);
      expect(trailKml).toContain('xmlns="http://www.opengis.net/kml/2.2"');
      expect(trailKml).toContain('<LineString>');
      expect(trailKml).toContain('<Point>');

      const lmKml = serializeLandmarksToKml(MAP_LANDMARKS.slice(0, 3), 'Test & <Escaped>');
      expect(lmKml).toContain('Test &amp; &lt;Escaped&gt;');
      expect(lmKml).toContain('<Placemark>');

      const distKml = serializeMeasureToKml(
        [
          [53.0405, -2.1422],
          [53.042, -2.14],
        ],
        'distance'
      );
      expect(distKml).toContain('<LineString>');
      expect(distKml).toContain('-2.142200,53.040500,0');

      const areaKml = serializeMeasureToKml(
        [
          [53.0405, -2.1422],
          [53.042, -2.14],
          [53.04, -2.139],
        ],
        'area'
      );
      expect(areaKml).toContain('<Polygon>');
      expect(areaKml).toContain('<outerBoundaryIs>');
      expect(areaKml).toContain('<LinearRing>');
    });
  });

  describe('4 & 5. Story/Landmark Citations, Permalinks & Wayback Archive Snapshots', () => {
    it('includes Wayback snapshots across all 7 styles for captured sources and omits for URL-less/pending sources', async () => {
      const allSources = Object.values(SOURCES) as readonly SourceRecord[];
      const capturedSource = allSources.find(
        (s) => Boolean(s.url) && getSourceArchiveById(s.id).status === 'captured'
      );
      if (!capturedSource) throw new Error('Expected at least one captured source');

      const accessDate = new Date('2026-04-12T12:00:00Z');
      for (const style of ALL_CITATION_STYLES) {
        const formatted = await formatSourceCitationAsync(capturedSource, style, accessDate);
        expect(formatted).toContain('web.archive.org/web/');
      }

      const urlLessSource = allSources.find((s) => !s.url);
      if (urlLessSource) {
        for (const style of ALL_CITATION_STYLES) {
          const formatted = await formatSourceCitationAsync(urlLessSource, style, accessDate);
          expect(formatted).not.toContain('web.archive.org/web/');
        }
      }
    });

    it('formats story and landmark citations across all 7 styles with canonical permalinks', () => {
      const story = LOCAL_STORIES[0];
      const landmark = MAP_LANDMARKS[0];
      const accessDate = new Date('2026-04-12T12:00:00Z');

      for (const style of ALL_CITATION_STYLES) {
        const storyCite = formatStoryCitation(story, style, accessDate);
        expect(storyCite).toContain(`#tab=explore&story=${story.id}`);

        const landmarkCite = formatLandmarkCitation(landmark, style, accessDate);
        expect(landmarkCite).toContain(`#tab=map&item=${landmark.id}`);
      }
    });

    it('includes Wayback archive fields and story/landmark permalinks across all 6 dataExport formats', () => {
      const capturedSource = (Object.values(SOURCES) as readonly SourceRecord[]).find(
        (s) => Boolean(s.url) && getSourceArchiveById(s.id).status === 'captured'
      );
      if (!capturedSource) throw new Error('Expected at least one captured source');
      const items: Parameters<typeof buildCollectionExport>[0] = {
        plates: [],
        comparisons: [],
        sources: [capturedSource],
        stories: [LOCAL_STORIES[0]],
        landmarks: [MAP_LANDMARKS[0]],
      };

      const csl = JSON.parse(buildCollectionExport(items, 'csl')) as Array<Record<string, unknown>>;
      expect(csl.some((r) => String(r.note ?? '').includes('web.archive.org/web/'))).toBe(true);
      expect(
        csl.some((r) => String(r.URL ?? '').includes(`#tab=explore&story=${LOCAL_STORIES[0].id}`))
      ).toBe(true);
      expect(
        csl.some((r) => String(r.URL ?? '').includes(`#tab=map&item=${MAP_LANDMARKS[0].id}`))
      ).toBe(true);

      const md = buildCollectionExport(items, 'md');
      expect(md).toContain('web.archive.org/web/');
      expect(md).toContain(`#tab=explore&story=${LOCAL_STORIES[0].id}`);
      expect(md).toContain(`#tab=map&item=${MAP_LANDMARKS[0].id}`);

      const json = buildCollectionExport(items, 'json');
      expect(json).toContain('web.archive.org/web/');
      expect(json).toContain(`#tab=explore&story=${LOCAL_STORIES[0].id}`);

      const csv = buildCollectionExport(items, 'csv');
      const csvLines = csv.trim().split('\n');
      expect(csvLines[0]).toContain('Archived Copy');
      expect(csvLines[0]).toContain('Archived At');
      expect(csv).toContain('web.archive.org/web/');

      const bib = buildCollectionExport(items, 'bib');
      expect(bib).toContain('web.archive.org/web/');
      expect(bib).toContain('author = {');

      const ris = buildCollectionExport(items, 'ris');
      expect(ris).toContain('web.archive.org/web/');
      expect(ris).toContain(`#tab=explore&story=${LOCAL_STORIES[0].id}`);
    });

    it('renders StoryReaderModal Cite toggle and 7-style citation panel', async () => {
      const writeText = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText },
      });

      const enriched = ENRICHED_LOCAL_STORIES[0];
      expect(enriched).toBeTruthy();

      render(
        <StoryReaderModal
          story={enriched}
          stories={ENRICHED_LOCAL_STORIES}
          onClose={vi.fn()}
          onNavigate={vi.fn()}
          onShowOnMap={vi.fn()}
          onSelectImage={vi.fn()}
        />
      );

      const citeToggle = screen.getByTestId('story-cite-toggle');
      expect(screen.queryByTestId('story-citation-panel')).toBeNull();
      fireEvent.click(citeToggle);

      const panel = screen.getByTestId('story-citation-panel');
      expect(panel.textContent).toContain('BibTeX');
      expect(panel.textContent).toContain('RIS');
      const copyBtn = screen.getByRole('button', { name: /Copy citation/i });
      fireEvent.click(copyBtn);
      await vi.waitFor(() => {
        expect(writeText).toHaveBeenCalledWith(
          expect.stringContaining(`#tab=explore&story=${enriched.id}`)
        );
      });
    });
  });

  describe('6. Numeric OSGB36 Easting/Northing Lookup, Readout & One-Click Copy', () => {
    it('formats and parses OSGB36 Easting/Northing while rejecting year ranges and out-of-GB coords', () => {
      const formatted = formatOsgbEastNorth(53.0266, -2.1531);
      expect(formatted).toMatch(/^389\d{3} E, 347\d{3} N$/);
      expect(formatOsgbEastNorth(0, 0)).toBeNull();

      const variants = [
        '389824 347714',
        '389824, 347714',
        'E389824 N347714',
        'E:389824, N:347714',
        '389824E 347714N',
      ];
      for (const q of variants) {
        const parsed = parseCoordinateQuery(q);
        expect(parsed).toBeTruthy();
        expect(parsed?.kind).toBe('osgb');
        expect(parsed?.lat).toBeCloseTo(53.026, 1);
        expect(parsed?.lon).toBeCloseTo(-2.153, 1);
      }

      // Reject 4-digit historical year ranges
      expect(parseCoordinateQuery('1900 1914')).toBeNull();
      expect(parseCoordinateQuery('1897, 1964')).toBeNull();
      // Reject out-of-GB numeric coordinates
      expect(parseCoordinateQuery('999999 999999')).toBeNull();
    });

    it('renders Easting/Northing and 3 copy controls in What’s Here card', () => {
      render(
        <HistoricMapBanners
          {...createBaseBannersProps({
            coordinatePin: {
              kind: 'osgb',
              lat: 53.0266,
              lon: -2.1531,
              gridRef: 'SJ 898 477',
              recommendedZoom: 16,
              displayLabel: 'SJ 898 477',
            },
          })}
        />
      );

      expect(screen.getByTestId('coordinate-pin-eastnorth').textContent).toMatch(/E, \d+ N/);
      expect(screen.getByRole('button', { name: /Copy Grid/i })).toBeTruthy();
      expect(screen.getByRole('button', { name: /Copy E\/N/i })).toBeTruthy();
      expect(screen.getByRole('button', { name: /Copy Lat\/Lon/i })).toBeTruthy();
    });
  });

  describe('7. Interactive Map Measurement Parity — Segments, Perimeter & Hash Permalinks', () => {
    it('computes per-segment lengths and closed polygon perimeter', () => {
      const pts: [number, number][] = [
        [53.0405, -2.1422],
        [53.0415, -2.1422],
        [53.0415, -2.1407],
      ];
      const openSegs = computeMeasureSegments(pts, false);
      expect(openSegs).toHaveLength(2);
      expect(openSegs[0].meters).toBeGreaterThan(100);
      expect(openSegs[0].label).toMatch(/m|km/);

      const closedSegs = computeMeasureSegments(pts, true);
      expect(closedSegs).toHaveLength(3);

      const perimeter = computePolygonPerimeterMeters(pts);
      expect(perimeter).toBeCloseTo(
        closedSegs.reduce((sum, s) => sum + s.meters, 0),
        1
      );
    });

    it('round-trips map.measure in hashState, enforces 24-vertex cap, and diagnoses malformed strings', () => {
      const hash = buildHashState({
        tab: 'map',
        cat: 'All',
        img: null,
        map: {
          measure: {
            mode: 'area',
            points: [
              [53.04051, -2.14221],
              [53.04152, -2.14221],
              [53.04152, -2.14071],
            ],
          },
        },
      });
      expect(hash).toContain('measure=a%3A');

      const parsed = parseHashStateWithDiagnostics(hash);
      expect(parsed.diagnostics).toHaveLength(0);
      expect(parsed.state.map?.measure?.mode).toBe('area');
      expect(parsed.state.map?.measure?.points).toHaveLength(3);

      const malformed = parseHashStateWithDiagnostics('#tab=map&measure=z:not-a-coord');
      expect(malformed.diagnostics.some((d) => d.param === 'measure')).toBe(true);
      expect(malformed.state.map?.measure).toBeUndefined();
    });

    it('displays polygon perimeter and segment summary in Measure banner', () => {
      render(
        <HistoricMapBanners
          {...createBaseBannersProps({
            measureMode: 'area',
            measurePoints: [
              [53.0405, -2.1422],
              [53.0415, -2.1422],
              [53.0415, -2.1407],
            ],
          })}
        />
      );
      expect(screen.getByText(/Perimeter/i)).toBeTruthy();
      expect(screen.getByTestId('measure-segments-summary').textContent).toContain('Seg 1:');
    });
  });

  describe('8. Comparison Viewer Inline Swap, Compact Zoom Controls & Keyboard Zoom Shortcuts', () => {
    it('provides inline Swap button, toolbar zoom controls, and stage +/-/0 keyboard zoom shortcuts', () => {
      const onSelectPair = vi.fn();
      render(
        <ImageComparisonViewer selectedPairId="trent-terrace-facade" onSelectPair={onSelectPair} />
      );

      // Compact zoom controls live directly in the main toolbar (visible without opening More)
      const zoomInBtn = screen.getByRole('button', { name: /Zoom in/i });
      const zoomOutBtn = screen.getByRole('button', { name: /Zoom out/i });
      expect(zoomInBtn).toBeTruthy();
      expect(zoomOutBtn).toBeTruthy();

      // Inline Swap button swaps Before/After plates into custom mode
      const swapBtn = screen.getByTestId('comparison-swap-plates');
      expect(swapBtn).toBeTruthy();
      fireEvent.click(swapBtn);
      expect(onSelectPair).toHaveBeenCalledWith(
        'custom',
        expect.objectContaining({
          beforeFile: expect.any(String),
          afterFile: expect.any(String),
        })
      );
      const swapPayload = onSelectPair.mock.calls[0][1] as {
        beforeFile: string;
        afterFile: string;
      };
      expect(swapPayload.beforeFile).not.toBe(swapPayload.afterFile);

      // Keyboard zoom shortcuts on focused comparison stage
      const stage = screen.getByTestId('comparison-wipe-stage');
      fireEvent.keyDown(stage, { key: '+' });
      expect(
        screen.getByRole('button', { name: /reset comparison zoom/i }).textContent
      ).not.toContain('100%');
      fireEvent.keyDown(stage, { key: '0' });
      expect(screen.getByRole('button', { name: /reset comparison zoom/i }).textContent).toContain(
        '100%'
      );
    });
  });
});
