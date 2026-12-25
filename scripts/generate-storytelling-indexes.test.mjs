// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BACKLINK_SHARD_FILE_RE,
  buildStoryResidentsMap,
  buildWalkthroughLandmarkMetaBlock,
  pruneOrphanedFiles,
  sanitizePublicStoryPlateText,
} from './generate-storytelling-indexes.mjs';

describe('generate-storytelling-indexes (Fix 3)', () => {
  it('builds walkthrough landmark meta from fresh story data in a single pass', () => {
    const landmarkIndex = [
      { id: 'heath-house-1942-bomb', shortTitle: 'Heath House', lat: 53.027, lon: -2.148 },
      { id: 'new-story-landmark', shortTitle: 'Fresh Story Landmark', lat: 53.028, lon: -2.149 },
      { id: 'tour-stop-landmark', shortTitle: 'Tour Stop', lat: 53.029, lon: -2.15 },
    ];
    const guidedTours = [
      {
        id: 'test-tour',
        stops: [{ landmarkId: 'tour-stop-landmark' }],
      },
    ];
    const freshStories = [{ id: 'fresh-story', landmarkId: 'new-story-landmark' }];

    const block = buildWalkthroughLandmarkMetaBlock(landmarkIndex, guidedTours, freshStories);
    expect(block).toContain("'new-story-landmark':");
    expect(block).toContain("shortTitle: 'Fresh Story Landmark'");
    expect(block).toContain("'tour-stop-landmark':");
    expect(block).toContain("'heath-house-1942-bomb':");
  });

  it('detects both b*.json and legacy bucket-*.json shards and prunes orphans safely', () => {
    expect(BACKLINK_SHARD_FILE_RE.test('b00.json')).toBe(true);
    expect(BACKLINK_SHARD_FILE_RE.test('b99.json')).toBe(true);
    expect(BACKLINK_SHARD_FILE_RE.test('bucket-01.json')).toBe(true);
    expect(BACKLINK_SHARD_FILE_RE.test('index.ts')).toBe(false);
    expect(BACKLINK_SHARD_FILE_RE.test('notes.txt')).toBe(false);

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'story-indexes-prune-'));
    try {
      fs.writeFileSync(path.join(tmpDir, 'index.ts'), 'export {};\n');
      fs.writeFileSync(path.join(tmpDir, 'README.md'), 'keep\n');
      fs.writeFileSync(path.join(tmpDir, 'b00.json'), '{}');
      fs.writeFileSync(path.join(tmpDir, 'b99.json'), '{}');
      fs.writeFileSync(path.join(tmpDir, 'bucket-legacy.json'), '{}');

      const removedShards = pruneOrphanedFiles(
        tmpDir,
        BACKLINK_SHARD_FILE_RE,
        new Set(['b00.json'])
      );
      expect(removedShards.sort()).toEqual(['b99.json', 'bucket-legacy.json']);
      expect(fs.existsSync(path.join(tmpDir, 'index.ts'))).toBe(true);
      expect(fs.existsSync(path.join(tmpDir, 'README.md'))).toBe(true);
      expect(fs.existsSync(path.join(tmpDir, 'b00.json'))).toBe(true);
      expect(fs.existsSync(path.join(tmpDir, 'b99.json'))).toBe(false);
      expect(fs.existsSync(path.join(tmpDir, 'bucket-legacy.json'))).toBe(false);

      // Story manifest orphan pruning
      const storiesDir = path.join(tmpDir, 'stories');
      fs.mkdirSync(storiesDir);
      fs.writeFileSync(path.join(storiesDir, 'active-story.json'), '{}');
      fs.writeFileSync(path.join(storiesDir, 'removed-story.json'), '{}');
      fs.writeFileSync(path.join(storiesDir, 'notes.txt'), 'keep');

      const removedManifests = pruneOrphanedFiles(
        storiesDir,
        /\.json$/,
        new Set(['active-story.json'])
      );
      expect(removedManifests).toEqual(['removed-story.json']);
      expect(fs.existsSync(path.join(storiesDir, 'active-story.json'))).toBe(true);
      expect(fs.existsSync(path.join(storiesDir, 'removed-story.json'))).toBe(false);
      expect(fs.existsSync(path.join(storiesDir, 'notes.txt'))).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('scores residents dynamically using sourceIds, text overlap, date overlap, and deterministic tie-breaking', () => {
    const residents = [
      {
        oldNo: 'No. 10',
        numericOrder: 10,
        name: 'Alice Potter',
        dates: '1905–1930',
        tradeOrRole: 'Ceramic Society glaze chemist',
        biography: 'Worked at Eastwood earthenware potbank and kiln.',
        sourceIds: ['src_pottery'],
      },
      {
        oldNo: 'No. 24',
        numericOrder: 24,
        name: 'Private Francis Leese',
        dates: '1914–1918',
        tradeOrRole: 'WWI Fallen regiment soldier',
        biography: 'Commemorated on war memorial after 1918.',
        sourceIds: ['src_wwi'],
      },
      {
        oldNo: 'No. 61',
        numericOrder: 61,
        name: 'Alderman George Timmis',
        dates: '1934–1960',
        tradeOrRole: 'Lord Mayor and Smoke Abatement leader',
        biography: 'Led clean air and hospital sanitary reform in Bucknall.',
        sourceIds: ['src_civic'],
      },
    ];

    const stories = [
      {
        id: 'new-civic-story',
        title: 'Clean Air and Sanitary Reform',
        hook: 'Hospital committee work in 1948',
        era: '1935–1955',
        galleryQuery: 'civic',
        paragraphs: ['Smoke abatement campaigns improved public health.'],
        sourceIds: ['src_civic'],
      },
      {
        id: 'medieval-abbey-alpha',
        title: 'Cistercian Monks of 1223',
        hook: 'Founding charter in the thirteenth century',
        era: '1223–1538',
        galleryQuery: 'abbey',
        paragraphs: ['Founded by Henry de Audley.'],
        sourceIds: ['src_medieval'],
      },
      {
        id: 'medieval-abbey-beta',
        title: 'Cistercian Monks of 1223',
        hook: 'Founding charter in the thirteenth century',
        era: '1223–1538',
        galleryQuery: 'abbey',
        paragraphs: ['Founded by Henry de Audley.'],
        sourceIds: ['src_medieval'],
      },
    ];

    const mapped = buildStoryResidentsMap(stories, residents);
    expect(mapped['new-civic-story']).toHaveLength(2);
    expect(mapped['new-civic-story'][0].name).toBe('Alderman George Timmis');

    // Deterministic across repeated runs
    const mappedAgain = buildStoryResidentsMap(stories, residents);
    expect(mappedAgain).toEqual(mapped);

    // Gracefully handles fewer than 2 residents
    const singleResidentMap = buildStoryResidentsMap([stories[0]], [residents[0]]);
    expect(singleResidentMap['new-civic-story']).toHaveLength(1);
    expect(singleResidentMap['new-civic-story'][0].name).toBe('Alice Potter');
  });

  it('keeps --check mode single-pass by skipping upfront computeStorytellingIndexOutputs() in main()', () => {
    const scriptSrc = fs.readFileSync(
      path.resolve(import.meta.dirname, 'generate-storytelling-indexes.mjs'),
      'utf8'
    );
    const mainMatch = scriptSrc.match(/function main\(\)[\s\S]*$/);
    expect(mainMatch).toBeTruthy();
    const mainSrc = mainMatch[0];
    const checkIdx = mainSrc.indexOf('if (checkOnly)');
    const computeIdx = mainSrc.indexOf('computeStorytellingIndexOutputs()');
    expect(checkIdx).toBeGreaterThan(-1);
    expect(computeIdx).toBeGreaterThan(checkIdx);
  });

  it('sanitizePublicStoryPlateText strips Trent Terrace, 962 Leek Road, and private route strings', () => {
    expect(
      sanitizePublicStoryPlateText(
        'View near 962 Leek Road and Trent Terrace (#private/962/gallery, #/private/962, ?view=private-962).'
      )
    ).not.toMatch(/Trent Terrace|962 Leek Road|#\/*private\/962|view=private-962/i);
    expect(sanitizePublicStoryPlateText('Caldon Canal at Bucknall.')).toBe(
      'Caldon Canal at Bucknall.'
    );
  });
});
