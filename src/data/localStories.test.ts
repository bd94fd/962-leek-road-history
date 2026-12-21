// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { wgs84ToOsgb36EastNorth } from '../utils/osgb';
import { computeChainedLoopWalkingTime } from '../utils/walkingDistance';
import { CORRIDOR_CENTER as LIGHTWEIGHT_CORRIDOR_CENTER } from './corridorCenter';
import { GALLERY_ITEMS } from './galleryData';
import imageManifest from './imageManifest.json';
import {
  ENRICHED_LOCAL_STORIES,
  getStoryForLandmark,
  LOCAL_STORIES,
  WALKING_ADVENTURES,
} from './localStories';
import { LOCAL_STORY_SUMMARIES, WALKING_ADVENTURES_INDEX } from './localStoriesIndex';
import { CORRIDOR_CENTER, MAP_LANDMARKS } from './mapData';
import { SOURCES } from './sources';
import { TIMELINE } from './timelineData';

describe('localStories verified archive dataset', () => {
  it('provides captivating stories across curated walking adventures with valid landmarks, images, and sources', () => {
    expect(WALKING_ADVENTURES.length).toBeGreaterThanOrEqual(3);
    expect(LOCAL_STORIES.length).toBeGreaterThanOrEqual(12);

    const adventureIds = new Set(WALKING_ADVENTURES.map((a) => a.id));
    const landmarkById = new Map(MAP_LANDMARKS.map((l) => [l.id, l]));
    const galleryFiles = new Set(GALLERY_ITEMS.map((item) => item.file));
    const sourceIds = new Set(Object.keys(SOURCES));
    const seenIds = new Set<string>();

    for (const adventure of WALKING_ADVENTURES) {
      expect(galleryFiles.has(adventure.heroImageFile)).toBe(true);
    }

    for (const story of LOCAL_STORIES) {
      expect(seenIds.has(story.id)).toBe(false);
      seenIds.add(story.id);

      expect(adventureIds.has(story.adventureId)).toBe(true);
      expect(landmarkById.has(story.landmarkId)).toBe(true);
      // Exclude house-specific/terrace-bay pins except the dedicated 962 Leek Road & Trent Terrace anchor story
      const landmark = landmarkById.get(story.landmarkId);
      expect(landmark).toBeDefined();
      if (story.id === '962-leek-road-trent-terrace') {
        expect(landmark?.isTarget).toBe(true);
      } else {
        expect(landmark?.isTarget).not.toBe(true);
        expect(landmark?.category).not.toBe('Terrace & Architecture');
      }

      expect(galleryFiles.has(story.heroImageFile)).toBe(true);
      for (const extra of story.galleryImageFiles ?? []) {
        expect(galleryFiles.has(extra)).toBe(true);
      }

      expect(story.paragraphs.length).toBeGreaterThanOrEqual(2);
      expect(story.paragraphs.length).toBeLessThanOrEqual(3);
      for (const para of story.paragraphs) {
        expect(para.trim().length).toBeGreaterThanOrEqual(60);
      }

      expect(story.spotToday.trim().length).toBeGreaterThanOrEqual(30);
      expect(story.didYouKnow.trim().length).toBeGreaterThanOrEqual(30);
      expect(story.sourceIds.length).toBeGreaterThan(0);
      for (const sid of story.sourceIds) {
        expect(sourceIds.has(sid)).toBe(true);
      }
    }
  });

  it('enriches every story with computed walking distance and resolves stories by landmarkId', () => {
    expect(ENRICHED_LOCAL_STORIES).toHaveLength(LOCAL_STORIES.length);
    for (const story of ENRICHED_LOCAL_STORIES) {
      expect(story.walk.shortLabel).toMatch(/min walk|Right outside/i);
      if (story.id === '962-leek-road-trent-terrace') {
        expect(story.walk.meters).toBeGreaterThanOrEqual(0);
      } else {
        expect(story.walk.meters).toBeGreaterThan(0);
      }
    }

    const stationStory = getStoryForLandmark('bucknall-northwood-station');
    expect(stationStory?.id).toBe('steam-trains-down-the-road');
    expect(getStoryForLandmark('nonexistent-landmark')).toBeUndefined();
  });

  it('computes realistic chained-loop walking durations for WALKING_ADVENTURES core loops and tracks extension counts', () => {
    const landmarkById = new Map(MAP_LANDMARKS.map((l) => [l.id, l]));
    const expectedCoreMinutes: Record<string, number> = {
      'trains-canal': 49,
      'coal-mills-secrets': 48,
      'abbey-village': 68,
    };
    for (const adventure of WALKING_ADVENTURES) {
      const coreStories = LOCAL_STORIES.filter(
        (s) => s.adventureId === adventure.id && s.routeTier === 'core'
      );
      const extensionStories = LOCAL_STORIES.filter(
        (s) => s.adventureId === adventure.id && s.routeTier === 'extension'
      );
      expect(coreStories.length).toBeLessThanOrEqual(8);
      expect(adventure.coreStopCount).toBe(coreStories.length);
      expect(adventure.extensionStopCount).toBe(extensionStories.length);

      const stops = coreStories
        .map((s) => landmarkById.get(s.landmarkId))
        .filter((l): l is NonNullable<typeof l> => Boolean(l));
      const expected = computeChainedLoopWalkingTime(stops);
      expect(adventure.durationLabel).toBe(expected.label);
      expect(adventure.durationLabel).toMatch(/^\d+\s+min\s+loop$/);
      expect(expected.minutes).toBe(expectedCoreMinutes[adventure.id]);
      expect(expected.minutes).toBeLessThanOrEqual(75);
    }

    // Fix 1: Every story in LOCAL_STORY_SUMMARIES carries valid timelineEras so 100% of stories appear in Story Chapters
    expect(LOCAL_STORY_SUMMARIES).toHaveLength(39);
    for (const story of LOCAL_STORY_SUMMARIES) {
      expect(story.timelineEras.length, `${story.id} missing timelineEras`).toBeGreaterThan(0);
      expect(['core', 'extension']).toContain(story.routeTier);
    }
    const bagnall = LOCAL_STORY_SUMMARIES.find((s) => s.id === 'bagnall-and-corridor-churches');
    const hazelhurst = LOCAL_STORY_SUMMARIES.find(
      (s) => s.id === 'hazelhurst-aqueduct-and-upper-caldon'
    );
    expect(bagnall?.timelineEras.length).toBeGreaterThan(0);
    expect(hazelhurst?.timelineEras.length).toBeGreaterThan(0);
  });

  it('maintains monotonically non-decreasing start years in TIMELINE', () => {
    let prevStartYear = -Infinity;
    for (const entry of TIMELINE) {
      let startYear: number;
      if (/\b(?:million\s+years\s+ago|Ma)\b/i.test(entry.year)) {
        const m = entry.year.match(/(\d{1,4})/);
        startYear = m ? -Number(m[1]) * 1_000_000 : Number.NaN;
      } else if (/\b(?:BC|BCE)\b/i.test(entry.year)) {
        const m = entry.year.match(/(\d{1,4})/);
        startYear = m ? -Number(m[1]) : Number.NaN;
      } else if (/\bc\.\s*AD\b/i.test(entry.year)) {
        const m = entry.year.match(/(\d{1,2})(?:st|nd|rd|th)/i);
        startYear = m ? Number(m[1]) : Number.NaN;
      } else {
        const m = entry.year.match(/\b(\d{4})\b/);
        startYear = m ? Number(m[1]) : Number.NaN;
      }
      expect(Number.isFinite(startYear)).toBe(true);
      expect(startYear).toBeGreaterThanOrEqual(prevStartYear);
      prevStartYear = startYear;
    }
  });

  it('keeps MAP_LANDMARKS OSGB36 grid refs, compass bearings, and photo credits aligned with imageManifest.json', () => {
    const manifestByFile = new Map(imageManifest.map((e) => [e.file, e]));
    const computeBearing = (lat1: number, lon1: number, lat2: number, lon2: number) => {
      const rad = Math.PI / 180;
      const phi1 = lat1 * rad;
      const phi2 = lat2 * rad;
      const dLon = (lon2 - lon1) * rad;
      const y = Math.sin(dLon) * Math.cos(phi2);
      const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
      return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
    };

    for (const lm of MAP_LANDMARKS) {
      if (lm.gridRef) {
        const m = lm.gridRef.match(/^(SJ|SK)\s*(\d{3,5})\s*(\d{3,5})$/);
        expect(m, `${lm.id} valid SJ gridRef`).not.toBeNull();
        if (m) {
          const baseE = m[1] === 'SK' ? 400000 : 300000;
          const digits = m[2].length;
          const scale = 10 ** (5 - digits);
          const refE = baseE + Number(m[2]) * scale + scale / 2;
          const refN = 300000 + Number(m[3]) * scale + scale / 2;
          const { easting, northing } = wgs84ToOsgb36EastNorth(lm.lat, lm.lon);
          const distM = Math.hypot(easting - refE, northing - refN);
          expect(distM, `${lm.id} OSGB36 distance from ${lm.gridRef}`).toBeLessThanOrEqual(
            Math.max(150, scale * 1.5)
          );
        }
      }

      if (/\bdue north\b/i.test(lm.summary)) {
        const bearing = computeBearing(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon, lm.lat, lm.lon);
        expect(
          bearing <= 35 || bearing >= 325,
          `${lm.id} bearing ${Math.round(bearing)}° should be due north`
        ).toBe(true);
      }

      if (lm.imageFile) {
        const manifestEntry = manifestByFile.get(lm.imageFile);
        const creditMatch = lm.summary.match(/\(([^(),]+),\s*CC\s+BY/i);
        if (creditMatch && manifestEntry?.creator) {
          const cited = creditMatch[1].trim().toLowerCase();
          const actual = manifestEntry.creator.trim().toLowerCase();
          expect(
            actual.includes(cited) || cited.includes(actual),
            `${lm.id} photo credit "${creditMatch[1]}" vs manifest "${manifestEntry.creator}"`
          ).toBe(true);
        }
      }
    }
  });

  it('keeps lightweight localStoriesIndex.ts and corridorCenter.ts in 1:1 parity with canonical datasets', () => {
    expect(LIGHTWEIGHT_CORRIDOR_CENTER).toEqual(CORRIDOR_CENTER);
    expect(WALKING_ADVENTURES_INDEX).toHaveLength(WALKING_ADVENTURES.length);
    for (let i = 0; i < WALKING_ADVENTURES.length; i++) {
      expect(WALKING_ADVENTURES_INDEX[i].id).toBe(WALKING_ADVENTURES[i].id);
      expect(WALKING_ADVENTURES_INDEX[i].title).toBe(WALKING_ADVENTURES[i].title);
      expect(WALKING_ADVENTURES_INDEX[i].subtitle).toBe(WALKING_ADVENTURES[i].subtitle);
      expect(WALKING_ADVENTURES_INDEX[i].durationLabel).toBe(WALKING_ADVENTURES[i].durationLabel);
      expect(WALKING_ADVENTURES_INDEX[i].accentColor).toBe(WALKING_ADVENTURES[i].accentColor);
      expect(WALKING_ADVENTURES_INDEX[i].heroImageFile).toBe(WALKING_ADVENTURES[i].heroImageFile);
      expect(WALKING_ADVENTURES_INDEX[i].description).toBe(WALKING_ADVENTURES[i].description);
    }

    expect(LOCAL_STORY_SUMMARIES).toHaveLength(ENRICHED_LOCAL_STORIES.length);
    for (let i = 0; i < ENRICHED_LOCAL_STORIES.length; i++) {
      const summary = LOCAL_STORY_SUMMARIES[i];
      const full = ENRICHED_LOCAL_STORIES[i];
      expect(summary.id).toBe(full.id);
      expect(summary.adventureId).toBe(full.adventureId);
      expect(summary.landmarkId).toBe(full.landmarkId);
      expect(summary.title).toBe(full.title);
      expect(summary.hook).toBe(full.hook);
      expect(summary.era).toBe(full.era);
      expect(summary.heroImageFile).toBe(full.heroImageFile);
      expect(summary.galleryQuery).toBe(full.galleryQuery);
      expect(summary.plateCount).toBe(1 + (full.galleryImageFiles?.length ?? 0));
      expect(summary.walk.meters).toBe(full.walk.meters);
      expect(summary.walk.minutes).toBe(full.walk.minutes);
      expect(summary.walk.shortLabel).toBe(full.walk.shortLabel);
    }
  });

  it('enforces Wave 77 story coverage guardrails across archive photos, source families, and gallery queries', () => {
    expect(LOCAL_STORIES.length).toBeGreaterThanOrEqual(22);

    const uniqueLinkedFiles = new Set<string>();
    const linkedFamilies = new Set<string>();

    for (const story of LOCAL_STORIES) {
      expect(story.galleryQuery.trim().length).toBeGreaterThanOrEqual(3);
      const qLower = story.galleryQuery.trim().toLowerCase();
      const matchedCount = GALLERY_ITEMS.filter((item) => {
        const hay =
          `${item.caption} ${item.date} ${item.source} ${item.category} ${item.file}`.toLowerCase();
        return hay.includes(qLower);
      }).length;
      expect(
        matchedCount,
        `${story.id} galleryQuery "${story.galleryQuery}" should match >= 3 gallery items`
      ).toBeGreaterThanOrEqual(3);

      const perStorySeen = new Set<string>([story.heroImageFile]);
      uniqueLinkedFiles.add(story.heroImageFile);
      linkedFamilies.add(story.heroImageFile.split('_')[0]);

      for (const extra of story.galleryImageFiles ?? []) {
        expect(perStorySeen.has(extra), `${story.id} duplicate image ${extra}`).toBe(false);
        perStorySeen.add(extra);
        uniqueLinkedFiles.add(extra);
        linkedFamilies.add(extra.split('_')[0]);
      }
    }

    expect(uniqueLinkedFiles.size).toBeGreaterThanOrEqual(450);
    for (const family of [
      'pasttrack',
      'commons',
      'crt',
      'bfa',
      'smg',
      'nrm',
      'mace',
      'va',
      'bfi',
      'geograph',
      'rail',
      'flickr',
      'potteries',
    ]) {
      expect(linkedFamilies.has(family), `source family ${family} linked in stories`).toBe(true);
    }
  });

  it('pairs at least one pre-2000 photograph and one 2000+ photograph in every Local Story (excluding maps, plans, and diagrams)', () => {
    const manifestByFile = new Map(imageManifest.map((entry) => [entry.file, entry]));

    const isNonPhotoMapOrDiagram = (entry: (typeof imageManifest)[number]): boolean => {
      if (entry.category === 'Archive Records') return true;
      if (
        /^(nls_|os_|bgs_|tithe_|osm_|sabre_|plan_|map_|diagram_|floorplan_|epc_)/i.test(entry.file)
      ) {
        return true;
      }
      if (/^potteries_(?:18\d\d|19\d\d)_(?:os|map)_/i.test(entry.file)) return true;
      if (/^bfa_map_/i.test(entry.file)) return true;
      if (
        entry.category === 'Maps & Aerials' &&
        !/\b(aerial|aerofilms|drone|oblique|view from above|eaw\d+|epw\d+)\b/i.test(
          `${entry.caption} ${entry.file}`
        )
      ) {
        return true;
      }
      return false;
    };

    const extractPhotoYear = (dateStr: string | undefined): number | null => {
      const m = String(dateStr ?? '').match(/\b(1[89]\d{2}|20\d{2})\b/);
      return m ? Number(m[1]) : null;
    };

    expect(getStoryForLandmark('eastwood-emma-bridgewater-pottery')?.id).toBe(
      'eastwood-emma-bridgewater-pottery'
    );
    expect(getStoryForLandmark('hanley-pottery-bucknall-new-road')?.id).toBe(
      'hanley-pottery-bucknall-new-road'
    );

    for (const story of LOCAL_STORIES) {
      const allFiles = [story.heroImageFile, ...(story.galleryImageFiles ?? [])];
      let pre2000Photos = 0;
      let modernPhotos = 0;

      for (const file of allFiles) {
        const entry = manifestByFile.get(file);
        if (!entry || isNonPhotoMapOrDiagram(entry)) continue;
        const year = extractPhotoYear(entry.date);
        if (year !== null && year < 2000) pre2000Photos += 1;
        if (year !== null && year >= 2000) modernPhotos += 1;
      }

      expect(
        pre2000Photos,
        `${story.id} must link at least 1 pre-2000 photograph (excluding maps/plans/diagrams)`
      ).toBeGreaterThanOrEqual(1);
      expect(
        modernPhotos,
        `${story.id} must link at least 1 2000+ photograph (excluding maps/plans/diagrams)`
      ).toBeGreaterThanOrEqual(1);
    }
  });

  it('keeps story prose, hooks, quick facts, and walking clues free of raw archival reference codes', () => {
    const rawArchivalCodePatterns: readonly { label: string; pattern: RegExp }[] = [
      { label: 'TNA prefix', pattern: /\bTNA\b/ },
      { label: 'SRO / Staffs RO prefix', pattern: /\b(?:Staffs\s+RO|SRO)\b/ },
      { label: 'NHLE code', pattern: /\bNHLE\b/ },
      { label: 'WMO code', pattern: /\bWMO\s*\d+/ },
      { label: 'WSAS citation', pattern: /\bWSAS\b/ },
      { label: 'Past Track Ref. number', pattern: /\b(?:Ref\.?\s*\d+|Past\s+Track\s+\d+)\b/i },
      { label: 'Geograph numeric ID', pattern: /\bGeograph\s+\d+\b/i },
      { label: 'Aerofilms flight code', pattern: /\b(?:EPW|EAW)\d{5,}\b/ },
      { label: 'British Library shelfmark', pattern: /\bBL\s+Cotton\b/ },
      { label: 'Command Paper code', pattern: /\bCmd\.?\s*\d+\b/ },
      { label: 'Statutory Instrument code', pattern: /\bSI\s+\d{4}\/\d+\b/ },
      { label: 'Regnal statute citation', pattern: /\b\d+\s+(?:Vict|Geo|Edw|Will|Eliz)\./i },
      {
        label: 'London Gazette issue or supplement number',
        pattern: /\b(?:London\s+)?Gazette\s+(?:Issue|Supplement|No\.?)\s*\d+/i,
      },
      { label: 'Gazette issue number', pattern: /\bIssues?\s+\d{4,6}\b/i },
      { label: 'Archive class/piece shelfmark', pattern: /\b[A-Z]{1,4}\s*\d+\/\d+/ },
      { label: 'County record shelfmark', pattern: /\b(?:D\d+|D\([A-Z]\)|SD\d+)\/\d+/ },
      { label: 'Quarter Sessions or OS trig code', pattern: /\b(?:Q\/[A-Z]+\/\d+|SJ\/\d+\/)/ },
      { label: 'Diocesan or Lambeth shelfmark', pattern: /\b(?:B\/[A-Z]\/\d+\/\d+|ECE\/\d+\/)/ },
      { label: 'Bare 6-8 digit catalogue number', pattern: /\b\d{6,8}\b/ },
    ];

    const violations: string[] = [];
    for (const story of LOCAL_STORIES) {
      const fields: readonly [string, string][] = [
        ['hook', story.hook],
        ...story.paragraphs.map((text, idx): [string, string] => [`paragraphs[${idx}]`, text]),
        ['didYouKnow', story.didYouKnow],
        ['spotToday', story.spotToday],
      ];
      for (const [field, text] of fields) {
        for (const { label, pattern } of rawArchivalCodePatterns) {
          const match = text.match(pattern);
          if (match) {
            violations.push(`${story.id}.${field} matched ${label}: "${match[0]}"`);
          }
        }
      }
    }

    expect(
      violations,
      `Found raw archival reference codes in story prose (move citations to sourceIds):\n${violations.join('\n')}`
    ).toEqual([]);
  });

  it('keeps story galleries free of off-topic cross-subject photo mismatches', () => {
    const forbiddenByStory: Record<string, readonly string[]> = {
      'coal-miners-under-bucknall': [
        'pasttrack_1937_meakin_eagle_pottery_hanley_33292.jpg',
        'pasttrack_1900_1901_mouldmakers_joiners_square_16266.jpg',
      ],
      'young-river-trent': [
        'bfa_1933_epw041807_epw041807_england_1933.jpg',
        'bfa_1933_epw041808_epw041808_england_1933.jpg',
      ],
      'corridor-post-office-savings-building-societies': [
        'bfa_1946_eaw001876_eaw001876_england_1946.jpg',
      ],
      'deep-pit-sneyd-and-mossfield-disasters': [
        'pasttrack_undated_resource_details_370.jpg',
        'pasttrack_undated_resource_details_371.jpg',
        'pasttrack_undated_exhibition_details_372.jpg',
      ],
      'finney-gardens-brass-bands': [
        'mace_1959_midlands_news_19101959_first_aid_c.jpg',
        'mace_1983_central_news_30031983_stanley_matt.jpg',
      ],
      'corridor-nonconformist-chapels': ['pasttrack_1964_bucknall_park_view.png'],
      'potteries-unrest-1842-and-clean-air': [
        'loc_1907_2026687394_trademark_registration.jpg',
        'loc_1902_2024649308_trademark_registration.jpg',
      ],
      'glowing-steel-ivy-house-foundry': [
        'smg_co217174.jpg',
        'smg_co8664940.jpg',
        'bfi_1982_mauing_the_saggar.jpg',
      ],
    };

    const byId = new Map(LOCAL_STORIES.map((story) => [story.id, story]));
    for (const [storyId, forbiddenFiles] of Object.entries(forbiddenByStory)) {
      const story = byId.get(storyId);
      expect(story, `Story ${storyId} should exist`).toBeDefined();
      const linked = new Set([story?.heroImageFile, ...(story?.galleryImageFiles ?? [])]);
      for (const file of forbiddenFiles) {
        expect(linked.has(file), `${storyId} should not link off-topic image ${file}`).toBe(false);
      }
    }
  });
});
