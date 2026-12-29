// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LOCAL_STORIES } from '../data/localStories';
import { MAP_LANDMARKS } from '../data/mapData';
import {
  getInlinePhotosForStory,
  getStoryMapSpotlightContext,
  STORY_SAME_PLACE_COMPARISONS,
} from '../data/storyNarrativePolish';
import {
  filterPublicLandmarks,
  filterPublicStories,
  filterPublicStoryIds,
  isPrivateStoryId,
} from '../utils/publicVisibility';

const PRIVATE_LEAK_RE = /\b(?:Trent Terrace|962 Leek Road|No\.\s*962|ST1\s*6AT)\b/i;
const WALK_PROMPT_RE = /\b(?:walk|walking|stroll|strolling)\b/i;

const SPOTLIGHT_YEAR_LABELS = [
  '1836',
  '1837',
  '1845',
  '1848',
  '1849',
  '1880s',
  '1890',
  '1897',
  '1900',
  '1902',
  '1920s',
  '1930s',
  '1945',
  '1950s',
  '1967',
] as const;

describe('Public #private/962 isolation & retired walk-copy regression guard', () => {
  it('contains zero Trent Terrace or 962 Leek Road leaks across all public stories, inline captions, and comparison explanations', () => {
    const publicStories = filterPublicStories(LOCAL_STORIES);
    const publicStoryIds = new Set(publicStories.map((story) => story.id));
    expect(publicStories.length).toBeGreaterThanOrEqual(42);

    const violations: string[] = [];

    for (const story of publicStories) {
      const check = (field: string, value: string | undefined) => {
        if (value && PRIVATE_LEAK_RE.test(value)) {
          violations.push(`story:${story.id} ${field}: ${value}`);
        }
      };

      check('title', story.title);
      check('hook', story.hook);
      story.paragraphs.forEach((p, idx) => {
        check(`paragraphs[${idx}]`, p);
      });
      check('spotToday', story.spotToday);
      check('didYouKnow', story.didYouKnow);
      story.openQuestions?.forEach((q, idx) => {
        check(`openQuestions[${idx}].question`, q.question);
        check(`openQuestions[${idx}].clue`, q.clue);
      });
      story.matchedFilms?.forEach((f, idx) => {
        check(`matchedFilms[${idx}].matchNote`, f.matchNote);
      });

      getInlinePhotosForStory(story.id).forEach((cue, idx) => {
        check(`inline[${idx}].whatItShows`, cue.whatItShows);
        check(`inline[${idx}].whyItMatters`, cue.whyItMatters);
      });
    }

    for (const [storyId, entries] of Object.entries(STORY_SAME_PLACE_COMPARISONS)) {
      if (!publicStoryIds.has(storyId)) continue;
      entries.forEach((entry, idx) => {
        if (PRIVATE_LEAK_RE.test(entry.whatYouAreLookingAt)) {
          violations.push(`comp:${storyId}[${idx}].whatYouAreLookingAt`);
        }
        if (PRIVATE_LEAK_RE.test(entry.whyItChanged)) {
          violations.push(`comp:${storyId}[${idx}].whyItChanged`);
        }
      });
    }

    expect(violations).toEqual([]);
  });

  it('keeps Story-Year Map spotlight context free of Trent Terrace and 962 Leek Road for all historic map eras', () => {
    const violations: string[] = [];
    for (const yearLabel of SPOTLIGHT_YEAR_LABELS) {
      const ctx = getStoryMapSpotlightContext(
        {
          id: 'bucknall-sample',
          title: 'Bucknall Sample',
          era: yearLabel,
          spotToday: 'Look along Leek Road in Bucknall.',
          landmark: { title: 'Bucknall & Northwood Station', shortTitle: 'Bucknall Station' },
        },
        {
          layerId: 'nls-6inch',
          yearLabel,
          eraTitle: `${yearLabel} Historic Map`,
        }
      );
      if (PRIVATE_LEAK_RE.test(ctx.eraWhy)) {
        violations.push(`${yearLabel}: ${ctx.eraWhy}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('contains zero Trent Terrace or 962 Leek Road leaks in any public Map landmark summary', () => {
    const publicLandmarks = filterPublicLandmarks(MAP_LANDMARKS);
    expect(publicLandmarks.length).toBeGreaterThanOrEqual(120);

    const violations: string[] = [];
    for (const landmark of publicLandmarks) {
      if (
        PRIVATE_LEAK_RE.test(landmark.title) ||
        PRIVATE_LEAK_RE.test(landmark.shortTitle) ||
        PRIVATE_LEAK_RE.test(landmark.summary)
      ) {
        violations.push(`landmark:${landmark.id}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('contains zero retired walking framing in public story hooks, spotToday prompts, and public UI titles/labels', () => {
    const publicStories = filterPublicStories(LOCAL_STORIES);
    const violations: string[] = [];

    for (const story of publicStories) {
      if (WALK_PROMPT_RE.test(story.hook)) {
        violations.push(`story:${story.id} hook: ${story.hook}`);
      }
      if (WALK_PROMPT_RE.test(story.spotToday)) {
        violations.push(`story:${story.id} spotToday: ${story.spotToday}`);
      }
    }

    const root = process.cwd();
    const readStripped = (relPath: string) =>
      fs
        .readFileSync(path.join(root, relPath), 'utf8')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');

    const appSource = readStripped('src/App.tsx');
    if (/True Local Stories Within Walking Distance/i.test(appSource)) {
      violations.push('src/App.tsx: TAB_TITLES.explore still contains retired walking title');
    }

    for (const mapFile of [
      'src/components/map/usePrimaryMapOverlays.ts',
      'src/components/map/HistoricMapDirectories.tsx',
      'src/components/map/HistoricMapBanners.tsx',
    ]) {
      const content = readStripped(mapFile);
      if (/\bwalk\.(?:shortLabel|label)\b/.test(content)) {
        violations.push(`${mapFile}: still renders walk.shortLabel or walk.label`);
      }
    }

    const bannersSource = readStripped('src/components/map/HistoricMapBanners.tsx');
    if (/Live walking controls/i.test(bannersSource)) {
      violations.push('src/components/map/HistoricMapBanners.tsx: still has Live walking controls');
    }

    const railSource = readStripped('src/components/map/HistoricMapRightRail.tsx');
    if (/opens walking directions|tour walking route/i.test(railSource)) {
      violations.push(
        'src/components/map/HistoricMapRightRail.tsx: still has walking directions sr-only text'
      );
    }

    expect(violations).toEqual([]);
  });

  it('preserves the private 962-leek-road-trent-terrace story and all 6 private landmarks intact', () => {
    const privateStory = LOCAL_STORIES.find((s) => s.id === '962-leek-road-trent-terrace');
    expect(privateStory).toBeDefined();
    expect(privateStory?.paragraphs.join(' ')).toContain('Trent Terrace');
    expect(isPrivateStoryId('962-leek-road-trent-terrace')).toBe(true);
    expect(isPrivateStoryId('steam-trains-down-the-road')).toBe(false);
    expect(
      filterPublicStoryIds(['steam-trains-down-the-road', '962-leek-road-trent-terrace'])
    ).toEqual(['steam-trains-down-the-road']);
    expect(
      filterPublicStoryIds(['steam-trains-down-the-road', '962-leek-road-trent-terrace'], true)
    ).toEqual(['steam-trains-down-the-road', '962-leek-road-trent-terrace']);

    const allLandmarks = MAP_LANDMARKS;
    const publicLandmarks = filterPublicLandmarks(allLandmarks);
    expect(allLandmarks.length - publicLandmarks.length).toBe(6);
  });

  it('contains zero 962 Leek Road, Trent Terrace, #private/962, or private Rightmove leaks in public story JSON manifests and featured landing videos', async () => {
    const { FEATURED_VIDEOS } = await import('../data/landingData');
    const violations: string[] = [];

    for (const video of FEATURED_VIDEOS) {
      if (PRIVATE_LEAK_RE.test(video.title) || PRIVATE_LEAK_RE.test(video.description)) {
        violations.push(`landingData.FEATURED_VIDEOS: ${video.title}`);
      }
    }

    const storiesDir = path.join(process.cwd(), 'public', 'data', 'stories');
    for (const fileName of fs.readdirSync(storiesDir).sort()) {
      if (!fileName.endsWith('.json') || fileName === '962-leek-road-trent-terrace.json') continue;
      const raw = fs.readFileSync(path.join(storiesDir, fileName), 'utf8');
      const serialized = JSON.stringify(JSON.parse(raw));
      if (
        PRIVATE_LEAK_RE.test(serialized) ||
        /#private\/962/i.test(serialized) ||
        /rightmove_.*962|facade_966_964_962/i.test(serialized)
      ) {
        violations.push(`public/data/stories/${fileName}`);
      }
    }

    expect(violations).toEqual([]);
  });

  it('keeps public map overlays, crt-fowler-caldon-1932 label, and manifest.webmanifest free of private leaks and retired walk copy', async () => {
    const { GEOLOGY_WMS_OVERLAYS, HISTORIC_OVERLAYS, LOCAL_MAP_PLATES } = await import(
      '../data/mapData'
    );
    const { validatePublicArtifactIsolation } = await import(
      // @ts-expect-error -- .mjs validator script has no declaration file
      '../../scripts/lib/archive-parity.mjs'
    );
    const violations: string[] = [];

    for (const overlay of [...GEOLOGY_WMS_OVERLAYS, ...HISTORIC_OVERLAYS]) {
      if (PRIVATE_LEAK_RE.test(overlay.description)) {
        violations.push(`overlay:${overlay.id}`);
      }
    }
    const fowlerPlate = LOCAL_MAP_PLATES['crt-fowler-caldon-1932'];
    if (fowlerPlate && PRIVATE_LEAK_RE.test(fowlerPlate.label)) {
      violations.push(`plate:crt-fowler-caldon-1932`);
    }

    const manifestContent = fs.readFileSync(
      path.join(process.cwd(), 'public', 'manifest.webmanifest'),
      'utf8'
    );
    const manifestErrors = validatePublicArtifactIsolation({
      label: 'public/manifest.webmanifest',
      content: manifestContent,
      checkRetiredWalkCopy: true,
    });
    expect(manifestErrors).toEqual([]);
    expect(violations).toEqual([]);

    // Verify helper catches injected leaks and retired walk copy
    const injectedErrors = validatePublicArtifactIsolation({
      label: 'synthetic.json',
      content: 'Trent Terrace Local History on Foot',
      checkRetiredWalkCopy: true,
    });
    expect(injectedErrors.length).toBeGreaterThanOrEqual(2);
  });

  it('parses decade strings and post-1850 midpoints in extractStoryFocalYear and selects Milton 1890 / Abbey Hulton 1967 plates', async () => {
    const { extractStoryFocalYear, selectHistoricLayerForStory } = await import(
      '../utils/storyMapLayer'
    );

    expect(extractStoryFocalYear('1860s')).toBe(1865);
    expect(extractStoryFocalYear('1876–1986')).toBe(1931);
    expect(extractStoryFocalYear('1841–1992')).toBe(1917);

    const miltonStory = LOCAL_STORIES.find((s) => s.id === 'hardmans-tar-works-milton-works');
    const postOfficeStory = LOCAL_STORIES.find(
      (s) => s.id === 'corridor-post-office-savings-building-societies'
    );
    expect(miltonStory?.preferredHistoricLayerId).toBe('os-milton-caldon-1890');
    expect(postOfficeStory?.preferredHistoricLayerId).toBe('os-natgrid-abbey-hulton-1967');
    if (miltonStory) {
      expect(selectHistoricLayerForStory(miltonStory).layerId).toBe('os-milton-caldon-1890');
    }
    if (postOfficeStory) {
      expect(selectHistoricLayerForStory(postOfficeStory).layerId).toBe(
        'os-natgrid-abbey-hulton-1967'
      );
    }
  });

  it('rejects out-of-county homonyms in imageManifest via validateImageManifestHomonyms while honoring corridor exceptions', async () => {
    // @ts-expect-error -- .mjs validator script has no declaration file
    const { validateImageManifestHomonyms } = await import('../../scripts/check-assets.mjs');
    const homonymConfig = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'homonymExclusions.json'), 'utf8')
    );

    const badEntries = [
      {
        file: 'bfa_1951_eaw039842.jpg',
        caption: 'The Victoria Estate, Kirkhams, Whitefield (1951)',
        alt: 'Aerial view near Heaton Park',
        sourceUrl: 'https://example.org/whitefield',
      },
      {
        file: 'crt_1900_preston_brook.jpg',
        caption: 'Bridge at Preston Brook (1900)',
        alt: 'Preston Brook canal',
        sourceUrl: 'https://example.org/preston-brook',
      },
      {
        file: 'pasttrack_1911_gnosall.jpg',
        caption: 'Gnosall village street (1911)',
        alt: 'Gnosall',
        sourceUrl: 'https://example.org/gnosall',
      },
      {
        file: 'pasttrack_1975_bagnall_lock_bridge_alrewas_37194.jpg',
        caption: 'Bagnall Lock Bridge, Alrewas (1975–1985)',
        alt: 'Bagnall Lock Bridge at Alrewas in East Staffordshire',
        sourceUrl: 'https://example.org/alrewas',
      },
    ];
    const errors: string[] = [];
    validateImageManifestHomonyms({
      manifestEntries: badEntries,
      homonymConfig,
      addError: (msg: string) => errors.push(msg),
    });
    expect(errors.length).toBeGreaterThanOrEqual(4);
    expect(errors.some((e) => /Alrewas|Bagnall\\s\+Lock/i.test(e))).toBe(true);

    const exceptionEntry = [
      {
        file: 'commons_2018_stockton_brook_caldon_canal.jpg',
        caption: 'Stockton Brook locks on the Caldon Canal (2018)',
        alt: 'Caldon Canal at Stockton Brook',
        sourceUrl: 'https://example.org/caldon',
      },
    ];
    const exceptionErrors: string[] = [];
    validateImageManifestHomonyms({
      manifestEntries: exceptionEntry,
      homonymConfig,
      addError: (msg: string) => exceptionErrors.push(msg),
    });
    expect(exceptionErrors).toEqual([]);
  });

  it('seals public Map datasets (STATUTORY_HERITAGE_RECORDS, BGS_BOREHOLES), removes Footprints/walk label from HistoricMapRightRail, and gates ?tour= and ?outline=1 behind includePrivate962', async () => {
    const { STATUTORY_HERITAGE_RECORDS, BGS_BOREHOLES, LOCAL_MAP_PLATES } = await import(
      '../data/mapData'
    );
    const violations: string[] = [];

    for (const rec of STATUTORY_HERITAGE_RECORDS) {
      for (const [k, v] of Object.entries(rec)) {
        if (typeof v === 'string' && PRIVATE_LEAK_RE.test(v)) {
          violations.push(`STATUTORY_HERITAGE_RECORDS:${rec.id}.${k}: ${v}`);
        }
      }
    }

    for (const bh of BGS_BOREHOLES) {
      for (const [k, v] of Object.entries(bh)) {
        if (typeof v === 'string' && PRIVATE_LEAK_RE.test(v)) {
          violations.push(`BGS_BOREHOLES:${bh.id}.${k}: ${v}`);
        }
      }
    }

    const root = process.cwd();
    const railSource = fs.readFileSync(
      path.join(root, 'src/components/map/HistoricMapRightRail.tsx'),
      'utf8'
    );
    if (/\bFootprints\b/.test(railSource) || /activeTourLandmarkWalk/.test(railSource)) {
      violations.push(
        'HistoricMapRightRail.tsx still references Footprints icon or activeTourLandmarkWalk'
      );
    }

    const filtersSource = fs.readFileSync(
      path.join(root, 'src/components/map/useHistoricMapFilters.ts'),
      'utf8'
    );
    if (!/includePrivate962/.test(filtersSource) || !/962-leek-road/.test(filtersSource)) {
      violations.push(
        'useHistoricMapFilters.ts must gate private-landmark boreholes behind includePrivate962'
      );
    }

    const urlSyncSource = fs.readFileSync(
      path.join(root, 'src/components/map/useHistoricMapUrlSync.ts'),
      'utf8'
    );
    if (!/includePrivate962/.test(urlSyncSource)) {
      violations.push(
        'useHistoricMapUrlSync.ts must gate ?tour= and ?outline=1 behind includePrivate962'
      );
    }

    const tourSource = fs.readFileSync(
      path.join(root, 'src/components/map/useHistoricMapTour.ts'),
      'utf8'
    );
    if (!/includePrivate962/.test(tourSource)) {
      violations.push('useHistoricMapTour.ts must gate GUIDED_TOURS behind includePrivate962');
    }

    const overlaysSource = fs.readFileSync(
      path.join(root, 'src/components/map/usePrimaryMapOverlays.ts'),
      'utf8'
    );
    if (!/!showTerraceOutline \|\| !includePrivate962/.test(overlaysSource)) {
      violations.push(
        'usePrimaryMapOverlays.ts must gate CORRIDOR_HIGHLIGHTS outline behind includePrivate962'
      );
    }

    // Verify 4 recategorized historic maps in imageManifest.json
    const manifest: Array<{ file: string; category: string }> = JSON.parse(
      fs.readFileSync(path.join(root, 'src/data/imageManifest.json'), 'utf8')
    );
    for (const mapFile of [
      'wellcome_1902_bucknall_hospital_plan_hcb634vq.jpg',
      'bgs_geology_st1_6at.png',
      'os_plan_964_962.png',
      'tna_ir132_6_bucknall.png',
    ]) {
      const entry = manifest.find((m) => m.file === mapFile);
      if (entry?.category !== 'Maps & Aerials') {
        violations.push(`imageManifest:${mapFile} expected category 'Maps & Aerials'`);
      }
    }

    // Verify 5 corridor maps and 18 CRT D0901 plans are wired in LOCAL_MAP_PLATES
    const plateFiles = new Set<string>();
    for (const plate of Object.values(LOCAL_MAP_PLATES)) {
      plateFiles.add(plate.imageFile);
      for (const sheet of plate.sheets ?? []) {
        plateFiles.add(sheet.imageFile);
      }
    }
    for (const reqFile of [
      'commons_1883_map_of_staffordshire_os_map_name_012_s_001.jpg',
      'potteries_1890_os_milton_caldon_trent.jpg',
      'potteries_maps_ivy_house_1890.jpg',
      'potteries_1898_parks_northwood_1_1898.jpg',
      'potteries_1902_1902_map_of_the_potteries_loop_hanley_1902.jpg',
    ]) {
      if (!plateFiles.has(reqFile)) {
        violations.push(`LOCAL_MAP_PLATES missing corridor map ${reqFile}`);
      }
    }
    const crtPlate = LOCAL_MAP_PLATES['crt-caldon-subsidence-1941-1949'];
    expect(crtPlate?.sheets?.length).toBe(18);

    expect(violations).toEqual([]);
  });
});
