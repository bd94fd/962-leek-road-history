// @vitest-environment node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import audioManifestJson from './audioManifest.json';
import audioNarrationScriptsJson from './audioNarrationScripts.json';
import { COMPARISON_PAIRS } from './comparisonPairs';
import { ARCHIVAL_DATASET, deriveModernResidents, deriveResidents } from './deriveHistory';
import { TIMELINE_EVIDENCE } from './evidenceLinkFiles';
import { HF_EXPORT_ALLOWED_FILES, HF_EXPORT_SPLIT_FILES } from './hfDatasetMappers';
import { EXCLUDED_HOMONYM_REGEX } from './homonymExclusions';
import imageManifestJson from './imageManifest.json';
import { LOCAL_GLOSSARY_TERMS } from './localGlossary';
import { LOCAL_STORIES, WALKING_ADVENTURES } from './localStories';
import {
  ARCGIS_GEOJSON_OVERLAYS,
  BGS_BOREHOLES,
  CORRIDOR_HIGHLIGHTS,
  GEOLOGY_WMS_OVERLAYS,
  GUIDED_TOURS,
  HISTORIC_AERIAL_VIEWS,
  HISTORIC_OVERLAYS,
  LOCAL_MAP_PLATES,
  MAP_LANDMARKS,
  STATUTORY_HERITAGE_RECORDS,
} from './mapData';
import { AUDIT_CORRECTIONS, KEY_FACTS, OVERVIEW_CONTEXT_ITEMS, VIDEOS } from './overviewData';
import { SOLD_PRICES_962, TERRACE_EPC_ONLY, TERRACE_SALES } from './pricesData';
import { SOURCES } from './sources';
import { STORY_THEMES } from './storyThemes';
import { TERRACE_BAYS } from './terraceLedger';
import { TIMELINE } from './timelineData';
import { TIMELINE_SPATIAL_LAYERS } from './timelineSpatialLayers';
import { WALKTHROUGHS } from './walkthroughs';

describe('Hugging Face open dataset export (offline)', () => {
  it('exports all 31 JSONL splits and Dataset Card YAML frontmatter without private image or audio binaries', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leek962-hf-export-'));
    try {
      const scriptPath = path.resolve(process.cwd(), 'scripts', 'export-hf-dataset.mjs');
      const stdout = execFileSync(process.execPath, [scriptPath, '--out', tmpDir], {
        encoding: 'utf8',
      });
      expect(stdout).toContain('Hugging Face dataset export complete');

      const expectedFiles = [...HF_EXPORT_ALLOWED_FILES];
      const producedFiles = fs.readdirSync(tmpDir);
      expect(producedFiles.sort()).toEqual([...expectedFiles].sort());

      // Strict allowlist + zero binary files (including .avif, .svg, and audio)
      const allowlist = new Set<string>(HF_EXPORT_ALLOWED_FILES);
      for (const file of producedFiles) {
        expect(allowlist.has(file), `Unexpected file in HF export: ${file}`).toBe(true);
        expect(file).not.toMatch(/\.(png|jpg|jpeg|webp|avif|gif|svg|mp3|wav|ogg|pdf)$/i);
      }

      // Validate SHA256SUMS.txt covers all 24 JSONL splits + README.md with exact SHA-256 digests
      const checksumRaw = fs.readFileSync(path.join(tmpDir, 'SHA256SUMS.txt'), 'utf8').trim();
      const checksumLines = checksumRaw.split('\n');
      const expectedHashedFiles = expectedFiles.filter((f) => f !== 'SHA256SUMS.txt').sort();
      expect(checksumLines).toHaveLength(expectedHashedFiles.length);
      const parsedChecksums = checksumLines.map((line) => {
        const match = line.match(/^([0-9a-f]{64}) {2}(.+)$/);
        expect(match, `Invalid SHA256SUMS.txt line: "${line}"`).not.toBeNull();
        return { hash: match?.[1] ?? '', file: match?.[2] ?? '' };
      });
      expect(parsedChecksums.map((entry) => entry.file)).toEqual(expectedHashedFiles);
      for (const { hash, file } of parsedChecksums) {
        const actualHash = crypto
          .createHash('sha256')
          .update(fs.readFileSync(path.join(tmpDir, file)))
          .digest('hex');
        expect(hash, `SHA-256 mismatch for ${file}`).toBe(actualHash);
      }

      // Validate every JSONL file parses cleanly line-by-line and collect parsed rows
      const rowsByFile: Record<string, Record<string, unknown>[]> = {};
      for (const jsonlFile of HF_EXPORT_SPLIT_FILES) {
        const raw = fs.readFileSync(path.join(tmpDir, jsonlFile), 'utf8').trim();
        const lines = raw.split('\n');
        expect(lines.length).toBeGreaterThan(0);
        rowsByFile[jsonlFile] = lines.map((line) => {
          const parsed = JSON.parse(line) as Record<string, unknown>;
          expect(typeof parsed).toBe('object');
          expect(parsed).not.toBeNull();
          return parsed;
        });
      }

      const verifiedResidents = deriveResidents(ARCHIVAL_DATASET);
      const verifiedModernResidents = deriveModernResidents(ARCHIVAL_DATASET);
      const expectedVerifiedSlots = ARCHIVAL_DATASET.transcriptions.filter(
        (rec) =>
          rec.recordType === 'archive_slot' &&
          rec.transcriptionStatus === 'verified' &&
          rec.evidenceConfidence === 'verified'
      );

      const expectedGuidedTourStops = GUIDED_TOURS.reduce(
        (sum, tour) => sum + tour.stops.length,
        0
      );

      expect(rowsByFile['terrace_ledger.jsonl']).toHaveLength(TERRACE_BAYS.length);
      expect(rowsByFile['timeline.jsonl']).toHaveLength(TIMELINE.length);
      expect(rowsByFile['residents.jsonl']).toHaveLength(
        verifiedResidents.length + verifiedModernResidents.length
      );
      expect(rowsByFile['sources.jsonl']).toHaveLength(Object.keys(SOURCES).length);
      expect(rowsByFile['landmarks.jsonl']).toHaveLength(MAP_LANDMARKS.length);
      expect(rowsByFile['prices.jsonl']).toHaveLength(
        SOLD_PRICES_962.length + TERRACE_SALES.length + TERRACE_EPC_ONLY.length
      );
      expect(rowsByFile['guided_tour.jsonl']).toHaveLength(expectedGuidedTourStops);
      expect(rowsByFile['image_manifest.jsonl']).toHaveLength(imageManifestJson.length);
      expect(rowsByFile['local_stories.jsonl']).toHaveLength(LOCAL_STORIES.length);
      expect(rowsByFile['walking_adventures.jsonl']).toHaveLength(WALKING_ADVENTURES.length);
      expect(rowsByFile['archival_catalogue.jsonl']).toHaveLength(expectedVerifiedSlots.length);
      expect(rowsByFile['excluded_homonyms.jsonl']).toHaveLength(
        ARCHIVAL_DATASET.excludedHomonyms?.length ?? 0
      );
      expect(rowsByFile['archives.jsonl']).toHaveLength(ARCHIVAL_DATASET.archives.length);
      expect(rowsByFile['follow_up_tasks.jsonl']).toHaveLength(
        ARCHIVAL_DATASET.followUpTasks?.length ?? 0
      );
      expect(rowsByFile['bgs_boreholes.jsonl']).toHaveLength(BGS_BOREHOLES.length);
      expect(rowsByFile['statutory_heritage.jsonl']).toHaveLength(
        STATUTORY_HERITAGE_RECORDS.length
      );
      const expectedWalkthroughStops = WALKTHROUGHS.reduce((sum, wt) => sum + wt.stops.length, 0);
      const historicOverlayIds = new Set<string>(HISTORIC_OVERLAYS.map((o) => o.id));
      const baseOnlyPlatesCount = Object.values(LOCAL_MAP_PLATES).filter(
        (p) => !historicOverlayIds.has(p.layerId)
      ).length;
      const expectedMapLayers =
        HISTORIC_OVERLAYS.length + GEOLOGY_WMS_OVERLAYS.length + baseOnlyPlatesCount;

      expect(rowsByFile['comparison_pairs.jsonl']).toHaveLength(COMPARISON_PAIRS.length);
      expect(rowsByFile['timeline_spatial_layers.jsonl']).toHaveLength(
        Object.keys(TIMELINE_SPATIAL_LAYERS).length
      );
      expect(rowsByFile['historic_aerial_views.jsonl']).toHaveLength(HISTORIC_AERIAL_VIEWS.length);
      expect(rowsByFile['videos.jsonl']).toHaveLength(VIDEOS.length);
      expect(rowsByFile['walkthroughs.jsonl']).toHaveLength(expectedWalkthroughStops);
      expect(rowsByFile['map_layers.jsonl']).toHaveLength(expectedMapLayers);
      expect(rowsByFile['key_facts.jsonl']).toHaveLength(KEY_FACTS.length);
      expect(rowsByFile['audit_corrections.jsonl']).toHaveLength(AUDIT_CORRECTIONS.length);
      const expectedAudioRows = Object.values(audioManifestJson.tracks).reduce(
        (sum, voices) => sum + Object.keys(voices).length,
        0
      );
      expect(rowsByFile['audio_manifest.jsonl']).toHaveLength(expectedAudioRows);
      expect(rowsByFile['arcgis_geojson_overlays.jsonl']).toHaveLength(
        ARCGIS_GEOJSON_OVERLAYS.length
      );
      expect(rowsByFile['corridor_highlights.jsonl']).toHaveLength(CORRIDOR_HIGHLIGHTS.length);
      expect(rowsByFile['local_glossary_terms.jsonl']).toHaveLength(LOCAL_GLOSSARY_TERMS.length);
      expect(rowsByFile['overview_context_items.jsonl']).toHaveLength(
        OVERVIEW_CONTEXT_ITEMS.length
      );
      expect(rowsByFile['audio_narration_scripts.jsonl']).toHaveLength(
        Object.keys(audioNarrationScriptsJson.tracks).length
      );
      expect(rowsByFile['story_themes.jsonl']).toHaveLength(STORY_THEMES.length);

      // Enriched split fields: local_stories, comparison_pairs, sources, timeline_spatial_layers, landmarks
      for (const row of rowsByFile['local_stories.jsonl']) {
        expect(row).toHaveProperty('route_tier');
        expect(row.route_tier === null || typeof row.route_tier === 'string').toBe(true);
        expect(Array.isArray(row.theme_ids)).toBe(true);
        expect(Array.isArray(row.timeline_eras)).toBe(true);
      }
      for (const row of rowsByFile['comparison_pairs.jsonl']) {
        expect(row).toHaveProperty('timeline_event_id');
        expect(row.timeline_event_id === null || typeof row.timeline_event_id === 'string').toBe(
          true
        );
        expect(row).toHaveProperty('story_id');
        expect(row.story_id === null || typeof row.story_id === 'string').toBe(true);
      }
      for (const row of rowsByFile['sources.jsonl']) {
        expect(typeof row.archive_status).toBe('string');
        expect(row).toHaveProperty('archive_exempt_reason');
        expect(
          row.archive_exempt_reason === null || typeof row.archive_exempt_reason === 'string'
        ).toBe(true);
      }
      for (const row of rowsByFile['timeline_spatial_layers.jsonl']) {
        expect(row).toHaveProperty('plate_coverage_by_file');
      }
      const landmarkWithLinkedMeta = rowsByFile['landmarks.jsonl'].find(
        (r) => r.linked_image_metadata !== null
      );
      expect(landmarkWithLinkedMeta).toBeDefined();
      const linkedMeta = landmarkWithLinkedMeta?.linked_image_metadata as Record<string, unknown>;
      expect(typeof linkedMeta.alt).toBe('string');
      expect(linkedMeta).toHaveProperty('source_id');
      expect(linkedMeta).toHaveProperty('license_url');
      expect(linkedMeta).toHaveProperty('linkage_scope');

      // New splits: audio_narration_scripts.jsonl & story_themes.jsonl
      for (const row of rowsByFile['audio_narration_scripts.jsonl']) {
        expect(typeof row.track_key).toBe('string');
        expect(typeof row.slug).toBe('string');
        expect(Array.isArray(row.segments)).toBe(true);
        expect(row.segment_count).toBe((row.segments as unknown[]).length);
        expect(typeof row.full_text).toBe('string');
        expect((row.full_text as string).length).toBeGreaterThan(0);
      }
      for (const row of rowsByFile['story_themes.jsonl']) {
        expect(typeof row.id).toBe('string');
        expect(typeof row.label).toBe('string');
        expect(typeof row.is_all_filter).toBe('boolean');
      }
      expect(rowsByFile['story_themes.jsonl'].some((r) => r.id === 'all' && r.is_all_filter)).toBe(
        true
      );

      // Wave 91 schema fields: linkage_scope, is_target, gallery_query, sheet_mode, strict snake_case spatial layers
      for (const row of rowsByFile['image_manifest.jsonl']) {
        expect(row).toHaveProperty('linkage_scope');
        expect(row.linkage_scope === null || typeof row.linkage_scope === 'string').toBe(true);
      }
      for (const row of rowsByFile['prices.jsonl']) {
        expect(typeof row.is_target).toBe('boolean');
      }
      for (const row of rowsByFile['local_stories.jsonl']) {
        expect(row).toHaveProperty('gallery_query');
        expect(row.gallery_query === null || typeof row.gallery_query === 'string').toBe(true);
      }
      for (const row of rowsByFile['map_layers.jsonl']) {
        expect(row).toHaveProperty('sheet_mode');
      }
      for (const row of rowsByFile['timeline_spatial_layers.jsonl']) {
        const serialized = JSON.stringify(row);
        expect(serialized).not.toContain('"showAerialViews"');
        expect(serialized).not.toContain('"landmarkId"');
        expect(serialized).not.toContain('"xPercent"');
        expect(serialized).not.toContain('"yPercent"');
        expect(serialized).not.toContain('"labelPlacement"');
      }

      // Base-only map layers inherit tile_url, max_zoom, and attribution from BASE_LAYERS
      const osmLayer = rowsByFile['map_layers.jsonl'].find((r) => r.id === 'osm');
      const esriLayer = rowsByFile['map_layers.jsonl'].find((r) => r.id === 'esri-aerial');
      expect(typeof osmLayer?.tile_url).toBe('string');
      expect(typeof osmLayer?.max_zoom).toBe('number');
      expect(typeof osmLayer?.attribution).toBe('string');
      expect(typeof esriLayer?.tile_url).toBe('string');
      expect(typeof esriLayer?.max_zoom).toBe('number');
      expect(typeof esriLayer?.attribution).toBe('string');

      // Terrace ledger split includes joined evidence_image_files array
      for (const row of rowsByFile['terrace_ledger.jsonl']) {
        expect(Array.isArray(row.evidence_image_files)).toBe(true);
      }
      expect(
        rowsByFile['terrace_ledger.jsonl'].some(
          (r) => Array.isArray(r.evidence_image_files) && r.evidence_image_files.length > 0
        )
      ).toBe(true);

      // Restored WGS84 coordinates on boreholes, statutory heritage, guided tour, and historic aerials
      for (const row of rowsByFile['bgs_boreholes.jsonl']) {
        expect(typeof row.lat).toBe('number');
        expect(typeof row.lon).toBe('number');
      }
      for (const row of rowsByFile['statutory_heritage.jsonl']) {
        expect(typeof row.lat).toBe('number');
        expect(typeof row.lon).toBe('number');
      }
      for (const row of rowsByFile['historic_aerial_views.jsonl']) {
        expect(typeof row.lat).toBe('number');
        expect(typeof row.lon).toBe('number');
        expect(typeof row.image_file).toBe('string');
      }

      // Timeline split includes landmark_id and joined evidence_image_files
      const firstTimeline = rowsByFile['timeline.jsonl'][0];
      expect(firstTimeline).toHaveProperty('landmark_id');
      expect(Array.isArray(firstTimeline.evidence_image_files)).toBe(true);
      const expectedFirstEvidence = TIMELINE_EVIDENCE[String(firstTimeline.id)] ?? [];
      expect(firstTimeline.evidence_image_files).toEqual([...expectedFirstEvidence]);

      // Landmarks split includes secondary_image_files array
      const landmarksWithSecondary = rowsByFile['landmarks.jsonl'].filter(
        (r) => Array.isArray(r.secondary_image_files) && r.secondary_image_files.length > 0
      );
      expect(landmarksWithSecondary.length).toBeGreaterThan(0);

      // Comparison pairs emit null-safe landmark_id and short_label (never undefined)
      for (const row of rowsByFile['comparison_pairs.jsonl']) {
        expect(row).toHaveProperty('landmark_id');
        expect(row.landmark_id === null || typeof row.landmark_id === 'string').toBe(true);
        expect(row).toHaveProperty('short_label');
        expect(row.short_label === null || typeof row.short_label === 'string').toBe(true);
      }

      // Timeline spatial layers emit map_handoff, map_handoff_by_file, pins_by_map_file
      for (const row of rowsByFile['timeline_spatial_layers.jsonl']) {
        expect(row).toHaveProperty('map_handoff');
        expect(row).toHaveProperty('map_handoff_by_file');
        expect(row).toHaveProperty('pins_by_map_file');
      }

      // Guided tour and walking adventures emit short_title
      for (const row of rowsByFile['guided_tour.jsonl']) {
        expect(typeof row.short_title).toBe('string');
      }
      for (const row of rowsByFile['walking_adventures.jsonl']) {
        expect(typeof row.short_title).toBe('string');
      }

      // Geology WMS map layers emit wms_version (null-safe)
      const wmsRows = rowsByFile['map_layers.jsonl'].filter((r) => r.layer_kind === 'geology_wms');
      expect(wmsRows.length).toBeGreaterThan(0);
      for (const row of wmsRows) {
        expect(row).toHaveProperty('wms_version');
        expect(row.wms_version === null || typeof row.wms_version === 'string').toBe(true);
      }
      expect(wmsRows.some((r) => typeof r.wms_version === 'string')).toBe(true);

      // Quarantine check: zero secondaryLeads.json lead IDs may appear in any exported JSONL split
      const secondaryLeadsRaw = JSON.parse(
        fs.readFileSync(path.resolve(process.cwd(), 'src', 'data', 'secondaryLeads.json'), 'utf8')
      ) as { leads: Array<{ id: string }> };
      const allExportedText = HF_EXPORT_SPLIT_FILES.map((f) =>
        fs.readFileSync(path.join(tmpDir, f), 'utf8')
      ).join('\n');
      for (const lead of secondaryLeadsRaw.leads) {
        expect(allExportedText).not.toContain(`"${lead.id}"`);
      }

      // Guided tour split spans both chronological-era and industrial-mining-railway tours with metadata & WGS84 coordinates
      const tourIds = new Set(rowsByFile['guided_tour.jsonl'].map((r) => r.tour_id));
      expect(tourIds).toEqual(new Set(['chronological-era', 'industrial-mining-railway']));
      for (const row of rowsByFile['guided_tour.jsonl']) {
        expect(typeof row.tour_id).toBe('string');
        expect(String(row.tour_id).length).toBeGreaterThan(0);
        expect(typeof row.tour_title).toBe('string');
        expect(String(row.tour_title).length).toBeGreaterThan(0);
        expect(typeof row.tour_short_title).toBe('string');
        expect(typeof row.tour_subtitle).toBe('string');
        expect(typeof row.route_color).toBe('string');
        expect(typeof row.route_dashed).toBe('boolean');
        expect(typeof row.lat).toBe('number');
        expect(typeof row.lon).toBe('number');
      }

      // Walkthroughs split includes both walking-trail and guided-tour kinds with coordinates and canonical stamp_id
      const walkthroughKinds = new Set(rowsByFile['walkthroughs.jsonl'].map((r) => r.kind));
      expect(walkthroughKinds).toEqual(new Set(['walking-trail', 'guided-tour']));
      for (const row of rowsByFile['walkthroughs.jsonl']) {
        expect(typeof row.stamp_id).toBe('string');
        expect(typeof row.lat).toBe('number');
        expect(typeof row.lon).toBe('number');
      }

      // Residents split must have non-null dates, earliest_attested, latest_attested, and restored provenance fields
      for (const row of rowsByFile['residents.jsonl']) {
        expect(typeof row.repository_code).toBe('string');
        expect(Array.isArray(row.surname_variants)).toBe(true);
        expect(typeof row.parish).toBe('string');
        expect(row).toHaveProperty('postcode');
        expect(row).toHaveProperty('highlight');
        expect(typeof row.dates).toBe('string');
        expect(String(row.dates).length).toBeGreaterThan(0);
        expect(typeof row.earliest_attested).toBe('string');
        expect(typeof row.latest_attested).toBe('string');
        expect(row.transcription_status).toBe('verified');
        expect(row.evidence_confidence).toBe('verified');
        expect(Array.isArray(row.evidence_image_files)).toBe(true);
      }
      expect(
        rowsByFile['residents.jsonl'].some(
          (r) => Array.isArray(r.evidence_image_files) && r.evidence_image_files.length > 0
        )
      ).toBe(true);

      // Prices split includes 962_leek_road, terrace_comparable, and terrace_epc_only scopes
      const scopes = new Set(rowsByFile['prices.jsonl'].map((r) => r.scope));
      expect(scopes).toEqual(new Set(['962_leek_road', 'terrace_comparable', 'terrace_epc_only']));
      const epcOnlyRows = rowsByFile['prices.jsonl'].filter((r) => r.scope === 'terrace_epc_only');
      expect(epcOnlyRows.map((r) => r.house_no)).toEqual(['942', '1004']);
      for (const row of rowsByFile['prices.jsonl']) {
        if (row.scope === 'terrace_epc_only') {
          expect(row.price_gbp).toBeNull();
          expect(row.date).toBeNull();
          expect(row.price_display).toBeNull();
          expect(typeof row.wall_construction).toBe('string');
          expect(typeof row.epc_ref).toBe('string');
          expect(String(row.epc_ref).length).toBeGreaterThan(0);
        } else {
          expect(typeof row.price_gbp).toBe('number');
          expect(Number.isInteger(row.price_gbp)).toBe(true);
          expect(Number(row.price_gbp)).toBeGreaterThan(0);
          expect(typeof row.date).toBe('string');
          expect(typeof row.price_display).toBe('string');
          expect(row.date).not.toBe(row.price_display);
          expect(String(row.price_display)).toMatch(/^£[\d,]+$/);
        }
        if (row.scope === '962_leek_road') {
          expect(row.type).toBe('Terraced');
          expect(row.tenure).toBe('Freehold');
          expect(typeof row.notes).toBe('string');
          expect(String(row.notes).length).toBeGreaterThan(0);
        }
      }

      // Archival catalogue split includes only verified archive_slot entries
      for (const row of rowsByFile['archival_catalogue.jsonl']) {
        expect(row.record_type).toBe('archive_slot');
        expect(row.transcription_status).toBe('verified');
        expect(row.evidence_confidence).toBe('verified');
      }

      // Enforce zero excluded homonyms across all 24 exported JSONL splits
      // (skipping excluded_homonyms.jsonl which intentionally documents exclusions)
      const CALDON_UPPER_CORRIDOR_SPLITS = new Set([
        'audio_narration_scripts.jsonl',
        'image_manifest.jsonl',
        'landmarks.jsonl',
        'local_stories.jsonl',
        'sources.jsonl',
        'statutory_heritage.jsonl',
        'timeline.jsonl',
        'timeline_spatial_layers.jsonl',
        'comparison_pairs.jsonl',
      ]);
      for (const splitFile of HF_EXPORT_SPLIT_FILES) {
        if (splitFile === 'excluded_homonyms.jsonl') continue;
        for (const row of rowsByFile[splitFile]) {
          let serialized = JSON.stringify(row).replace(
            /\([^)]*\b(?:exclude|distinct from)\b[^)]*\)/gi,
            ''
          );
          if (
            CALDON_UPPER_CORRIDOR_SPLITS.has(splitFile) &&
            /caldon\s+canal|stockton-brook-top-lock-group|ia_vch_stafford_vol1_1908_p64_p338|1374601|1188517|1038128|1038127|1038091|1188955|1188897/i.test(
              serialized
            )
          ) {
            serialized = serialized.replace(/\bStockton\s+Brook\b/gi, '');
          }
          expect(serialized, `${splitFile} row matched EXCLUDED_HOMONYM_REGEX`).not.toMatch(
            EXCLUDED_HOMONYM_REGEX
          );
        }
      }

      // Image manifest split includes required non-binary creator metadata
      for (const row of rowsByFile['image_manifest.jsonl']) {
        expect(typeof row.creator).toBe('string');
        expect(String(row.creator).length).toBeGreaterThan(0);
      }

      // Validate Dataset Card YAML frontmatter, multi-license table, dynamic resident span (1911–1983), and all exported splits
      const readme = fs.readFileSync(path.join(tmpDir, 'README.md'), 'utf8');
      expect(readme.startsWith('---\n')).toBe(true);
      expect(readme).toContain('configs:');
      expect(readme).toContain('data_files:');
      expect(readme).toContain('license: other');
      expect(readme).toMatch(/^license_name:\s*[a-z0-9-.]+$/m);
      expect(readme).toContain(
        `Total \`image_manifest.jsonl\` rows:** ${imageManifestJson.length}`
      );
      expect(readme).toContain('Deep Time (`~315–310 Ma`)');
      expect(readme).toContain('1911–1983');
      expect(readme).not.toContain('1911–1946');
      expect(readme).toContain('`source_tier`');
      expect(readme).not.toContain('`sourceTier`');
      expect(readme).toContain('secondaryLeads.json');
      const conservationCount = STATUTORY_HERITAGE_RECORDS.filter(
        (r) => r.designation === 'Conservation Area'
      ).length;
      const gradeIICount = STATUTORY_HERITAGE_RECORDS.filter(
        (r) => r.designation === 'Grade II Listed Building'
      ).length;
      const scheduledCount = STATUTORY_HERITAGE_RECORDS.filter(
        (r) => r.designation === 'Scheduled Monument'
      ).length;
      expect(readme).toContain(`${conservationCount} Conservation Area`);
      expect(readme).toContain(`${gradeIICount} Grade II Listed Building`);
      expect(readme).toContain(`${scheduledCount} Scheduled Monument`);
      expect(readme).toContain('public/audio/');
      expect(HF_EXPORT_SPLIT_FILES).toHaveLength(31);
      for (const splitFile of HF_EXPORT_SPLIT_FILES) {
        expect(readme).toContain(splitFile);
      }
      expect(readme).toContain('bgs_boreholes.jsonl');
      expect(readme).toContain('statutory_heritage.jsonl');
      expect(readme).toContain('comparison_pairs.jsonl');
      expect(readme).toContain('timeline_spatial_layers.jsonl');
      expect(readme).toContain('historic_aerial_views.jsonl');
      expect(readme).toContain('videos.jsonl');
      expect(readme).toContain('walkthroughs.jsonl');
      expect(readme).toContain('map_layers.jsonl');
      expect(readme).toContain('key_facts.jsonl');
      expect(readme).toContain('audit_corrections.jsonl');
      expect(readme).toContain('huggingface-cli upload');

      // Validate residents.jsonl includes source_citation and source_url
      const residentLines = fs
        .readFileSync(path.join(tmpDir, 'residents.jsonl'), 'utf8')
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line));
      expect(residentLines).toHaveLength(verifiedResidents.length + verifiedModernResidents.length);
      for (const row of residentLines) {
        expect(typeof row.source_citation).toBe('string');
        expect(row.source_citation.length).toBeGreaterThan(0);
        expect(typeof row.source_url).toBe('string');
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('keeps EXCLUDED_HOMONYM_REGEX aligned via shared homonymExclusions module across deriveHistory.ts and hfDatasetMappers.ts', () => {
    const deriveHistoryPath = path.resolve(process.cwd(), 'src', 'data', 'deriveHistory.ts');
    const deriveHistorySrc = fs.readFileSync(deriveHistoryPath, 'utf8');
    const mappersPath = path.resolve(process.cwd(), 'src', 'data', 'hfDatasetMappers.ts');
    const mappersSrc = fs.readFileSync(mappersPath, 'utf8');
    expect(deriveHistorySrc).toContain("from './homonymExclusions'");
    expect(mappersSrc).toContain("from './homonymExclusions'");
    expect(deriveHistorySrc).not.toMatch(/const EXCLUDED_HOMONYM_PATTERN\s*=/);
    expect(EXCLUDED_HOMONYM_REGEX.test('Bucknall, Lincolnshire')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Lincolnshire Regiment')).toBe(false);
    expect(EXCLUDED_HOMONYM_REGEX.test('Milton, Cambridgeshire')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('County Carlow')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Baddeley Green')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Stockton Brook')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Milton Regis')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Milton, Kent')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Little Hulton')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Over Hulton')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Middle Hulton')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Northwood, Shrewsbury')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Northwood, Ruislip')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Northwood, Isle of Wight')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Northwood Park, Cowes')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Mossfield, Oban')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Mossfield, Longton')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Co. Carlow')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Hulton, Lancashire')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Milton next Sittingbourne')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Blakelow, Swynnerton')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Blakelow, Cheshire')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Milton, Staffordshire')).toBe(false);
    expect(EXCLUDED_HOMONYM_REGEX.test('Abbey Hulton')).toBe(false);
    expect(EXCLUDED_HOMONYM_REGEX.test('Hulton Abbey')).toBe(false);
    expect(EXCLUDED_HOMONYM_REGEX.test('Northwood, Hanley')).toBe(false);
    expect(EXCLUDED_HOMONYM_REGEX.test('Northwood Park, Hanley')).toBe(false);
    expect(EXCLUDED_HOMONYM_REGEX.test('Mossfield Colliery')).toBe(false);
    expect(EXCLUDED_HOMONYM_REGEX.test('Mossfield Colliery, Longton')).toBe(false);
    expect(EXCLUDED_HOMONYM_REGEX.test('Mossfield, Bucknall')).toBe(false);
    expect(EXCLUDED_HOMONYM_REGEX.test('Blakelow Farm')).toBe(false);
    expect(EXCLUDED_HOMONYM_REGEX.test('Hartshill, Warwickshire')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Hartshill Quarries, Nuneaton')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test("Jee's Granite")).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Old Basford')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('New Basford')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test("Shipstone's")).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Star Brewery')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Vedonis')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Stevens & Pedley')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Hednesford')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Cannock Chase')).toBe(true);
    expect(EXCLUDED_HOMONYM_REGEX.test('Hartshill, Stoke-on-Trent')).toBe(false);
    expect(EXCLUDED_HOMONYM_REGEX.test('Basford, Newcastle-under-Lyme')).toBe(false);
  });

  it('keeps publish-hf-dataset.yml delegated to verify:hf-dataset with 14-day artifact retention', () => {
    const workflowPath = path.resolve(
      process.cwd(),
      '.github',
      'workflows',
      'publish-hf-dataset.yml'
    );
    const workflowContent = fs.readFileSync(workflowPath, 'utf8');
    expect(workflowContent).not.toMatch(/EXPECTED_FILES=\(/);
    expect(workflowContent).toContain('run: npm run verify:hf-dataset');
    expect(workflowContent).toContain('skip_verify:');
    expect(workflowContent).toContain(
      "steps.hf-check.outputs.configured == 'true' && (github.event_name == 'workflow_dispatch' || (inputs.ref != '' && !inputs.skip_verify))"
    );
    expect(workflowContent).not.toContain("github.event_name == 'workflow_call'");
    expect(workflowContent).toContain('steps.verify-export.outputs.summary_files');
    expect(workflowContent).toContain('(no image or audio binaries)');

    const uploadStepMatch = workflowContent.match(
      /- name: Upload checksummed dataset artifact[\s\S]*?(?=\n\s+- name:|\n$)/
    );
    expect(uploadStepMatch).not.toBeNull();
    expect(uploadStepMatch?.[0]).toContain('retention-days: 14');

    const autoMergePath = path.resolve(
      process.cwd(),
      '.github',
      'workflows',
      'auto-merge-stitch.yml'
    );
    const autoMergeContent = fs.readFileSync(autoMergePath, 'utf8');
    expect(autoMergeContent).toContain('skip_verify: true');
  });

  it('verifies exported dataset via scripts/verify-hf-dataset.mjs and rejects safety gate violations', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leek962-hf-verify-'));
    const ghOutputPath = path.join(tmpDir, 'github_output.txt');
    const exportDir = path.join(tmpDir, 'out');
    const exportScript = path.resolve(process.cwd(), 'scripts', 'export-hf-dataset.mjs');
    const verifyScript = path.resolve(process.cwd(), 'scripts', 'verify-hf-dataset.mjs');
    // @ts-expect-error -- .mjs verifier script has no declaration file
    const { verifyHfDatasetExport } = await import('../../scripts/verify-hf-dataset.mjs');

    try {
      execFileSync(process.execPath, [exportScript, '--out', exportDir], { encoding: 'utf8' });

      // 1. Valid export passes via CLI subprocess and populates GITHUB_OUTPUT summary_files
      const passOut = execFileSync(process.execPath, [verifyScript, '--dir', exportDir], {
        encoding: 'utf8',
        env: { ...process.env, GITHUB_OUTPUT: ghOutputPath },
      });
      expect(passOut).toContain('Safety check passed');
      const ghOutput = fs.readFileSync(ghOutputPath, 'utf8');
      expect(ghOutput).toContain(
        `summary_files=${HF_EXPORT_ALLOWED_FILES.map((f) => `\`${f}\``).join(', ')}`
      );

      // Verify finite boreholeMaxDistanceM, uniform map_handoff_by_file & open_questions keysets, and populated audio bytes
      const exportedReadme = fs.readFileSync(path.join(exportDir, 'README.md'), 'utf8');
      expect(exportedReadme).not.toMatch(/\bNaN\b/);
      expect(exportedReadme).toMatch(/up to [\d,]+ m from 962 Leek Road/i);

      const spatialRows = fs
        .readFileSync(path.join(exportDir, 'timeline_spatial_layers.jsonl'), 'utf8')
        .trim()
        .split('\n')
        .map(
          (line) =>
            JSON.parse(line) as { map_handoff_by_file?: Record<string, Record<string, unknown>> }
        );
      const handoffKeysets = new Set<string>();
      for (const row of spatialRows) {
        for (const handoff of Object.values(row.map_handoff_by_file ?? {})) {
          handoffKeysets.add(Object.keys(handoff).sort().join(','));
        }
      }
      expect(handoffKeysets.size).toBe(1);

      const storyRows = fs
        .readFileSync(path.join(exportDir, 'local_stories.jsonl'), 'utf8')
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line) as { open_questions?: Array<Record<string, unknown>> });
      const openQuestionKeysets = new Set<string>();
      for (const row of storyRows) {
        for (const q of row.open_questions ?? []) {
          openQuestionKeysets.add(Object.keys(q).sort().join(','));
        }
      }
      expect(openQuestionKeysets.size).toBe(1);

      const audioRows = fs
        .readFileSync(path.join(exportDir, 'audio_manifest.jsonl'), 'utf8')
        .trim()
        .split('\n')
        .map((line) => JSON.parse(line) as { bytes: number | null });
      expect(audioRows.length).toBeGreaterThan(0);
      expect(audioRows.every((r) => typeof r.bytes === 'number' && r.bytes > 0)).toBe(true);

      // 2. Rejects unexpected file outside allowlist (in-process)
      const extraFile = path.join(exportDir, 'unexpected.txt');
      fs.writeFileSync(extraFile, 'oops', 'utf8');
      await expect(verifyHfDatasetExport({ dir: exportDir })).rejects.toThrow(
        /unexpected file outside allowlist/
      );
      fs.rmSync(extraFile);

      // 3. Rejects forbidden binary file (in-process)
      const binaryFile = path.join(exportDir, 'leak.jpg');
      fs.writeFileSync(binaryFile, 'binary', 'utf8');
      await expect(verifyHfDatasetExport({ dir: exportDir })).rejects.toThrow(
        /forbidden binary file/
      );
      fs.rmSync(binaryFile);

      // 4. Rejects leaked secondaryLeads.json ID (in-process)
      const leads = JSON.parse(
        fs.readFileSync(path.resolve(process.cwd(), 'src', 'data', 'secondaryLeads.json'), 'utf8')
      ).leads as Array<{ id: string; verificationStatus?: string; sourceUrl?: string }>;
      const firstLeadId = leads[0]?.id;
      expect(firstLeadId).toBeTruthy();
      const targetSplit = path.join(exportDir, 'key_facts.jsonl');
      const origSplit = fs.readFileSync(targetSplit, 'utf8');
      const firstFactObj = JSON.parse(origSplit.trim().split('\n')[0]) as Record<string, unknown>;
      fs.writeFileSync(
        targetSplit,
        `${origSplit}${JSON.stringify({ ...firstFactObj, value: firstLeadId })}\n`,
        'utf8'
      );
      await expect(verifyHfDatasetExport({ dir: exportDir })).rejects.toThrow(
        /Quarantined secondaryLeads\.json ID/
      );
      fs.writeFileSync(targetSplit, origSplit, 'utf8');

      // 5. Rejects missing allowlisted file (in-process)
      fs.rmSync(targetSplit);
      await expect(verifyHfDatasetExport({ dir: exportDir })).rejects.toThrow(
        /Expected exported file missing or empty/
      );
      fs.writeFileSync(targetSplit, origSplit, 'utf8');

      // 6. Rejects corrupted SHA256SUMS.txt digest (in-process)
      const sumsPath = path.join(exportDir, 'SHA256SUMS.txt');
      const origSums = fs.readFileSync(sumsPath, 'utf8');
      fs.writeFileSync(sumsPath, origSums.replace(/[0-9a-f]{64}/, '0'.repeat(64)), 'utf8');
      await expect(verifyHfDatasetExport({ dir: exportDir })).rejects.toThrow(/SHA-256 mismatch/);
      fs.writeFileSync(sumsPath, origSums, 'utf8');

      // 7. Rejects #private/962 route string leak (in-process)
      fs.writeFileSync(
        targetSplit,
        `${origSplit}${JSON.stringify({ ...firstFactObj, value: 'See #private/962/gallery' })}\n`,
        'utf8'
      );
      await expect(verifyHfDatasetExport({ dir: exportDir })).rejects.toThrow(
        /Unlisted private route string/
      );
      fs.writeFileSync(targetSplit, origSplit, 'utf8');

      // 8. Rejects inconsistent JSONL schema keysets (in-process)
      fs.writeFileSync(
        targetSplit,
        `${origSplit}${JSON.stringify({ ...firstFactObj, extra_unexpected_key: true })}\n`,
        'utf8'
      );
      await expect(verifyHfDatasetExport({ dir: exportDir })).rejects.toThrow(
        /Inconsistent JSONL schema/
      );
      fs.writeFileSync(targetSplit, origSplit, 'utf8');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('populates gallery_image_files, emits uniform matched_films structs, and preserves audio manifest revision/bytes', async () => {
    const { mapAudioManifestRows, mapLocalStoryRows } = await import('./hfDatasetMappers');
    const { STORY_INLINE_PHOTOS } = await import('./storyNarrativePolish');

    const storyRows = mapLocalStoryRows(LOCAL_STORIES, STORY_INLINE_PHOTOS);
    expect(storyRows.length).toBe(LOCAL_STORIES.length);
    const storiesWithGallery = storyRows.filter((row) => row.gallery_image_files.length > 0);
    expect(storiesWithGallery.length).toBe(LOCAL_STORIES.length);

    const expectedFilmKeys = [
      'archive',
      'channel',
      'kind',
      'match_note',
      'start_seconds',
      'still_image_file',
      'title',
      'url',
      'year',
      'youtube_id',
    ];
    let totalFilms = 0;
    for (const row of storyRows) {
      for (const film of row.matched_films) {
        totalFilms += 1;
        expect(Object.keys(film).sort()).toEqual(expectedFilmKeys);
      }
    }
    expect(totalFilms).toBeGreaterThan(0);

    const audioRows = mapAudioManifestRows(audioManifestJson);
    expect(audioRows.length).toBeGreaterThan(0);
    for (const row of audioRows) {
      expect('revision' in row).toBe(true);
      expect('bytes' in row).toBe(true);
    }
    const syntheticAudioRows = mapAudioManifestRows({
      version: 5,
      voices: { male: { id: 'male', label: 'Midlands Male', engine: 'chatterbox-turbo' } },
      tracks: {
        'story:test': {
          male: {
            src: '/audio/male/test.mp3',
            durationSec: 12.5,
            revision: 4,
            bytes: 98765,
            segments: [{ startSec: 0, endSec: 12.5 }],
          },
        },
      },
    });
    expect(syntheticAudioRows[0].revision).toBe(4);
    expect(syntheticAudioRows[0].bytes).toBe(98765);
  });
});
