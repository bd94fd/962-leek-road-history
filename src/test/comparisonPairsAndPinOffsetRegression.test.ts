// @vitest-environment node
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { MAP_LANDMARKS } from '../data/mapData';
import { STORY_SAME_PLACE_COMPARISONS } from '../data/storyNarrativePolish';

function haversineMetres(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6_371_000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function extractFirstYear(label: string): number | null {
  const m = label.match(/\b(1[789]\d{2}|20\d{2})\b/);
  return m ? Number(m[1]) : null;
}

describe('Workstream 3 — Then & Now comparisons, aspect ratios, pin offsets & modern-vs-modern guard', () => {
  const pairById = new Map(COMPARISON_PAIRS.map((p) => [p.id, p]));
  const landmarkById = new Map(MAP_LANDMARKS.map((l) => [l.id, l]));

  it('wires all 8 verified orientation-matched (<= 1.35x) comparisons into STORY_SAME_PLACE_COMPARISONS with unique captions', async () => {
    const wired: readonly [string, string][] = [
      ['botteslow-manor-brook-house', 'brookhouse-lane-farmhouse-bucknall-pair'],
      ['job-meigh-ash-hall-estate', 'ash-hall-bucknall-cassel-hospital'],
      ['milton-village-parish-and-cruck-house', 'st-philip-st-james-milton'],
      ['abbey-hulton-interwar-estates-sutton-dwellings', 'greasley-road-eaves-lane'],
      ['foxley-lift-bridge-british-aluminium-milton', 'foxley-lift-bridge-caldon-canal'],
      ['hanley-cemetery-and-victorian-parishes', 'hanley-municipal-cemetery-chapels'],
      ['corridor-sewage-destructor-baths', 'caldon-canal-cromer-road-northwood'],
      ['staffordshire-potteries-waterworks', 'stockton-brook-waterworks-pumping-station'],
    ];

    const seenWhat = new Set<string>();
    const seenWhy = new Set<string>();

    for (const [storyId, pairId] of wired) {
      const pair = pairById.get(pairId);
      expect(pair, `Missing pair ${pairId}`).toBeDefined();
      if (!pair) continue;
      const linkedStories = new Set([pair.storyId, ...(pair.storyIds ?? [])]);
      expect(linkedStories.has(storyId), `Pair ${pairId} not linked to ${storyId}`).toBe(true);

      const entries = STORY_SAME_PLACE_COMPARISONS[storyId] ?? [];
      const entry = entries.find((e) => e.pairId === pairId);
      expect(entry, `STORY_SAME_PLACE_COMPARISONS missing ${storyId} -> ${pairId}`).toBeDefined();
      if (!entry) continue;
      expect(entry.whatYouAreLookingAt.length).toBeGreaterThan(40);
      expect(entry.whyItChanged.length).toBeGreaterThan(40);
      expect(seenWhat.has(entry.whatYouAreLookingAt)).toBe(false);
      expect(seenWhy.has(entry.whyItChanged)).toBe(false);
      seenWhat.add(entry.whatYouAreLookingAt);
      seenWhy.add(entry.whyItChanged);

      const beforeMeta = await sharp(
        path.join(process.cwd(), 'public', 'images', pair.beforeFile)
      ).metadata();
      const afterMeta = await sharp(
        path.join(process.cwd(), 'public', 'images', pair.afterFile)
      ).metadata();
      const arBefore = (beforeMeta.width ?? 1) / (beforeMeta.height ?? 1);
      const arAfter = (afterMeta.width ?? 1) / (afterMeta.height ?? 1);
      const ratio = Math.max(arBefore / arAfter, arAfter / arBefore);
      expect(ratio, `Orientation mismatch for ${pairId}: ${ratio.toFixed(2)}x`).toBeLessThanOrEqual(
        1.35
      );
    }
  });

  it('renames trent-sanitary-works-1931-1951-aerials to trent-sanitary-works-1963-2005', () => {
    expect(pairById.has('trent-sanitary-works-1931-1951-aerials')).toBe(false);
    expect(pairById.has('trent-sanitary-works-1963-2005')).toBe(true);
    const sanitaryEntries = STORY_SAME_PLACE_COMPARISONS['corridor-sanitary-ware-and-china-works'];
    expect(sanitaryEntries?.some((e) => e.pairId === 'trent-sanitary-works-1963-2005')).toBe(true);
  });

  it('keeps all 8 audited public in-story comparison landmarks within 200m of verified Geograph coordinates', () => {
    const verifiedPhotoCoords: ReadonlyArray<{ pairId: string; lat: number; lon: number }> = [
      { pairId: 'eastwood-hanley-fc-trentmill-road', lat: 53.01578, lon: -2.16288 },
      { pairId: 'lawn-farm-berry-hill-moated-site', lat: 53.00818, lon: -2.13111 },
      { pairId: 'sacred-heart-church-jasper-street-hanley', lat: 53.0217, lon: -2.17349 },
      { pairId: 'central-forest-park-post-reclamation', lat: 53.03446, lon: -2.17413 },
      { pairId: 'dividy-road-bucknall-1985-2014', lat: 53.01716, lon: -2.13978 },
      { pairId: 'hanley-park-ornamental-lake', lat: 53.01244, lon: -2.17628 },
      { pairId: 'trent-sanitary-works-1963-2005', lat: 53.02018, lon: -2.16841 },
      { pairId: 'nelson-pottery-caldon-canal-hanley', lat: 53.02198, lon: -2.16842 },
    ];

    for (const { pairId, lat, lon } of verifiedPhotoCoords) {
      const pair = pairById.get(pairId);
      expect(pair, `Missing pair ${pairId}`).toBeDefined();
      const landmark = pair?.landmarkId ? landmarkById.get(pair.landmarkId) : undefined;
      expect(landmark, `Missing landmark ${pair?.landmarkId ?? 'undefined'}`).toBeDefined();
      if (!landmark) continue;
      const dist = haversineMetres(landmark.lat, landmark.lon, lat, lon);
      expect(
        dist,
        `${pairId} -> ${landmark.id} offset ${Math.round(dist)}m exceeds 200m`
      ).toBeLessThanOrEqual(200);
    }
  });

  it('rejects modern-vs-modern public in-story pairs while exempting #private/962 Rightmove pairs', () => {
    const PRIVATE_EXEMPT_PAIRS = new Set([
      'trent-terrace-rightmove-frontages',
      'trent-terrace-rightmove-interiors-gardens',
    ]);
    const violations: string[] = [];

    for (const [storyId, entries] of Object.entries(STORY_SAME_PLACE_COMPARISONS)) {
      if (storyId === '962-leek-road-trent-terrace') continue;
      for (const entry of entries) {
        if (PRIVATE_EXEMPT_PAIRS.has(entry.pairId)) continue;
        const pair = pairById.get(entry.pairId);
        if (!pair) {
          violations.push(`${storyId}: missing pair ${entry.pairId}`);
          continue;
        }
        const beforeYr = extractFirstYear(pair.beforeLabel);
        const afterYr = extractFirstYear(pair.afterLabel);
        if (beforeYr !== null && beforeYr >= 2000 && afterYr !== null && afterYr >= 2000) {
          violations.push(
            `${storyId}/${entry.pairId}: modern-vs-modern (${pair.beforeLabel} vs ${pair.afterLabel})`
          );
        }
      }
    }

    // Verify private Rightmove pairs remain intact in COMPARISON_PAIRS
    expect(pairById.has('trent-terrace-rightmove-frontages')).toBe(true);
    expect(pairById.has('trent-terrace-rightmove-interiors-gardens')).toBe(true);

    expect(violations).toEqual([]);
  });
});
