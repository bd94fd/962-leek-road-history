// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import { GUIDED_TOURS } from '../data/mapData';
import { SOURCES } from '../data/sources';

const ROOT = process.cwd();

describe('Wave 25 — Historical Sync #7 & CI/CD Hardening', () => {
  it('Workstream 1: integrates Sync #7 Proctor sources, CWGC next-of-kin caveat, and March 1955 Turnpike story wording', () => {
    expect(SOURCES_COUNT).toBe(Object.keys(SOURCES).length);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(803);

    expect(SOURCES.iwm_memorial_13561_nsr_arch).toMatchObject({
      id: 'iwm_memorial_13561_nsr_arch',
      sourceTier: 'primary',
      url: 'https://memorials.iwm.org.uk/memorial/13561',
    });
    expect(SOURCES.smg_1919_st_pauls_railwaymen).toMatchObject({
      id: 'smg_1919_st_pauls_railwaymen',
      sourceTier: 'primary',
      url: 'https://collection.sciencemuseumgroup.org.uk/objects/co445435/st-pauls-cathedral-divine-service',
    });
    expect(SOURCES.findmypast_proctor.accessNote).toMatch(/AI-generated/i);

    const proctorRecord = archivalRecords.transcriptions.find(
      (record) => record.id === 'res-no77-proctor-1918-1947'
    );
    expect(proctorRecord).toBeDefined();
    expect(proctorRecord?.evidenceConfidence).toBe('unconfirmed');
    expect(proctorRecord?.sourceIds).toEqual(
      expect.arrayContaining(['iwm_memorial_13561_nsr_arch', 'smg_1919_st_pauls_railwaymen'])
    );
    expect(proctorRecord?.resident?.biography).not.toContain('moved to 77 Trent Terrace by 1918');
    expect(proctorRecord?.resident?.biography).toMatch(/post-war next-of-kin address/i);

    const industrialTour = GUIDED_TOURS.find((tour) => tour.id === 'industrial-mining-railway');
    const terraceStop = industrialTour?.stops.find(
      (stop) => stop.id === 'ind-trent-terrace-miners-railmen'
    );
    expect(terraceStop?.narrative).toMatch(/next-of-kin/i);
    expect(terraceStop?.narrative).toMatch(/verified resident G\. J\. Timmis/i);

    const turnpikeStory = LOCAL_STORIES.find((story) => story.id === 'turnpike-road-and-buses');
    expect(turnpikeStory?.paragraphs[1]).toContain('Abbey Road');
    expect(turnpikeStory?.paragraphs[1]).not.toContain('Trent Terrace');
    expect(turnpikeStory?.paragraphs[1]).toContain('Abbey Terrace');
    expect(turnpikeStory?.paragraphs[1]).toMatch(/March 1955/);
    expect(turnpikeStory?.paragraphs[1]).not.toContain('1950s and 1960s');
  });

  it('Workstream 2: deploys only the verified checksummed bundle in deploy-cloudflare-pages.yml', () => {
    const workflow = fs.readFileSync(
      path.resolve(ROOT, '.github/workflows/deploy-cloudflare-pages.yml'),
      'utf8'
    );
    expect(workflow).not.toContain('name: cloudflare-pages-dist');
    expect(workflow).toContain('check-credentials:');
    expect(workflow).toContain('timeout-minutes: 5');
    expect(workflow).toContain("if: needs.check-credentials.outputs.configured == 'true'");
    expect(workflow).toContain('needs: [check-credentials, build]');
    expect(workflow).toContain(
      "if: needs.check-credentials.outputs.configured == 'true' && needs.build.result == 'success'"
    );
    expect(workflow).toContain('bundle_artifact_name:');
    expect(workflow).toContain('retention-days: 14');
    expect(workflow).toMatch(/name:\s*\$\{\{\s*needs\.build\.outputs\.bundle_artifact_name\s*\}\}/);
    expect(workflow).toContain('(cd release-bundle && sha256sum -c SHA256SUMS.txt)');
    expect(workflow).toContain('tar -xzf release-bundle/cloudflare-pages-dist.tar.gz -C dist');
  });

  it('Workstream 4: adds warm-cache.yml, consolidates ci.yml jobs, and caches pip in publish-hf-dataset.yml', () => {
    const warmCache = fs.readFileSync(
      path.resolve(ROOT, '.github/workflows/warm-cache.yml'),
      'utf8'
    );
    expect(warmCache).toContain('schedule:');
    expect(warmCache).toContain('workflow_dispatch:');
    expect(warmCache).toContain('contents: read');
    expect(warmCache).toContain('sparse-checkout:');
    expect(warmCache).toContain('cache: npm');
    expect(warmCache).toContain('cache: pip');
    expect(warmCache).toContain('.github/workflows/requirements.txt');

    const ci = fs.readFileSync(path.resolve(ROOT, '.github/workflows/ci.yml'), 'utf8');
    expect(ci).toContain('name: Static, Archive & Bundle');
    expect(ci).toContain('npm run check');
    expect(ci).toContain('npm run build:bundle');
    expect(ci).toContain('npm run check:dist');
    expect(ci).toContain('needs: [checks, test]');
    expect(ci).not.toContain('name: Production Bundle');

    const publishHf = fs.readFileSync(
      path.resolve(ROOT, '.github/workflows/publish-hf-dataset.yml'),
      'utf8'
    );
    expect(publishHf).toContain('cache: pip');
    expect(publishHf).toContain('cache-dependency-path: .github/workflows/requirements.txt');
  });

  it('Workstream 5: includes public/sw.js in biome.json and unifies verify on npm run check', () => {
    const biome = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'biome.json'), 'utf8'));
    expect(biome.files.includes).toContain('public/sw.js');

    const pkg = JSON.parse(fs.readFileSync(path.resolve(ROOT, 'package.json'), 'utf8'));
    expect(pkg.scripts.check).toBe('biome check --error-on-warnings .');
    expect(pkg.scripts.verify).toContain('npm run check');
    expect(pkg.scripts.verify).not.toContain('npm run lint && npm run format:check');

    const sw = fs.readFileSync(path.resolve(ROOT, 'public/sw.js'), 'utf8');
    expect(sw).not.toContain('response && response.ok');
    expect(sw).toContain('response?.ok');
  });
});
