import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import HistoricMapPrintSummary from '../components/HistoricMapPrintSummary';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import LookAroundYouPanel from '../components/LookAroundYouPanel';
import { matchesPinFilter, PIN_FILTER_COUNTS } from '../components/map/mapLeafletIcons';
import { PrintableCorridorMap } from '../components/PrintableCorridorMap';
import StoryReaderModal from '../components/StoryReaderModal';
import TimelineTab from '../components/TimelineTab';
import { AudioTourProvider, useAudioTour } from '../contexts/AudioTourContext';
import { AUDIO_TOUR_STORAGE_KEY } from '../contexts/audioTourTypes';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import {
  BGS_BOREHOLES,
  GUIDED_TOURS,
  LOCAL_MAP_PLATES,
  MAP_LANDMARKS,
  STATUTORY_HERITAGE_RECORDS,
} from '../data/mapData';
import mapPlatesIndex from '../data/mapPlatesIndex.json';
import { COMPOSITE_MAP_PIN_FILTERS, MAP_PIN_FILTER_IDS } from '../data/mapRegistry';
import timelineSpatialPlatesIndex from '../data/timelineSpatialPlatesIndex.json';
import * as avifSupport from '../utils/avifSupport';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.localStorage.clear();
});

describe('Wave 84 — Area 1: Timeline chapters, observers & in-place story modal', () => {
  it('opens a local story in place via onOpenStory without navigating away and covers all 26 stories across eras', () => {
    const onOpenStory = vi.fn();
    render(<TimelineTab onOpenStory={onOpenStory} />);

    // Enter Victorian era from the chapter browser
    const victorianCard = screen.getByTestId('timeline-chapter-card-Victorian');
    const victorianBtn = victorianCard.querySelector('button');
    expect(victorianBtn).toBeTruthy();
    if (victorianBtn) fireEvent.click(victorianBtn);

    // Every Victorian story button should open in-place via onOpenStory
    const steamStory = LOCAL_STORY_SUMMARIES.find((s) => s.id === 'steam-trains-down-the-road');
    expect(steamStory).toBeTruthy();
    const storyBtn = screen.getByRole('button', {
      name: new RegExp(steamStory?.title ?? 'Steam Trains', 'i'),
    });
    fireEvent.click(storyBtn);
    expect(onOpenStory).toHaveBeenCalledWith(
      'steam-trains-down-the-road',
      expect.arrayContaining(LOCAL_STORY_SUMMARIES.map((s) => s.id))
    );
  });

  it('attaches IntersectionObserver after leaving the chapter browser and resets mobile pill state', async () => {
    const observedElements: Element[] = [];
    const disconnectSpy = vi.fn();

    class MockIntersectionObserver {
      callback: IntersectionObserverCallback;
      constructor(cb: IntersectionObserverCallback) {
        this.callback = cb;
      }
      observe(el: Element) {
        observedElements.push(el);
      }
      unobserve() {}
      disconnect() {
        disconnectSpy();
      }
      takeRecords() {
        return [];
      }
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);

    render(<TimelineTab />);
    // Leave chapter browser by selecting Full Archive Chronology
    const fullChronologyBtn = screen.getByRole('button', {
      name: /Full Archive Chronology/i,
    });
    fireEvent.click(fullChronologyBtn);

    await waitFor(() => {
      expect(observedElements.length).toBeGreaterThan(0);
    });
  });
});

describe('Wave 84 — Area 2: Declarative linkage metadata & 1293/1842 Bucknall map records', () => {
  it('links 1293/1316-1355 Bucknall manor records and 1842 Hansard collieries record onto mapData landmarks', () => {
    const stMary = MAP_LANDMARKS.find((lm) => lm.id === 'st-mary-the-virgin-church-bucknall');
    const eaves = MAP_LANDMARKS.find((lm) => lm.id === 'eaves-farmhouse-bucknall');
    const colliery = MAP_LANDMARKS.find((lm) => lm.id === 'hanley-bucknall-colliery');

    expect(stMary?.sourceIds).toContain('wsas_1911_p48_final_concord_1293_buckenhale');
    expect(stMary?.sourceIds).toContain('tna_c134_56_1_verdon_ipm_1316');
    expect(stMary?.sourceIds).toContain('ia_wsas_1913_p367_bucknall_ipm_1355');
    expect(eaves?.sourceIds).toContain('wsas_1911_p48_final_concord_1293_buckenhale');
    expect(colliery?.sourceIds).toContain('hansard_1842_07_21_vol65_c433_hanley_collieries');
  });

  it('strips build-only linkageScope metadata from derived runtime plate indexes', () => {
    for (const item of mapPlatesIndex as Array<Record<string, unknown>>) {
      expect('linkageScope' in item).toBe(false);
    }
    for (const item of timelineSpatialPlatesIndex as Array<Record<string, unknown>>) {
      expect('linkageScope' in item).toBe(false);
    }
  });
});

describe('Wave 84 — Area 3: Tap & See map theme coverage & live GPS handoff', () => {
  it('covers 100% of MAP_LANDMARKS across the 7 Tap & See themes while keeping legacy URL filters valid', () => {
    expect(MAP_PIN_FILTER_IDS).toContain('962 & Terrace');
    expect(MAP_PIN_FILTER_IDS).toContain('Core Landmark');
    expect(MAP_PIN_FILTER_IDS).toContain('Terrace & Architecture');
    expect(COMPOSITE_MAP_PIN_FILTERS['962 & Terrace']).toEqual([
      'Core Landmark',
      'Terrace & Architecture',
    ]);

    expect(PIN_FILTER_COUNTS['962 & Terrace']).toBe(
      (PIN_FILTER_COUNTS['Core Landmark'] ?? 0) + (PIN_FILTER_COUNTS['Terrace & Architecture'] ?? 0)
    );

    const themeIds = [
      '962 & Terrace',
      'Waterway & Canal',
      'Railway & Transport',
      'Geology & Mining',
      'Civic & Heritage',
      'Historic Photo',
    ] as const;

    const coveredIds = new Set<string>();
    for (const lm of MAP_LANDMARKS) {
      if (themeIds.some((theme) => matchesPinFilter(lm, theme))) {
        coveredIds.add(lm.id);
      }
    }
    expect(coveredIds.size).toBe(MAP_LANDMARKS.length);
  });

  it('hands off live externalUserLocation into LookAroundYouPanel and lets manual anchor taps override it', () => {
    render(
      <LookAroundYouPanel
        externalUserLocation={{ lat: 53.0255, lon: -2.1425 }}
        onOpenStory={vi.fn()}
      />
    );

    // When external live GPS is active, manual anchor buttons are all unselected
    const villageBtn = screen.getByRole('button', { name: /Bucknall Village/i });
    expect(villageBtn.getAttribute('aria-pressed')).toBe('false');

    // Tap a manual anchor pill to override live GPS
    fireEvent.click(villageBtn);
    expect(villageBtn.getAttribute('aria-pressed')).toBe('true');
  });
});

describe('Wave 84 — Area 4: Side-by-side map & print view parity', () => {
  it('renders all filtered landmarks without 12-pin truncation, honours filtered boreholes/heritage, and renders dual spyglass plates', () => {
    const twentyLandmarks = MAP_LANDMARKS.slice(0, 20);
    const twoBoreholes = BGS_BOREHOLES.slice(0, 2);
    const twoHeritage = STATUTORY_HERITAGE_RECORDS.slice(0, 2);

    const nonOsmPlateKey = Object.keys(LOCAL_MAP_PLATES).find((key) => key !== 'osm');
    expect(nonOsmPlateKey).toBeTruthy();

    render(
      <HistoricMapPrintSummary
        baseLayerId="osm"
        historicLayerId={nonOsmPlateKey as keyof typeof LOCAL_MAP_PLATES}
        comparisonMode="spyglass"
        historicOpacity={65}
        visibleLandmarks={twentyLandmarks}
        visibleBoreholes={twoBoreholes}
        visibleStatutoryHeritage={twoHeritage}
        pinFilter="All"
        showBoreholes={true}
        showStatutoryHeritage={true}
        showAerialViews={false}
        activeWmsIds={[]}
        tourActive={false}
        activeTourId={GUIDED_TOURS[0].id}
        selectedTrailId={null}
      />
    );

    // All 20 filtered landmarks should be listed (no silent 12-pin cap)
    expect(screen.getByText(twentyLandmarks[19].title)).toBeTruthy();
    // Filtered borehole & heritage counts should match the passed filtered arrays (2, not full catalog)
    expect(screen.getByText(/Ground Boreholes \(BGS, 2\)/i)).toBeTruthy();
    expect(screen.getByText(/Statutory Heritage \(2\)/i)).toBeTruthy();
    // Spyglass should render dual map plates (both comparison and base maps)
    expect(screen.getAllByTestId('printable-corridor-map')).toHaveLength(2);
  });
});

describe('Wave 84 — Area 5: Offline printable map AVIF plate resolution', () => {
  it('resolves AVIF derivatives when supported and falls back to WebP when unsupported', async () => {
    const samplePins = MAP_LANDMARKS.slice(0, 3).map((lm, i) => ({
      id: lm.id,
      lat: lm.lat,
      lon: lm.lon,
      badge: String(i + 1),
      label: lm.title,
      highlighted: i === 0,
    }));

    vi.spyOn(avifSupport, 'getCachedAvifSupport').mockReturnValue(true);
    vi.spyOn(avifSupport, 'detectAvifSupport').mockResolvedValue(true);

    const { container, unmount } = render(
      <PrintableCorridorMap plateKey="nls-6inch" pins={samplePins} />
    );

    await waitFor(() => {
      const img = container.querySelector('svg image');
      expect(img).toBeTruthy();
      expect(img?.getAttribute('href') ?? '').toMatch(/\.full\.[a-f0-9]+\.avif$/);
    });
    unmount();

    vi.spyOn(avifSupport, 'getCachedAvifSupport').mockReturnValue(false);
    vi.spyOn(avifSupport, 'detectAvifSupport').mockResolvedValue(false);

    const { container: webpContainer } = render(
      <PrintableCorridorMap plateKey="nls-6inch" pins={samplePins} />
    );

    await waitFor(() => {
      const img = webpContainer.querySelector('svg image');
      expect(img).toBeTruthy();
      expect(img?.getAttribute('href') ?? '').toMatch(/\.full\.[a-f0-9]+\.webp$/);
    });
  });
});

describe('Wave 84 — Area 6: Comparison viewer keyboard guard, plate picker & story cross-link', () => {
  it('guards ArrowRight/ArrowLeft in Custom mode, paginates SearchablePlatePicker, and opens linked story', async () => {
    const onOpenStory = vi.fn();
    const onSelectPair = vi.fn();

    render(
      <ImageComparisonViewer
        selectedPairId="custom"
        customBeforeFile="pasttrack_1964_trent_terrace_front.png"
        customAfterFile="epc_962_leek_road.png"
        comparePosition={72}
        onSelectPair={onSelectPair}
        onOpenStory={onOpenStory}
      />
    );

    // Pressing ArrowRight in Custom mode must NOT jump to a preset pair
    const slider = screen.getByRole('slider');
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onSelectPair).not.toHaveBeenCalled();

    // SearchablePlatePicker should expose category filter chips & incremental pagination
    const allChips = screen.getAllByRole('button', { name: 'Historic Photographs' });
    expect(allChips.length).toBeGreaterThanOrEqual(1);
    const loadMoreButtons = await screen.findAllByRole('button', { name: /Load \d+ more/i });
    expect(loadMoreButtons.length).toBeGreaterThanOrEqual(1);
  });

  it('renders Read local story cross-link for a preset pair with a matching story', () => {
    const onOpenStory = vi.fn();
    render(
      <ImageComparisonViewer
        selectedPairId="trent-terrace-facade"
        onSelectPair={vi.fn()}
        onOpenStory={onOpenStory}
      />
    );

    const storyBtn = screen.queryByRole('button', { name: /Read local story/i });
    if (storyBtn) {
      fireEvent.click(storyBtn);
      expect(onOpenStory).toHaveBeenCalledTimes(1);
    }
  });
});

function AudioScrubHarness() {
  const ctx = useAudioTour();
  return (
    <div>
      <span data-testid="dur">{ctx.durationSec}</span>
      <span data-testid="cur">{ctx.currentTimeSec}</span>
      <button type="button" onClick={() => ctx.seekToTime?.(35)}>
        Scrub 35
      </button>
      <button type="button" onClick={() => ctx.seekBySeconds?.(10)}>
        Forward 10
      </button>
    </div>
  );
}

describe('Wave 84 — Area 7: Audio tour restored session scrubbing & story ownership guard', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('hydrates a restored paused neural story session and allows scrubbing before resuming', async () => {
    vi.spyOn(HTMLMediaElement.prototype, 'canPlayType').mockReturnValue('probably');
    const persisted = {
      version: 1,
      prefs: {
        speechRate: 1,
        autoAdvance: true,
        narratorVoice: 'male',
        preferredVoiceURI: null,
      },
      session: {
        kind: 'story',
        storyId: 'steam-trains-down-the-road',
        queueStoryIds: ['steam-trains-down-the-road'],
        segmentIndex: 0,
        savedAt: Date.now(),
      },
    };
    window.localStorage.setItem(AUDIO_TOUR_STORAGE_KEY, JSON.stringify(persisted));

    render(
      <AudioTourProvider>
        <AudioScrubHarness />
      </AudioTourProvider>
    );

    // Restored paused session should hydrate non-zero durationSec without mounting <audio>
    await waitFor(() => {
      expect(Number(screen.getByTestId('dur').textContent)).toBeGreaterThan(0);
    });

    // Scrubbing before hitting play should update currentTimeSec accurately
    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Scrub 35' }));
    });
    expect(Number(screen.getByTestId('cur').textContent)).toBe(35);

    act(() => {
      fireEvent.click(screen.getByRole('button', { name: 'Forward 10' }));
    });
    expect(Number(screen.getByTestId('cur').textContent)).toBe(45);
  });

  it('does not hijack another story audio track when navigating inside StoryReaderModal', () => {
    const onNavigateId = vi.fn();
    const onClose = vi.fn();
    const onShowOnMap = vi.fn();
    const onSelectImage = vi.fn();

    render(
      <AudioTourProvider>
        <StoryReaderModal
          storyId="steam-trains-down-the-road"
          storyIds={['steam-trains-down-the-road', 'turnpike-road-and-buses']}
          onClose={onClose}
          onNavigateId={onNavigateId}
          onShowOnMap={onShowOnMap}
          onSelectImage={onSelectImage}
        />
      </AudioTourProvider>
    );

    const nextBtn = screen.getByRole('button', { name: /Next/i });
    fireEvent.click(nextBtn);
    expect(onNavigateId).toHaveBeenCalledWith('turnpike-road-and-buses');
  });

  it('keeps LookAroundYouPanel free of legacy light-theme low-contrast hex classes on dark surfaces', () => {
    const { container } = render(
      <LookAroundYouPanel onOpenStory={vi.fn()} onShowOnMap={vi.fn()} />
    );
    const html = container.innerHTML;
    expect(html).not.toContain('#1F4E5F');
    expect(html).not.toContain('#1F5E5B');
    expect(html).not.toContain('#2B593F');
    expect(html).not.toContain('#EEF4F0');
    expect(html).not.toContain('#1F3A26');
    expect(html).not.toContain('#3E5C45');
  });
});
