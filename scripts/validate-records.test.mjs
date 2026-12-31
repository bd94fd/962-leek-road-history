// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseSourceFiles, parseSourcesContent } from './lib/provenance.mjs';
import {
  extractStats19FromStream,
  mergeStats19IntoDataset,
  runCli as runStats19SyncCli,
} from './research/sync-lime-kiln-stats19.mjs';
import {
  DEFAULT_COMPARISON_PAIRS_PATH,
  DEFAULT_DATA_PATH,
  DEFAULT_IMAGE_MANIFEST_PATH,
  DEFAULT_IMAGE_VARIANTS_PATH,
  DEFAULT_LIME_KILN_PATH,
  DEFAULT_LIME_KILN_SCHEMA_PATH,
  DEFAULT_OVERVIEW_SOURCES_PATH,
  DEFAULT_SCHEMA_PATH,
  DEFAULT_SOURCES_PATH,
  DEFAULT_STORY_POLISH_PATH,
  loadDefinedSourceIds,
  parseComparisonPairsFromSource,
  parseStorySamePlacePairIdsFromSource,
  validateArchivalDataset,
  validateLimeKilnIncidentsDataset,
  validateStorySamePlaceSliders,
} from './validate-records.mjs';

describe('validate-records homonym checks', () => {
  const schema = JSON.parse(fs.readFileSync(DEFAULT_SCHEMA_PATH, 'utf8'));
  const baseDataset = JSON.parse(fs.readFileSync(DEFAULT_DATA_PATH, 'utf8'));
  const definedSourceIds = loadDefinedSourceIds();
  const parsedSources = parseSourceFiles([DEFAULT_OVERVIEW_SOURCES_PATH, DEFAULT_SOURCES_PATH]);

  it('rejects excluded homonyms injected into record.resident.{name,biography,tradeOrRole,highlight}', () => {
    for (const [field, value] of [
      ['name', 'John Smith of Norton Green'],
      ['biography', 'Moved from ST6 8PE to Bucknall.'],
      ['tradeOrRole', 'Lincolnshire farm labourer'],
      ['highlight', 'Recorded at Norton Green terrace'],
    ]) {
      const clone = structuredClone(baseDataset);
      const residentRecord = clone.transcriptions.find((r) => r.resident);
      expect(residentRecord).toBeDefined();
      residentRecord.resident[field] = value;

      const errors = validateArchivalDataset(clone, schema, definedSourceIds);
      expect(
        errors.some((e) => e.includes(`.resident.${field}`) && e.includes('homonym')),
        `expected homonym error for resident.${field}`
      ).toBe(true);
    }
  });

  it('rejects excluded homonyms injected into dataset.archives[*] text fields and archiveReferences', () => {
    const clone = structuredClone(baseDataset);
    clone.archives[0].detail = 'Survey covers Bucknall, Lincolnshire parishes.';
    clone.archives[0].archiveReferences = ['Norton Green ST6 8PE schedule'];

    const errors = validateArchivalDataset(clone, schema, definedSourceIds);
    expect(errors.some((e) => e.includes('.detail') && e.includes('homonym'))).toBe(true);
    expect(errors.some((e) => e.includes('.archiveReferences') && e.includes('homonym'))).toBe(
      true
    );
  });

  it('detects intra-shard and cross-shard duplicate SourceId keys in provenance.mjs', () => {
    const intraContent = `export const SOURCES = {\n  dup_key: {\n    label: 'First',\n    url: 'https://example.org/1',\n    sourceTier: 'primary',\n  },\n  dup_key: {\n    label: 'Second',\n    url: 'https://example.org/2',\n    sourceTier: 'primary',\n  },\n};\n`;
    const intraParsed = parseSourcesContent(intraContent, 'src/data/sourcesCore.ts');
    expect(intraParsed.duplicateIds).toHaveLength(1);
    expect(intraParsed.duplicateIds[0]).toEqual({
      id: 'dup_key',
      firstSource: 'src/data/sourcesCore.ts',
      duplicateSource: 'src/data/sourcesCore.ts',
    });

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'provenance-shards-'));
    try {
      const sourcesPath = path.join(tmpDir, 'sources.ts');
      const corePath = path.join(tmpDir, 'sourcesCore.ts');
      const mediaPath = path.join(tmpDir, 'sourcesMedia.ts');
      fs.writeFileSync(sourcesPath, 'export const SOURCES = {};\n');
      fs.writeFileSync(
        corePath,
        `export const SOURCES_CORE = {\n  shared_id: {\n    label: 'Core',\n    url: 'https://example.org/core',\n    sourceTier: 'primary',\n  },\n};\n`
      );
      fs.writeFileSync(
        mediaPath,
        `export const SOURCES_MEDIA = {\n  shared_id: {\n    label: 'Media',\n    url: 'https://example.org/media',\n    sourceTier: 'secondary',\n  },\n};\n`
      );

      const merged = parseSourceFiles([{ path: sourcesPath, label: 'src/data/sources.ts' }]);
      expect(merged.duplicateIds).toHaveLength(1);
      expect(merged.duplicateIds[0]).toEqual({
        id: 'shared_id',
        firstSource: 'src/data/sourcesCore.ts',
        duplicateSource: 'src/data/sourcesMedia.ts',
      });
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('dynamically rejects secondary-only web hosts on verified records while exempting curated scholarly portals backed by primary/official sourceIds', () => {
    // Live dataset with full sourceMetaById should pass cleanly (including the 6 curated scholarly portal records)
    const baselineErrors = validateArchivalDataset(
      baseDataset,
      schema,
      definedSourceIds,
      parsedSources.entries
    );
    expect(baselineErrors).toEqual([]);

    // Inject a non-exempt secondary-only host (beyond the old 3 hardcoded hosts) on a verified record
    const excludedHosts = new Set([
      'oldvelodromes.co.uk',
      'tandfonline.com',
      'thepotteries.org',
      'british-history.ac.uk',
      'opendomesday.org',
      'nmrs.org.uk',
      'en.wikisource.org',
    ]);
    const hostTiers = new Map();
    for (const m of parsedSources.entries.values()) {
      if (!m.url || !m.sourceTier) continue;
      try {
        const host = new URL(m.url).hostname.replace(/^www\./, '').toLowerCase();
        if (!hostTiers.has(host)) hostTiers.set(host, new Set());
        hostTiers.get(host).add(m.sourceTier);
      } catch {
        // ignore
      }
    }
    const secondaryOnlyMeta = [...parsedSources.entries.values()].find((m) => {
      if (m.sourceTier !== 'secondary' || !m.url) return false;
      try {
        const host = new URL(m.url).hostname.replace(/^www\./, '').toLowerCase();
        const tiers = hostTiers.get(host);
        return !excludedHosts.has(host) && tiers?.size === 1 && tiers.has('secondary');
      } catch {
        return false;
      }
    });
    expect(secondaryOnlyMeta).toBeDefined();

    const cloneBad = structuredClone(baseDataset);
    const verifiedRec = cloneBad.transcriptions.find(
      (r) => r.transcriptionStatus === 'verified' && r.recordType === 'archive_slot'
    );
    expect(verifiedRec).toBeDefined();
    verifiedRec.sourceUrl = secondaryOnlyMeta.url;

    const badErrors = validateArchivalDataset(
      cloneBad,
      schema,
      definedSourceIds,
      parsedSources.entries
    );
    expect(
      badErrors.some((e) => e.includes('verified record cannot use a secondary-tier web sourceUrl'))
    ).toBe(true);

    // A curated scholarly portal WITHOUT any primary/official sourceId must still be rejected
    const cloneUnbackedPortal = structuredClone(baseDataset);
    const bhoRec = cloneUnbackedPortal.transcriptions.find(
      (r) =>
        (r.transcriptionStatus === 'verified' || r.evidenceConfidence === 'verified') &&
        typeof r.sourceUrl === 'string' &&
        r.sourceUrl.includes('british-history.ac.uk')
    );
    expect(bhoRec).toBeDefined();
    const secondaryOnlyIds = (bhoRec.sourceIds || []).filter(
      (id) => parsedSources.entries.get(id)?.sourceTier === 'secondary'
    );
    expect(secondaryOnlyIds.length).toBeGreaterThan(0);
    bhoRec.sourceIds = secondaryOnlyIds;

    const unbackedErrors = validateArchivalDataset(
      cloneUnbackedPortal,
      schema,
      definedSourceIds,
      parsedSources.entries
    );
    expect(
      unbackedErrors.some((e) =>
        e.includes('verified record cannot use a secondary-tier web sourceUrl')
      )
    ).toBe(true);
  });

  it('rejects archive sourceUrl that does not match any URL in dataset.archives[*].sourceIds', () => {
    const clone = structuredClone(baseDataset);
    const archiveWithUrl = clone.archives.find(
      (a) => typeof a.sourceUrl === 'string' && Array.isArray(a.sourceIds) && a.sourceIds.length > 0
    );
    expect(archiveWithUrl).toBeDefined();
    archiveWithUrl.sourceUrl = 'https://example.org/unrelated-archive-url';

    const errs = validateArchivalDataset(clone, schema, definedSourceIds, parsedSources.entries);
    expect(errs.some((e) => e.includes('archives[') && e.includes('sourceUrl'))).toBe(true);
  });

  it('rejects verified resident_attestation records whose text triggers homonym/bankruptcy exclusion policy', () => {
    const clone = structuredClone(baseDataset);
    const residentRec = clone.transcriptions.find(
      (r) => r.recordType === 'resident_attestation' && r.transcriptionStatus === 'verified'
    );
    expect(residentRec).toBeDefined();
    residentRec.transcriptionText =
      'Individual Insolvency Register bankruptcy order at Norton Green ST6 8PE';

    const errs = validateArchivalDataset(clone, schema, definedSourceIds, parsedSources.entries);
    expect(errs.some((e) => e.includes('exclusion policy'))).toBe(true);
  });
});

describe('validateStorySamePlaceSliders CI guard', () => {
  it('passes cleanly on all active STORY_SAME_PLACE_COMPARISONS in the live repository', () => {
    const imageManifest = JSON.parse(fs.readFileSync(DEFAULT_IMAGE_MANIFEST_PATH, 'utf8'));
    const imageVariants = JSON.parse(fs.readFileSync(DEFAULT_IMAGE_VARIANTS_PATH, 'utf8'));
    const pairsById = parseComparisonPairsFromSource(
      fs.readFileSync(DEFAULT_COMPARISON_PAIRS_PATH, 'utf8')
    );
    const activeSlots = parseStorySamePlacePairIdsFromSource(
      fs.readFileSync(DEFAULT_STORY_POLISH_PATH, 'utf8')
    );

    expect(activeSlots.length).toBeGreaterThanOrEqual(49);
    const uniqueStories = new Set(activeSlots.map((s) => s.storyId));
    expect(uniqueStories.size).toBeGreaterThanOrEqual(30);

    const errors = validateStorySamePlaceSliders(
      activeSlots,
      pairsById,
      imageVariants,
      imageManifest
    );
    expect(errors).toEqual([]);
  });

  it('rejects AR > 1.45x, orientation mismatch, aerial-vs-ground category mismatch, and non-historic-to-modern dates while ignoring orphaned pairs', () => {
    const pairsById = new Map([
      ['bad-ar', { id: 'bad-ar', beforeFile: 'b1.jpg', afterFile: 'a1.jpg' }],
      ['bad-orient', { id: 'bad-orient', beforeFile: 'b2.jpg', afterFile: 'a2.jpg' }],
      ['bad-cat', { id: 'bad-cat', beforeFile: 'b3.jpg', afterFile: 'a3.jpg' }],
      ['bad-era', { id: 'bad-era', beforeFile: 'b4.jpg', afterFile: 'a4.jpg' }],
      ['bad-undated', { id: 'bad-undated', beforeFile: 'b5.jpg', afterFile: 'a5.jpg' }],
      ['orphan-pair', { id: 'orphan-pair', beforeFile: 'b2.jpg', afterFile: 'a2.jpg' }],
    ]);
    const variants = {
      'b1.jpg': { w: 720, h: 480 },
      'a1.jpg': { w: 1280, h: 1280 },
      'b2.jpg': { w: 720, h: 480 },
      'a2.jpg': { w: 480, h: 720 },
      'b3.jpg': { w: 720, h: 480 },
      'a3.jpg': { w: 1920, h: 1080 },
      'b4.jpg': { w: 720, h: 480 },
      'a4.jpg': { w: 720, h: 480 },
      'b5.jpg': { w: 720, h: 480 },
      'a5.jpg': { w: 720, h: 480 },
    };
    const manifest = [
      { file: 'b1.jpg', date: '1963', category: 'Historic Photographs' },
      { file: 'a1.jpg', date: '2014', category: 'Historic Photographs' },
      { file: 'b2.jpg', date: '1963', category: 'Historic Photographs' },
      { file: 'a2.jpg', date: '2022', category: 'Historic Photographs' },
      { file: 'b3.jpg', date: '1978', category: 'Historic Photographs' },
      { file: 'a3.jpg', date: '2024', category: 'Maps & Aerials' },
      { file: 'b4.jpg', date: '1937', category: 'Maps & Aerials' },
      { file: 'a4.jpg', date: '1951', category: 'Maps & Aerials' },
      { file: 'b5.jpg', date: 'Undated (post-1883)', category: 'Historic Photographs' },
      { file: 'a5.jpg', date: '2011', category: 'Historic Photographs' },
    ];

    const activeSlots = [
      { storyId: 's1', pairId: 'bad-ar' },
      { storyId: 's1', pairId: 'bad-orient' },
      { storyId: 's1', pairId: 'bad-cat' },
      { storyId: 's1', pairId: 'bad-era' },
      { storyId: 's1', pairId: 'bad-undated' },
    ];

    const errors = validateStorySamePlaceSliders(activeSlots, pairsById, variants, manifest);
    expect(errors.some((e) => e.includes('bad-ar') && e.includes('aspect-ratio delta'))).toBe(true);
    expect(errors.some((e) => e.includes('bad-orient') && e.includes('orientation mismatch'))).toBe(
      true
    );
    expect(errors.some((e) => e.includes('bad-cat') && e.includes('incompatible categories'))).toBe(
      true
    );
    expect(errors.some((e) => e.includes('bad-era') && e.includes('must be modern'))).toBe(true);
    expect(
      errors.some((e) => e.includes('bad-undated') && e.includes('unparseable or undated'))
    ).toBe(true);
    expect(errors.some((e) => e.includes('orphan-pair'))).toBe(false);
  });

  it('rejects wider_potteries_unpinned photos wired into beforeFile or afterFile of an active story slider', () => {
    const pairsById = new Map([
      ['unpinned-before', { id: 'unpinned-before', beforeFile: 'u1.jpg', afterFile: 'ok1.jpg' }],
      ['unpinned-after', { id: 'unpinned-after', beforeFile: 'ok2.jpg', afterFile: 'u2.jpg' }],
    ]);
    const variants = {
      'u1.jpg': { w: 720, h: 480 },
      'ok1.jpg': { w: 720, h: 480 },
      'ok2.jpg': { w: 720, h: 480 },
      'u2.jpg': { w: 720, h: 480 },
    };
    const manifest = [
      {
        file: 'u1.jpg',
        date: '1900',
        category: 'Historic Photographs',
        linkageScope: 'wider_potteries_unpinned',
      },
      { file: 'ok1.jpg', date: '2018', category: 'Historic Photographs' },
      { file: 'ok2.jpg', date: '1906', category: 'Historic Photographs' },
      {
        file: 'u2.jpg',
        date: '2019',
        category: 'Historic Photographs',
        linkageScope: 'wider_potteries_unpinned',
      },
    ];
    const activeSlots = [
      { storyId: 's1', pairId: 'unpinned-before' },
      { storyId: 's2', pairId: 'unpinned-after' },
    ];

    const errors = validateStorySamePlaceSliders(activeSlots, pairsById, variants, manifest);
    expect(
      errors.some(
        (e) =>
          e.includes('unpinned-before') &&
          e.includes('beforeFile') &&
          e.includes('wider_potteries_unpinned')
      )
    ).toBe(true);
    expect(
      errors.some(
        (e) =>
          e.includes('unpinned-after') &&
          e.includes('afterFile') &&
          e.includes('wider_potteries_unpinned')
      )
    ).toBe(true);
  });
});

describe('validateLimeKilnIncidentsDataset & STATS19 sync determinism', () => {
  const schema = JSON.parse(fs.readFileSync(DEFAULT_LIME_KILN_SCHEMA_PATH, 'utf8'));
  const liveDataset = JSON.parse(fs.readFileSync(DEFAULT_LIME_KILN_PATH, 'utf8'));
  const definedSourceIds = loadDefinedSourceIds();

  it('passes offline validation on the live src/data/limeKilnIncidents.json register', () => {
    const errors = validateLimeKilnIncidentsDataset(liveDataset, schema, definedSourceIds);
    expect(errors).toEqual([]);
    expect(liveDataset.summary.stats19Baseline.collisions).toBe(268);
    expect(liveDataset.summary.stats19Baseline.casualties).toBe(429);
    expect(liveDataset.summary.stats19Baseline.vehicles).toBe(562);
    expect(liveDataset.summary.stats19Baseline.fatal).toBe(0);
    expect(liveDataset.summary.stats19Baseline.serious).toBe(30);
    expect(liveDataset.summary.stats19Baseline.slight).toBe(238);
    expect(liveDataset.summary.stats19Baseline.inDarkness).toBe(99);
    expect(liveDataset.summary.stats19Baseline.wetDampIcy).toBe(116);
  });

  it('rejects duplicate stats19CollisionIndex and duplicate incident ids', () => {
    const clone = structuredClone(liveDataset);
    const dup = structuredClone(clone.incidents[0]);
    clone.incidents.push(dup);
    const errors = validateLimeKilnIncidentsDataset(clone, schema, definedSourceIds);
    expect(errors.some((e) => e.includes('duplicate incident id'))).toBe(true);
    expect(errors.some((e) => e.includes('duplicate STATS19 collision_index'))).toBe(true);
  });

  it('rejects drifted summary totals', () => {
    const clone = structuredClone(liveDataset);
    clone.summary.documentedIncidents += 1;
    const errors = validateLimeKilnIncidentsDataset(clone, schema, definedSourceIds);
    expect(errors.some((e) => e.includes('summary counts drifted'))).toBe(true);
  });

  it('rejects unknown sourceIds, #private/962 leaks, homonyms, and personal bankruptcy PII', () => {
    const clone = structuredClone(liveDataset);
    clone.incidents[0].evidence.push({
      type: 'press',
      title: 'Trent Terrace at 962 Leek Road (Bucknall, Lincolnshire)',
      sourceId: 'nonexistent_source_id_xyz',
      reliabilityTier: 'corroborated_press',
      notes: 'Bankruptcy Order (2021) in personal insolvency for living resident.',
    });
    const errors = validateLimeKilnIncidentsDataset(clone, schema, definedSourceIds);
    expect(errors.some((e) => e.includes('unknown sourceId'))).toBe(true);
    expect(errors.some((e) => e.includes('#private/962 or Trent Terrace'))).toBe(true);
    expect(errors.some((e) => e.includes('excluded homonym'))).toBe(true);
    expect(errors.some((e) => e.includes('personal bankruptcy PII'))).toBe(true);
  });

  it('merges local STATS19 CSV idempotently across two consecutive runs while preserving manual evidence', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lkj-stats19-'));
    const csvPath = path.join(tmpDir, 'sample-stats19.csv');
    const outPath = path.join(tmpDir, 'limeKilnIncidents.json');

    const csvContent = [
      'collision_index,collision_year,collision_ref_no,location_easting_osgr,location_northing_osgr,longitude,latitude,police_force,collision_severity,number_of_vehicles,number_of_casualties,date,day_of_week,time,local_authority_district,local_authority_ons_district,local_authority_highway,local_authority_highway_current,first_road_class,first_road_number,road_type,speed_limit,junction_detail_historic,junction_detail,junction_control,second_road_class,second_road_number,pedestrian_crossing_human_control_historic,pedestrian_crossing_physical_facilities_historic,pedestrian_crossing,light_conditions,weather_conditions,road_surface_conditions',
      '2025211643491,2025,211643491,389626,347373,-2.15612,53.02353,21,3,2,1,18/09/2025,5,18:29,-1,E06000021,E06000021,E06000021,3,52,6,30,-1,3,2,3,5009,-1,-1,5,1,1,1',
      '1999219126026,1999,219126026,389580,347300,-2.1568,53.02287,21,1,1,1,29/11/1999,2,17:10,257,-1,-1,-1,3,5009,6,30,0,0,-1,6,0,0,0,0,4,1,2',
    ].join('\n');
    fs.writeFileSync(csvPath, csvContent, 'utf8');
    fs.writeFileSync(outPath, fs.readFileSync(DEFAULT_LIME_KILN_PATH, 'utf8'), 'utf8');

    await runStats19SyncCli(['--csv', csvPath, '--out', outPath]);
    const afterFirst = fs.readFileSync(outPath, 'utf8');
    await runStats19SyncCli(['--csv', csvPath, '--out', outPath]);
    const afterSecond = fs.readFileSync(outPath, 'utf8');

    expect(afterSecond).toBe(afterFirst);
    const parsed = JSON.parse(afterSecond);
    const matched = parsed.incidents.find((i) => i.stats19CollisionIndex === '2025211643491');
    expect(matched?.evidence.some((e) => e.type === 'crashview')).toBe(true);
    expect(matched?.evidence.some((e) => e.type === 'press')).toBe(true);

    // Also verify extractStats19FromStream + mergeStats19IntoDataset directly
    const { junctionRows, approachRows } = await extractStats19FromStream(
      fs.createReadStream(csvPath, 'utf8'),
      {
        url: 'https://data.dft.gov.uk/road-accidents-safety-data/dft-road-casualty-statistics-collision-1979-latest-published-year.csv',
        sourceId: 'dft_stats19_collisions_1979_2025',
        status: 'final',
        title: 'DfT STATS19 Test',
      }
    );
    expect(junctionRows).toHaveLength(1);
    expect(approachRows).toHaveLength(1);
    const merged = mergeStats19IntoDataset(parsed, junctionRows, approachRows);
    expect(merged.summary.stats19Baseline.collisions).toBe(268);

    fs.rmSync(tmpDir, { recursive: true, force: true });
  });
});
