import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import GalleryView from '../components/GalleryView';
import StoryReaderModal from '../components/StoryReaderModal';
import TrailPrintSheet from '../components/TrailPrintSheet';
import { buildStorySpeechSegments } from '../contexts/AudioTourContext';
import { GALLERY_ITEMS } from '../data/galleryData';
import { ENRICHED_LOCAL_STORIES, WALKING_ADVENTURES } from '../data/localStories';
import { BGS_BOREHOLES, MAP_LANDMARKS, STATUTORY_HERITAGE_RECORDS } from '../data/mapData';
import { WALKTHROUGHS } from '../data/walkthroughs';
import { WALKTHROUGH_SUMMARIES } from '../data/walkthroughsIndex';
import { searchArchive } from '../utils/archiveSearch';
import {
  getGalleryDecadeOptions,
  getGalleryItemDecade,
  getGallerySourceOptions,
} from '../utils/galleryFilters';
import { buildHashState, parseHashState } from '../utils/hashState';
import {
  clusterProjectedPins,
  computeSpiderfyPositions,
  findCoincidentPinGroups,
} from '../utils/mapClustering';
import { matchesQueryText, normalizeQuery, tokenizeQuery } from '../utils/searchPredicates';
import {
  buildWalkingDirectionsUrl,
  computeDistanceMeters,
  findNearestStop,
  getWalkingDistanceFromOrigin,
} from '../utils/walkingDistance';
import { useWalkPassport } from '../utils/walkPassport';

const WALK_PASSPORT_STORAGE_KEY = 'bucknall-walk-passport-v1';

afterEach(() => {
  cleanup();
  const { result, unmount } = renderHook(() => useWalkPassport());
  act(() => {
    result.current.resetPassport();
  });
  unmount();
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Wave 13 cohesive rollout — all 8 workstreams', () => {
  it('WS1: ships offline PWA manifest, service worker, icons, headers, and printable TrailPrintSheet', () => {
    const root = resolve(process.cwd());
    expect(existsSync(resolve(root, 'public/manifest.webmanifest'))).toBe(true);
    expect(existsSync(resolve(root, 'public/sw.js'))).toBe(true);
    expect(existsSync(resolve(root, 'public/_headers'))).toBe(true);
    expect(existsSync(resolve(root, 'public/icons/icon-192.png'))).toBe(true);
    expect(existsSync(resolve(root, 'public/icons/icon-512.png'))).toBe(true);

    const manifest = JSON.parse(readFileSync(resolve(root, 'public/manifest.webmanifest'), 'utf8'));
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);

    const swSource = readFileSync(resolve(root, 'public/sw.js'), 'utf8');
    expect(swSource).toContain('caches.open');

    const { container } = render(<TrailPrintSheet adventureId="trains-canal" />);
    expect(container.querySelector('.print-section')).toBeTruthy();
    expect(screen.getByTestId('trail-print-sheet')).toBeTruthy();
    expect(screen.getAllByText(/Trains & Canal Walk/i).length).toBeGreaterThan(0);
  });

  it('WS2: supports multi-word tokenized search predicates and cross-archive multi-word queries', () => {
    expect(tokenizeQuery(normalizeQuery('  Bucknall   1930  '))).toEqual(['bucknall', '1930']);
    expect(
      matchesQueryText('Bucknall railway station in 1930', normalizeQuery('Bucknall 1930'))
    ).toBe(true);
    expect(
      matchesQueryText('Bucknall railway station in 1930', normalizeQuery('Bucknall 1999'))
    ).toBe(false);

    const groups = searchArchive('Bucknall 1930');
    const hits = groups.flatMap((g) => g.hits);
    expect(hits.length).toBeGreaterThan(0);
    expect(
      hits.some((h) => h.title.toLowerCase().includes('bucknall') || h.subtitle.includes('1930'))
    ).toBe(true);
  });

  it('WS3: round-trips full map, trail, viewport, and gallery decade/source URL hash permalinks', () => {
    const hash = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: {
        trail: 'trains-canal',
        lat: 53.02712,
        lon: -2.15314,
        zoom: 17,
        comparisonMode: 'split',
        splitPercent: 60,
        opacity: 80,
      },
    });
    expect(hash).toContain('tab=map');
    expect(hash).toContain('trail=trains-canal');
    expect(hash).toContain('lat=53.02712');
    expect(hash).toContain('lon=-2.15314');
    expect(hash).toContain('zoom=17');
    expect(hash).toContain('mode=split');

    const parsed = parseHashState(hash);
    expect(parsed.tab).toBe('map');
    expect(parsed.map?.trail).toBe('trains-canal');
    expect(parsed.map?.lat).toBeCloseTo(53.02712, 4);
    expect(parsed.map?.lon).toBeCloseTo(-2.15314, 4);
    expect(parsed.map?.zoom).toBe(17);
    expect(parsed.map?.comparisonMode).toBe('fade');

    const spyglassHash = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: { comparisonMode: 'spyglass' },
    });
    expect(parseHashState(spyglassHash).map?.comparisonMode).toBe('spyglass');

    const galleryHash = buildHashState({
      tab: 'gallery',
      cat: 'All',
      img: null,
      decade: '1930s',
      source: 'Geograph UK',
    });
    const parsedGallery = parseHashState(galleryHash);
    expect(parsedGallery.decade).toBe('1930s');
    expect(parsedGallery.source).toBe('Geograph UK');
  });

  it('WS4: computes dynamic walking distances from GPS origin, nearest stop, and walking directions URL', () => {
    const d = computeDistanceMeters(53.0271, -2.1531, 53.0281, -2.1531);
    expect(d).toBeGreaterThan(100);
    expect(d).toBeLessThan(125);

    const walk = getWalkingDistanceFromOrigin({ lat: 53.0271, lon: -2.1531 }, 53.0281, -2.1531);
    expect(walk.label).toContain('min walk');

    const nearest = findNearestStop(
      { lat: MAP_LANDMARKS[0].lat, lon: MAP_LANDMARKS[0].lon },
      MAP_LANDMARKS.map((l) => ({ id: l.id, lat: l.lat, lon: l.lon }))
    );
    expect(nearest?.stop.id).toBe(MAP_LANDMARKS[0].id);

    const url = buildWalkingDirectionsUrl(53.0271, -2.1531, { lat: 53.028, lon: -2.153 });
    expect(url).toMatch(/^https:\/\//);
    expect(url).toContain('53.0271');
  });

  it('WS5: derives Gallery decade & source options and filters GalleryView by decade and source', async () => {
    const user = userEvent.setup();
    const decades = getGalleryDecadeOptions(GALLERY_ITEMS);
    const sources = getGallerySourceOptions(GALLERY_ITEMS);
    expect(decades.length).toBeGreaterThan(3);
    expect(sources.length).toBeGreaterThan(2);
    expect(getGalleryItemDecade(GALLERY_ITEMS[0].date)).toBeTruthy();

    render(<GalleryView onSelectImage={vi.fn()} onJumpToMap={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: /Filters & sort/i }));

    const decadeSelect = screen.getByLabelText('Decade') as HTMLSelectElement;
    const sourceSelect = screen.getByLabelText('Source') as HTMLSelectElement;
    expect(decadeSelect.options.length).toBeGreaterThan(3);
    expect(sourceSelect.options.length).toBeGreaterThan(2);

    await user.selectOptions(decadeSelect, decades[0].value);
    expect(decadeSelect.value).toBe(decades[0].value);
  });

  it('WS6: supports 4 audio playback speeds (1.0x, 0.85x, 1.25x, 1.5x) and paragraph tap-to-seek in StoryReaderModal', async () => {
    const user = userEvent.setup();
    const originalAudio = window.Audio;
    const audioInstances: Array<{
      src: string;
      playbackRate: number;
      currentTime: number;
      duration: number;
    }> = [];

    class MockHtmlAudio {
      src = '';
      playbackRate = 1;
      currentTime = 0;
      duration = 90;
      readyState = 4;
      muted = false;
      error: { code: number } | null = null;
      onended: (() => void) | null = null;
      onerror: (() => void) | null = null;
      ontimeupdate: (() => void) | null = null;
      onloadedmetadata: (() => void) | null = null;
      oncanplay: (() => void) | null = null;
      constructor() {
        audioInstances.push(this);
      }
      canPlayType(type: string) {
        return type === 'audio/mpeg' ? 'probably' : '';
      }
      play() {
        return Promise.resolve();
      }
      pause() {}
    }

    Object.defineProperty(window, 'Audio', {
      configurable: true,
      writable: true,
      value: MockHtmlAudio,
    });

    try {
      const story = ENRICHED_LOCAL_STORIES[0];
      render(
        <StoryReaderModal
          story={story}
          stories={ENRICHED_LOCAL_STORIES.slice(0, 3)}
          onNavigate={vi.fn()}
          onClose={vi.fn()}
          onShowOnMap={vi.fn()}
          onSelectImage={vi.fn()}
        />
      );

      await user.click(screen.getByRole('button', { name: 'Play read-aloud' }));
      await waitFor(() => {
        const active = audioInstances.find((a) => a.src.length > 0);
        expect(active?.playbackRate).toBe(1);
      });
      const activeAudio = audioInstances.find((a) => a.src.length > 0);
      if (!activeAudio) throw new Error('Expected active HTMLAudioElement instance');

      // Cycle speeds: 1.0 -> 0.85 -> 1.25 -> 1.5
      const speedBtn = screen.getByRole('button', { name: /Read-aloud speed/i });
      await user.click(speedBtn);
      expect(activeAudio.playbackRate).toBe(0.85);
      await user.click(speedBtn);
      expect(activeAudio.playbackRate).toBe(1.25);
      await user.click(speedBtn);
      expect(activeAudio.playbackRate).toBe(1.5);

      // Paragraph tap-to-seek button seeks directly to the first spoken documentary paragraph
      const expectedSegments = buildStorySpeechSegments(story);
      expect(expectedSegments.length).toBeGreaterThan(1);
      const seekButtons = screen.getAllByRole('button', { name: /Read aloud from paragraph/i });
      expect(seekButtons.length).toBeGreaterThanOrEqual(story.paragraphs.length);
      await user.click(seekButtons[0]);
      expect(activeAudio.currentTime).toBeGreaterThan(0);
    } finally {
      Object.defineProperty(window, 'Audio', {
        configurable: true,
        writable: true,
        value: originalAudio,
      });
    }
  });

  it('WS7: clusters pins in screen space, computes radial spiderfy positions, rebalances categories, and geocodes all boreholes & statutory records', () => {
    const pins = [
      { id: 'a', lat: 53.027, lon: -2.153, x: 100, y: 100, item: 'a' },
      { id: 'b', lat: 53.027, lon: -2.153, x: 102, y: 101, item: 'b' },
      { id: 'c', lat: 53.035, lon: -2.14, x: 300, y: 300, item: 'c' },
    ];
    const clusters = clusterProjectedPins(pins, 48);
    expect(clusters).toHaveLength(2);
    expect(clusters.some((n) => n.kind === 'cluster' && n.pins.length === 2)).toBe(true);

    const spider = computeSpiderfyPositions({ x: 100, y: 100 }, 4, 30);
    expect(spider).toHaveLength(4);
    expect(Math.hypot(spider[0].x - 100, spider[0].y - 100)).toBeCloseTo(30, 1);

    const { coincidentGroups, standalonePins } = findCoincidentPinGroups(pins, 5);
    expect(coincidentGroups).toHaveLength(1);
    expect(coincidentGroups[0]).toHaveLength(2);
    expect(standalonePins).toHaveLength(1);

    // Category balance: no single category exceeds 45% of MAP_LANDMARKS
    const counts = new Map<string, number>();
    for (const lm of MAP_LANDMARKS) {
      counts.set(lm.category, (counts.get(lm.category) ?? 0) + 1);
    }
    for (const [, count] of counts) {
      expect(count / MAP_LANDMARKS.length).toBeLessThanOrEqual(0.45);
    }

    // All BGS boreholes & statutory heritage records have valid lat/lon
    expect(BGS_BOREHOLES.length).toBeGreaterThanOrEqual(69);
    for (const bh of BGS_BOREHOLES) {
      expect(bh.lat).toBeGreaterThan(53.0);
      expect(bh.lat).toBeLessThan(53.06);
      expect(bh.lon).toBeGreaterThan(-2.2);
      expect(bh.lon).toBeLessThan(-1.9);
    }

    expect(STATUTORY_HERITAGE_RECORDS.length).toBeGreaterThanOrEqual(66);
    expect(STATUTORY_HERITAGE_RECORDS.some((r) => r.id === 'hulton-abbey-1021284')).toBe(true);
    for (const rec of STATUTORY_HERITAGE_RECORDS) {
      expect(rec.lat).toBeGreaterThan(53.0);
      expect(rec.lat).toBeLessThan(53.1);
      expect(rec.lon).toBeGreaterThan(-2.2);
      expect(rec.lon).toBeLessThan(-1.9);
    }
  });

  it('WS8: unifies walking trails and guided tours in WALKTHROUGHS, includes new hospital & statutory heritage stops, and tracks tour stops in Stamp Book', () => {
    expect(WALKTHROUGH_SUMMARIES.length).toBe(WALKTHROUGHS.length);
    expect(WALKTHROUGHS.some((w) => w.kind === 'walking-trail')).toBe(true);
    expect(WALKTHROUGHS.some((w) => w.kind === 'guided-tour')).toBe(true);
    expect(WALKING_ADVENTURES).toHaveLength(3);

    const storyIds = new Set(ENRICHED_LOCAL_STORIES.map((s) => s.id));
    expect(storyIds.has('bucknall-hospital-and-ash-hall')).toBe(true);
    expect(storyIds.has('statutory-heritage-caldon-and-abbey')).toBe(true);

    // Unified Stamp Book persists guided tour stops alongside legacy story stamps
    const tourStopId = WALKTHROUGHS.find((w) => w.kind === 'guided-tour')?.stops[0]?.stampId;
    expect(tourStopId).toBeTruthy();
    if (tourStopId) {
      const { result, unmount } = renderHook(() => useWalkPassport());
      expect(result.current.isSpotted(tourStopId)).toBe(false);
      act(() => {
        result.current.toggleSpotted(tourStopId);
      });
      expect(result.current.isSpotted(tourStopId)).toBe(true);
      const stored = JSON.parse(localStorage.getItem(WALK_PASSPORT_STORAGE_KEY) ?? '[]');
      expect(stored).toContain(tourStopId);
      unmount();
    }

    // Fire a storage event to ensure listeners stay clean
    fireEvent(window, new Event('storage'));
  });
});
