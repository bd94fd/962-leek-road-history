// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildUniqueLinksMap,
  collectRepoExternalLinks,
  extractMarkdownHeadings,
  extractTnaReferenceTokensFromLabel,
  findUnusedAllowlistDomains,
  isGazetteLinksOnlyManifest,
  loadSpaHashValidators,
  parseLiveLinkCliArgs,
  partitionItemsByHostShard,
  partitionSingleHostShard,
  probeGazetteUrl,
  probeTnaDiscoveryUrl,
  runLiveLinkChecks,
  scanMarkdownDocument,
  scanPublicUiForPrivateRouteLeaks,
  selectLiveLinkQueues,
  stripTrailingUrlPunctuation,
  validateSpaHashRoute,
  validateSpaQueryRoute,
} from './check-links.mjs';
import { createCircuitBreaker } from './lib/firecrawl-guard.mjs';

describe('check-links markdown & allowlist helpers', () => {
  it('extracts GitHub-compatible heading slugs, handles duplicates, and ignores fenced code blocks', () => {
    const md = [
      '# Main Title',
      '## 4. Images & Maps',
      '```md',
      '## Heading Inside Code Fence',
      '```',
      '### Overview',
      '### Overview',
      '### Overview',
    ].join('\n');

    const headings = extractMarkdownHeadings(md);
    expect(headings.has('main-title')).toBe(true);
    expect(headings.has('4-images--maps')).toBe(true);
    expect(headings.has('heading-inside-code-fence')).toBe(false);
    expect(headings.has('overview')).toBe(true);
    expect(headings.has('overview-1')).toBe(true);
    expect(headings.has('overview-2')).toBe(true);
  });

  it('detects broken relative paths and broken #anchors while allowing valid links and mailto/tel', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-links-md-'));
    try {
      fs.writeFileSync(path.join(tmpDir, 'target.md'), '# Target Heading\n', 'utf8');
      const docPath = path.join(tmpDir, 'README.md');
      fs.writeFileSync(
        docPath,
        [
          '# Intro',
          'Valid internal: [Intro](#intro)',
          'Broken internal: [Missing](#does-not-exist)',
          'Valid relative: [Target](./target.md#target-heading)',
          'Broken relative file: [Ghost](./missing.md)',
          'Broken cross-doc anchor: [BadAnchor](./target.md#nope)',
          'Ignored schemes: [Email](mailto:test@example.org) and [Phone](tel:+441234567890)',
          'External: [Example](https://example.org/archive)',
        ].join('\n'),
        'utf8'
      );

      const errors = [];
      const externalUrls = [];
      scanMarkdownDocument({
        filePath: docPath,
        label: 'README.md',
        validateExternalUrl: (url) => externalUrls.push(url),
        addError: (msg) => errors.push(msg),
      });

      expect(externalUrls).toEqual(['https://example.org/archive']);
      expect(errors).toHaveLength(3);
      expect(errors.some((e) => e.includes('#does-not-exist'))).toBe(true);
      expect(errors.some((e) => e.includes('./missing.md'))).toBe(true);
      expect(errors.some((e) => e.includes('./target.md#nope'))).toBe(true);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('validates markdown images, SPA hash routes, accessNote URLs, and dynamically discovered src/data files', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-links-extended-'));
    try {
      fs.writeFileSync(path.join(tmpDir, 'ok.png'), Buffer.from('PNG'));
      const docPath = path.join(tmpDir, 'GUIDE.md');
      fs.writeFileSync(
        docPath,
        [
          '# Guide',
          'Valid image: ![OK](./ok.png)',
          'Broken image: ![Missing](./missing.png)',
          'External image: ![Ext](https://example.org/pic.jpg)',
          'Valid SPA hash: [Timeline](#tab=timeline&img=plate.jpg)',
          'Broken SPA tab: [BadTab](#tab=doesnotexist)',
          'Broken SPA img: [BadImg](#img=missing-plate.jpg)',
        ].join('\n'),
        'utf8'
      );

      const errors = [];
      const externalUrls = [];
      scanMarkdownDocument({
        filePath: docPath,
        label: 'GUIDE.md',
        validateExternalUrl: (url) => externalUrls.push(url),
        addError: (msg) => errors.push(msg),
        spaValidators: {
          validTabs: new Set(['timeline', 'gallery']),
          validImageFiles: new Set(['plate.jpg']),
          validStoryIds: new Set(['story_1']),
          validLandmarkIds: new Set(['landmark_1']),
        },
      });

      expect(externalUrls).toEqual(['https://example.org/pic.jpg']);
      expect(errors.some((e) => e.includes('./missing.png'))).toBe(true);
      expect(errors.some((e) => e.includes('doesnotexist'))).toBe(true);
      expect(errors.some((e) => e.includes('missing-plate.jpg'))).toBe(true);
      expect(errors).toHaveLength(3);

      // Dynamic src/data/ discovery + accessNote URL extraction
      const dataDir = path.join(tmpDir, 'src', 'data');
      fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(
        path.join(dataDir, 'sources.ts'),
        `export const SOURCES = {
          sample: {
            url: 'https://example.org/primary',
            accessNote: 'Mirrored at https://example.org/access-note-mirror.',
          },
        };\n`,
        'utf8'
      );
      fs.writeFileSync(
        path.join(dataDir, 'newModule.ts'),
        `export const EXTRA = 'https://example.org/dynamic-module-link';\n`,
        'utf8'
      );
      fs.writeFileSync(
        path.join(dataDir, 'ignored.test.ts'),
        `export const IGNORED = 'https://example.org/should-be-ignored';\n`,
        'utf8'
      );

      const collected = collectRepoExternalLinks(tmpDir);
      const urls = collected.externalLinks.map((l) => l.url);
      expect(urls).toContain('https://example.org/primary');
      expect(urls).toContain('https://example.org/access-note-mirror');
      expect(urls).toContain('https://example.org/dynamic-module-link');
      expect(urls).not.toContain('https://example.org/should-be-ignored');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('flags unused allowlist domains while matching exact domains and subdomains', () => {
    const externalLinks = [{ hostname: 'www.geograph.org.uk' }, { hostname: 'thegazette.co.uk' }];
    const allowlist = [
      { domain: 'geograph.org.uk', reason: 'Used via subdomain' },
      { domain: 'thegazette.co.uk', reason: 'Used via exact host' },
      { domain: 'unused-example.org', reason: 'Stale entry' },
    ];

    const unused = findUnusedAllowlistDomains(externalLinks, allowlist);
    expect(unused).toHaveLength(1);
    expect(unused[0].domain).toBe('unused-example.org');
  });

  it('retains all duplicate locations and Markdown linkLabels in buildUniqueLinksMap', () => {
    const unique = buildUniqueLinksMap([
      {
        url: 'https://discovery.nationalarchives.gov.uk/details/r/C4805086',
        location: 'docs/962_leek_road_dossier.md:1042',
        linkLabel: 'BT 31/1963/8315',
      },
      {
        url: 'https://discovery.nationalarchives.gov.uk/details/r/C4805086/',
        location: 'src/data/sources.ts:450',
      },
      {
        url: 'https://discovery.nationalarchives.gov.uk/details/r/C4805086',
        location: 'docs/962_leek_road_dossier.md:1204',
        linkLabel: 'TNA `BT 31/1963/8315`',
      },
    ]);
    expect(unique.size).toBe(1);
    const [entry] = [...unique.values()];
    expect(entry.locations).toEqual([
      'docs/962_leek_road_dossier.md:1042',
      'src/data/sources.ts:450',
      'docs/962_leek_road_dossier.md:1204',
    ]);
    expect(entry.linkLabels).toEqual(['BT 31/1963/8315', 'TNA `BT 31/1963/8315`']);
  });

  it('extracts item-level TNA call numbers without false-positiving on series-level labels', () => {
    expect(extractTnaReferenceTokensFromLabel('TNA `BT 31/3216/18760`')).toEqual([
      'BT 31/3216/18760',
    ]);
    expect(extractTnaReferenceTokensFromLabel('Staffs RO `D3272/1/21/1/126`')).toEqual([
      'D3272/1/21/1/126',
    ]);
    expect(extractTnaReferenceTokensFromLabel('Staffs RO D4452')).toEqual([]);
    expect(extractTnaReferenceTokensFromLabel('Parliamentary Archives 1880 Act')).toEqual([]);
  });

  it('rejects HTTP 204 responses and Markdown TNA label mismatches in probeTnaDiscoveryUrl', async () => {
    const breaker = createCircuitBreaker();
    const res204 = await probeTnaDiscoveryUrl(
      { url: 'https://discovery.nationalarchives.gov.uk/details/r/0524831f-0000' },
      '0524831f-0000',
      new Map(),
      breaker,
      {
        fetchImpl: async () => ({
          ok: true,
          status: 204,
          text: async () => '',
        }),
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(res204.ok).toBe(false);
    expect(res204.status).toBe(204);
    expect(res204.error).toContain('HTTP 204');

    const resMismatch = await probeTnaDiscoveryUrl(
      {
        url: 'https://discovery.nationalarchives.gov.uk/details/r/C4814424',
        linkLabels: ['`BT 31/3216/18760`'],
      },
      'C4814424',
      new Map(),
      breaker,
      {
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              citableReference: 'BT 31/9999/12345',
              title: 'Unrelated Company Ltd',
            }),
        }),
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(resMismatch.ok).toBe(false);
    expect(resMismatch.error).toContain('does not match markdown label');
  });

  it('probes London Gazette URLs via /data.json and blocks excluded bankruptcy notices', async () => {
    const breaker = createCircuitBreaker();
    const blocked = await probeGazetteUrl(
      { url: 'https://www.thegazette.co.uk/London/issue/46732/page/14011' },
      breaker,
      {
        fetchImpl: async () => {
          throw new Error('Should not fetch excluded bankruptcy URL');
        },
      }
    );
    expect(blocked.ok).toBe(false);
    expect(blocked.error).toContain('excluded personal bankruptcy');

    let requestedUrl = '';
    const passed = await probeGazetteUrl(
      {
        url: 'https://www.thegazette.co.uk/London/issue/26090/page/5122',
        expectedKeywords: ['Mary Price', 'Finney Gardens'],
      },
      breaker,
      {
        fetchImpl: async (url) => {
          requestedUrl = String(url);
          return {
            ok: true,
            status: 200,
            text: async () =>
              JSON.stringify({
                entry: [{ title: 'Notice for Mary Price, Finney Gardens, Bucknall' }],
              }),
          };
        },
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(requestedUrl).toBe(
      'https://www.thegazette.co.uk/London/issue/26090/page/5122/data.json'
    );
    expect(passed.ok).toBe(true);
    expect(passed.status).toBe(200);
  });

  it('loads exact landmark and story IDs (excluding WALKING_ADVENTURES_INDEX) and validates active SPA hash params', () => {
    const validators = loadSpaHashValidators(process.cwd());
    expect(validators.validLandmarkIds.size).toBe(138);
    expect(validators.validLandmarkIds.has('962-leek-road')).toBe(true);
    expect(validators.validLandmarkIds.has('nls-6inch')).toBe(false);
    expect(validators.validStoryIds.size).toBe(66);
    expect(validators.validStoryIds.has('steam-trains-down-the-road')).toBe(true);
    expect(validators.validStoryIds.has('trains-canal')).toBe(false);
    expect(validators.validTrailIds.has('trains-canal')).toBe(true);
    expect(validators.validTourIds.has('chronological-era')).toBe(true);
    expect(validators.validCompareIds.has('custom')).toBe(true);
    expect(validators.validSourceIds.size).toBeGreaterThan(0);

    const errors = [];
    const addError = (msg) => errors.push(msg);

    expect(
      validateSpaHashRoute(
        '#tab=map&pin=53.02656,-2.15276&trail=trains-canal&tour=chronological-era&compare=custom&landmark=962-leek-road',
        'DOC.md:1',
        validators,
        addError
      )
    ).toBe(true);
    expect(errors).toEqual([]);

    validateSpaHashRoute(
      '#tab=map&pin=999,0&trail=bad-trail&tour=bad-tour&compare=bad-compare&source=bad-source',
      'DOC.md:2',
      validators,
      addError
    );
    expect(errors).toHaveLength(5);
    expect(errors.some((e) => e.includes('pin'))).toBe(true);
    expect(errors.some((e) => e.includes('trail'))).toBe(true);
    expect(errors.some((e) => e.includes('tour'))).toBe(true);
    expect(errors.some((e) => e.includes('compare'))).toBe(true);
    expect(errors.some((e) => e.includes('source'))).toBe(true);
  });

  it('preserves balanced parentheses in URLs and scans src/utils, src/contexts, and src/hooks', () => {
    expect(
      stripTrailingUrlPunctuation(
        'https://commons.wikimedia.org/wiki/File:Bucknall_(geograph_123).jpg).'
      )
    ).toBe('https://commons.wikimedia.org/wiki/File:Bucknall_(geograph_123).jpg');

    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-links-targets-'));
    try {
      for (const rel of [
        [
          'src/utils/u.ts',
          `export const U = 'https://commons.wikimedia.org/wiki/File:Test_(1).jpg';`,
        ],
        ['src/contexts/c.tsx', `export const C = 'https://example.org/from-context';`],
        ['src/hooks/h.ts', `export const H = 'https://example.org/from-hook';`],
      ]) {
        const full = path.join(tmpDir, rel[0]);
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.writeFileSync(full, `${rel[1]}\n`, 'utf8');
      }
      const collected = collectRepoExternalLinks(tmpDir);
      const urls = collected.externalLinks.map((l) => l.url);
      expect(urls).toContain('https://commons.wikimedia.org/wiki/File:Test_(1).jpg');
      expect(urls).toContain('https://example.org/from-context');
      expect(urls).toContain('https://example.org/from-hook');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('looks up canonicalUrl in sourceArchiveRefsByUrl for TNA probes and enforces bounded Gazette response size', async () => {
    const breaker = createCircuitBreaker();
    const refsByCanonical = new Map([
      ['https://discovery.nationalarchives.gov.uk/details/r/C13339', ['RG 14/16522']],
    ]);
    const mismatch = await probeTnaDiscoveryUrl(
      {
        url: 'https://discovery.nationalarchives.gov.uk/details/r/C13339/',
        canonicalUrl: 'https://discovery.nationalarchives.gov.uk/details/r/C13339',
      },
      'C13339',
      refsByCanonical,
      breaker,
      {
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ citableReference: 'WRONG 99/1', title: 'Other' }),
        }),
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(mismatch.ok).toBe(false);
    expect(mismatch.error).toContain('does not match declared archiveRef');

    const oversized = await probeGazetteUrl(
      { url: 'https://www.thegazette.co.uk/London/issue/26090/page/5122' },
      breaker,
      {
        maxResponseBytes: 32,
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          text: async () => JSON.stringify({ entry: [{ title: 'A'.repeat(200) }] }),
        }),
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(oversized.ok).toBe(false);
    expect(oversized.error).toContain('exceeds maximum allowed');
  });

  it('supports /supplement/<page> Gazette URLs and rejects expectedDate mismatches in probeGazetteUrl', async () => {
    const breaker = createCircuitBreaker();
    const okSupplement = await probeGazetteUrl(
      {
        url: 'https://www.thegazette.co.uk/London/issue/30589/supplement/3579',
        expectedDate: '1918-03-21',
      },
      breaker,
      {
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              entry: [{ title: 'Notice', published: '1918-03-21T00:00:00Z' }],
            }),
        }),
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(okSupplement.ok).toBe(true);

    const dateMismatch = await probeGazetteUrl(
      {
        url: 'https://www.thegazette.co.uk/London/issue/30589/supplement/3579',
        expectedDate: '1918-03-21',
      },
      breaker,
      {
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              entry: [{ title: 'Notice', published: '1919-07-04T00:00:00Z' }],
            }),
        }),
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(dateMismatch.ok).toBe(false);
    expect(dateMismatch.error).toMatch(/expectedDate|1918-03-21/i);
  });

  it('populates expectedDate and expectedKeywords on Gazette links and deduplicates source shards and plate indexes', () => {
    const repoRoot = path.resolve(import.meta.dirname, '..');
    const collected = collectRepoExternalLinks(repoRoot);
    expect(collected.errors).toEqual([]);

    const gazetteLinks = collected.externalLinks.filter(
      (item) => item.hostname === 'www.thegazette.co.uk' || item.hostname === 'thegazette.co.uk'
    );
    expect(gazetteLinks.length).toBeGreaterThan(0);
    expect(gazetteLinks.some((item) => Boolean(item.expectedDate))).toBe(true);
    expect(
      gazetteLinks.some(
        (item) => Array.isArray(item.expectedKeywords) && item.expectedKeywords.length > 0
      )
    ).toBe(true);

    // Ensure shard files and generated plate indexes are not double-scanned by step 4b
    const dupShardLinks = collected.externalLinks.filter((item) =>
      /src\/data\/(?:sourcesCore|sourcesNational|sourcesMedia)\.ts|PlatesIndex\.json/.test(
        String(item.location)
      )
    );
    expect(dupShardLinks).toEqual([]);

    // Confirm buildUniqueLinksMap preserves expectedDate & expectedKeywords across duplicate URLs
    const merged = buildUniqueLinksMap([
      {
        url: 'https://www.thegazette.co.uk/London/issue/24822/page/2018',
        hostname: 'www.thegazette.co.uk',
        location: 'docs/962_leek_road_dossier.md:10',
      },
      {
        url: 'https://www.thegazette.co.uk/London/issue/24822/page/2018',
        hostname: 'www.thegazette.co.uk',
        location: 'src/data/sources.ts:10',
        expectedDate: '1880-03-12',
        expectedKeywords: ['Bucknall', 'Colliery'],
      },
    ]);
    const entry = [...merged.values()][0];
    expect(entry.expectedDate).toBe('1880-03-12');
    expect(entry.expectedKeywords).toEqual(['Bucknall', 'Colliery']);
  });

  it('validates extended hashState.ts query parameters in validateSpaHashRoute', () => {
    const repoRoot = path.resolve(import.meta.dirname, '..');
    const validators = loadSpaHashValidators(repoRoot);
    expect(validators.validMapLayers.size).toBeGreaterThan(0);
    expect(validators.validWmsIds.size).toBeGreaterThan(0);
    expect(validators.validPinFilters.size).toBeGreaterThan(0);
    expect(validators.validTimelineEras.size).toBeGreaterThan(0);

    const okErrors = [];
    validateSpaHashRoute(
      '#tab=map&zoom=16&opacity=65&split=50&lat=53.0285&lon=-2.1422&tourStep=2&aerial=1&tiles=live&mapMode=split',
      'TEST.md',
      validators,
      (msg) => okErrors.push(msg)
    );
    validateSpaHashRoute(
      '#tab=gallery&decade=1960s&geo=1&gview=map&sort=date-asc&lic=open&cpos=40&cmode=fade',
      'TEST.md',
      validators,
      (msg) => okErrors.push(msg)
    );
    validateSpaHashRoute('#tab=terrace&bay=962', 'TEST.md', validators, (msg) =>
      okErrors.push(msg)
    );
    validateSpaHashRoute(
      '#tab=sources&tier=primary&page=2&saved=true',
      'TEST.md',
      validators,
      (msg) => okErrors.push(msg)
    );
    expect(okErrors).toEqual([]);

    const badErrors = [];
    validateSpaHashRoute(
      '#tab=map&zoom=25&opacity=150&split=200&lat=95&lon=200&lng=-2.1&layer=old&tourStep=99&aerial=maybe&tiles=bogus&base=nonexistent',
      'TEST.md',
      validators,
      (msg) => badErrors.push(msg)
    );
    validateSpaHashRoute(
      '#tab=gallery&decade=1960&cpos=120&cmode=invalid&bay=961&page=0&walk=mars&queue=bogus',
      'TEST.md',
      validators,
      (msg) => badErrors.push(msg)
    );
    for (const token of [
      'zoom',
      'opacity',
      'split',
      'lat',
      'lon',
      'lng',
      'layer',
      'tourStep',
      'aerial',
      'tiles',
      'base',
      'decade',
      'cpos',
      'cmode',
      'bay',
      'page',
      'walk',
      'queue',
    ]) {
      expect(
        badErrors.some((e) => e.includes(token)),
        `expected validation error for "${token}"`
      ).toBe(true);
    }
  });

  it('validates theme, measure, and gallery-scoped source SPA hash parameters', () => {
    const validators = loadSpaHashValidators(process.cwd());
    const [validTheme] = [...validators.validThemeIds];
    const [validSource] = [...validators.validSourceIds];
    expect(validTheme).toBeTruthy();
    expect(validSource).toBeTruthy();

    const okErrors = [];
    validateSpaHashRoute(`#tab=stories&theme=${validTheme}`, 'TEST.md', validators, (msg) =>
      okErrors.push(msg)
    );
    validateSpaHashRoute(
      '#tab=map&measure=d:53.02656,-2.15276;53.02700,-2.15100',
      'TEST.md',
      validators,
      (msg) => okErrors.push(msg)
    );
    validateSpaHashRoute(
      '#tab=map&measure=a:53.02656,-2.15276;53.027,-2.151;53.026,-2.150',
      'TEST.md',
      validators,
      (msg) => okErrors.push(msg)
    );
    validateSpaHashRoute(`#tab=gallery&source=${validSource}`, 'TEST.md', validators, (msg) =>
      okErrors.push(msg)
    );
    expect(okErrors).toEqual([]);

    const badErrors = [];
    validateSpaHashRoute('#tab=stories&theme=nonexistent-theme', 'TEST.md', validators, (msg) =>
      badErrors.push(msg)
    );
    validateSpaHashRoute('#tab=map&measure=x:53.02656,-2.15276', 'TEST.md', validators, (msg) =>
      badErrors.push(msg)
    );
    validateSpaHashRoute(`#tab=map&source=${validSource}`, 'TEST.md', validators, (msg) =>
      badErrors.push(msg)
    );
    expect(badErrors.some((e) => e.includes('theme'))).toBe(true);
    expect(badErrors.some((e) => e.includes('measure'))).toBe(true);
    expect(badErrors.some((e) => e.includes('source') && e.includes('gallery'))).toBe(true);
  });

  it('validates #private/962, #private/962/<subtab>, #/<tab>, ?query params, and ?view=private-962 routes', () => {
    const validators = loadSpaHashValidators(process.cwd());
    const okErrors = [];
    for (const route of [
      '#private/962',
      '#private/962/terrace',
      '#private/962/gallery?geo=1',
      '#/stories',
      '#/map',
    ]) {
      expect(validateSpaHashRoute(route, 'DOC.md:1', validators, (m) => okErrors.push(m))).toBe(
        true
      );
    }
    expect(
      validateSpaQueryRoute('?view=private-962', 'DOC.md:2', validators, (m) => okErrors.push(m))
    ).toBe(true);
    expect(okErrors).toEqual([]);

    const badErrors = [];
    validateSpaHashRoute('#private/962/gallery?cat=Invalid&geo=1', 'DOC.md:3', validators, (m) =>
      badErrors.push(m)
    );
    validateSpaHashRoute('#private/962/not-a-tab', 'DOC.md:4', validators, (m) =>
      badErrors.push(m)
    );
    validateSpaQueryRoute('?view=bogus', 'DOC.md:5', validators, (m) => badErrors.push(m));
    expect(badErrors.some((e) => e.includes('Invalid'))).toBe(true);
    expect(badErrors.some((e) => e.includes('not-a-tab'))).toBe(true);
    expect(badErrors.some((e) => e.includes('bogus'))).toBe(true);
  });

  it('flags public UI leaks of #private/962 or ?view=private-962 while permitting App.tsx and hashState.ts', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-links-private-leak-'));
    try {
      const write = (rel, content) => {
        const full = path.join(tmpDir, rel);
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.writeFileSync(full, content, 'utf8');
      };
      write('src/App.tsx', `const nextHash = window.location.hash || '#private/962';\n`);
      write('src/utils/hashState.ts', `const q = '?view=private-962';\n`);
      write(
        'src/components/PublicBanner.tsx',
        `export const x = '<a href="#private/962">House</a>';\n`
      );
      write('src/components/PublicBanner.test.tsx', `const t = '#private/962';\n`);

      const errors = [];
      scanPublicUiForPrivateRouteLeaks(tmpDir, (msg) => errors.push(msg));
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain('PublicBanner.tsx');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('parses --queue and --shard CLI flags and partitions URLs into disjoint host-grouped shards', () => {
    expect(parseLiveLinkCliArgs(['--live', '--queue=tna'])).toEqual({
      liveMode: true,
      queue: 'tna',
      shard: null,
    });
    expect(parseLiveLinkCliArgs(['--live', '--queue=standard', '--shard=2/4'])).toEqual({
      liveMode: true,
      queue: 'standard',
      shard: { index: 2, total: 4 },
    });
    expect(() => parseLiveLinkCliArgs(['--live', '--queue=bogus'])).toThrow(/Invalid --queue/);
    expect(() => parseLiveLinkCliArgs(['--live', '--shard=5/4'])).toThrow(/Invalid --shard/);

    const queues = {
      tnaToCheck: [{ url: 'https://discovery.nationalarchives.gov.uk/details/r/C1' }],
      gazetteToCheck: [{ url: 'https://www.thegazette.co.uk/London/issue/1/page/1' }],
      standardToCheck: [
        { url: 'https://a.example/1' },
        { url: 'https://a.example/2' },
        { url: 'https://b.example/1' },
        { url: 'https://c.example/1' },
        { url: 'https://d.example/1' },
        { url: 'https://e.example/1' },
      ],
    };
    const onlyStd = selectLiveLinkQueues(queues, 'standard');
    expect(onlyStd.tnaToCheck).toEqual([]);
    expect(onlyStd.gazetteToCheck).toEqual([]);
    expect(onlyStd.standardToCheck).toHaveLength(6);

    const seenUrls = new Set();
    const hostToShard = new Map();
    for (let i = 1; i <= 3; i += 1) {
      const shardItems = partitionItemsByHostShard(queues.standardToCheck, { index: i, total: 3 });
      for (const item of shardItems) {
        expect(seenUrls.has(item.url)).toBe(false);
        seenUrls.add(item.url);
        const host = new URL(item.url).hostname;
        if (hostToShard.has(host)) {
          expect(hostToShard.get(host)).toBe(i);
        } else {
          hostToShard.set(host, i);
        }
      }
    }
    expect(seenUrls.size).toBe(queues.standardToCheck.length);
  });

  it('catches #/private/962, &view=private-962, JSON/HTML leaks, and non-canonical App.tsx literals', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-links-private-leaks-'));
    try {
      fs.mkdirSync(path.join(tmpDir, 'src', 'components'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'src', 'data'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'public', 'data', 'stories'), { recursive: true });

      fs.writeFileSync(
        path.join(tmpDir, 'src', 'components', 'Nav.tsx'),
        'export const link = "#/private/962";\nexport const q = "/?foo=1&view=private-962";\n',
        'utf8'
      );
      fs.writeFileSync(
        path.join(tmpDir, 'src', 'data', 'leaked.json'),
        JSON.stringify({ url: '#/private/962' }),
        'utf8'
      );
      fs.writeFileSync(
        path.join(tmpDir, 'public', 'data', 'stories', 'demo.json'),
        JSON.stringify({ note: 'see ?tab=stories&view=private-962' }),
        'utf8'
      );
      fs.writeFileSync(
        path.join(tmpDir, 'public', 'manifest.webmanifest'),
        JSON.stringify({ start_url: '/#private/962' }),
        'utf8'
      );
      fs.writeFileSync(
        path.join(tmpDir, 'index.html'),
        '<!doctype html><html><body><a href="/?x=1&view=private-962">x</a></body></html>',
        'utf8'
      );
      // Clean App.tsx canonicalization line should pass, but non-canonical assignment must fail
      fs.writeFileSync(
        path.join(tmpDir, 'src', 'App.tsx'),
        [
          "const nextHash = window.location.hash || '#private/962';",
          "const leaked = '#/private/962';",
        ].join('\n'),
        'utf8'
      );

      const errors = [];
      scanPublicUiForPrivateRouteLeaks(tmpDir, (msg) => errors.push(msg));
      expect(errors.some((e) => e.includes('src/components/Nav.tsx'))).toBe(true);
      expect(errors.some((e) => e.includes('src/data/leaked.json'))).toBe(true);
      expect(errors.some((e) => e.includes('public/data/stories/demo.json'))).toBe(true);
      expect(errors.some((e) => e.includes('public/manifest.webmanifest'))).toBe(true);
      expect(errors.some((e) => e.includes('index.html'))).toBe(true);
      expect(errors.some((e) => e.includes('src/App.tsx'))).toBe(true);

      // Verify clean mount canonicalization line alone passes in src/App.tsx
      fs.writeFileSync(
        path.join(tmpDir, 'src', 'App.tsx'),
        "const nextHash = window.location.hash || '#private/962';\n",
        'utf8'
      );
      const appErrors = [];
      scanPublicUiForPrivateRouteLeaks(tmpDir, (msg) => {
        if (msg.includes('src/App.tsx')) appErrors.push(msg);
      });
      expect(appErrors).toEqual([]);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('validates #private/962/gallery?source=<id> and #tab=pictures&source=<id> using normalizedTab', () => {
    const spaValidators = {
      validTabs: new Set(['explore', 'map', 'gallery', 'overview']),
      validSourceIds: new Set(['src_valid_1']),
      validImageFiles: new Set(),
      validStoryIds: new Set(),
      validLandmarkIds: new Set(),
    };
    const errors = [];
    validateSpaHashRoute(
      '#private/962/gallery?source=src_valid_1',
      'test.md:1',
      spaValidators,
      (msg) => errors.push(msg)
    );
    validateSpaHashRoute('#tab=pictures&source=src_valid_1', 'test.md:2', spaValidators, (msg) =>
      errors.push(msg)
    );
    expect(errors).toEqual([]);

    const badErrors = [];
    validateSpaHashRoute('#tab=map&source=src_valid_1', 'test.md:3', spaValidators, (msg) =>
      badErrors.push(msg)
    );
    expect(badErrors.some((e) => e.includes('requires tab=gallery'))).toBe(true);
  });

  it('accepts historical London Gazette links-only /data.json manifests while rejecting empty/mismatched manifests and 404s', async () => {
    const breaker = createCircuitBreaker();
    const validManifest = {
      links: {
        '@xmlns': 'http://www.w3.org/1999/xhtml',
        link: [
          {
            '@href': 'https://www.thegazette.co.uk/London/issue/26090/page/5122',
            '@rel': 'self',
            '@title': 'HTML',
          },
          {
            '@href': 'https://www.thegazette.co.uk/London/issue/26090/page/5122/data.pdf',
            '@rel': 'alternate',
            '@title': 'PDF',
          },
        ],
      },
    };
    expect(isGazetteLinksOnlyManifest(validManifest)).toBe(true);
    expect(isGazetteLinksOnlyManifest({ entry: [{ title: 'Notice' }] })).toBe(false);

    const passed = await probeGazetteUrl(
      {
        url: 'https://www.thegazette.co.uk/London/issue/26090/page/5122',
        expectedDate: '1890-09-23',
        expectedKeywords: ['Mary Price', 'Finney Gardens'],
      },
      breaker,
      {
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          text: async () => JSON.stringify(validManifest),
        }),
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(passed.ok).toBe(true);
    expect(passed.status).toBe(200);

    const mismatchedManifest = await probeGazetteUrl(
      {
        url: 'https://www.thegazette.co.uk/London/issue/26090/page/5122',
        expectedKeywords: ['Mary Price'],
      },
      breaker,
      {
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          text: async () =>
            JSON.stringify({
              links: {
                link: [
                  {
                    '@href': 'https://www.thegazette.co.uk/London/issue/99999/page/1',
                    '@rel': 'self',
                  },
                ],
              },
            }),
        }),
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(mismatchedManifest.ok).toBe(false);
    expect(mismatchedManifest.error).toContain('does not reference requested page');

    const notFound = await probeGazetteUrl(
      { url: 'https://www.thegazette.co.uk/London/issue/26090/page/999999' },
      breaker,
      {
        fetchImpl: async () => ({ ok: false, status: 404, text: async () => '{}' }),
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(notFound.ok).toBe(false);
    expect(notFound.status).toBe(404);
  });

  it('falls back to HTML GET for modern /notice/<id> Gazette URLs when /data.json returns HTTP 500', async () => {
    const breaker = createCircuitBreaker();
    const requestedUrls = [];
    const passed = await probeGazetteUrl(
      {
        url: 'https://www.thegazette.co.uk/notice/4651432',
        expectedDate: '2024-06-24',
        expectedKeywords: ['Marriage', 'Grace'],
      },
      breaker,
      {
        fetchImpl: async (url) => {
          const target = String(url);
          requestedUrls.push(target);
          if (target.endsWith('/data.json')) {
            return {
              ok: false,
              status: 500,
              text: async () => '<error><status>500</status></error>',
            };
          }
          return {
            ok: true,
            status: 200,
            text: async () =>
              '<html><body><time datetime="2024-06-24T12:30:08">24 June 2024</time><p>Marriage Acts — Our Lady of Grace</p></body></html>',
          };
        },
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(passed.ok).toBe(true);
    expect(requestedUrls).toContain('https://www.thegazette.co.uk/notice/4651432/data.json');
    expect(requestedUrls).toContain('https://www.thegazette.co.uk/notice/4651432');

    const kwMismatch = await probeGazetteUrl(
      {
        url: 'https://www.thegazette.co.uk/notice/4651432',
        expectedKeywords: ['UnrelatedKeyword'],
      },
      breaker,
      {
        fetchImpl: async (url) => {
          if (String(url).endsWith('/data.json')) {
            return { ok: false, status: 500, text: async () => '' };
          }
          return {
            ok: true,
            status: 200,
            text: async () => '<html><body>Marriage Acts</body></html>',
          };
        },
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        sleepFn: async () => {},
      }
    );
    expect(kwMismatch.ok).toBe(false);
    expect(kwMismatch.error).toContain('did not match any expected subject keyword');
  });

  it('shards single-host queues (TNA / Gazette) evenly across shards without overlap or drops', () => {
    const tnaItems = Array.from({ length: 10 }, (_, idx) => ({
      recordId: `C${1000 + idx}`,
      item: { url: `https://discovery.nationalarchives.gov.uk/details/r/C${1000 + idx}` },
    }));
    const seen = new Set();
    const counts = [];
    for (let i = 1; i <= 4; i += 1) {
      const bucket = partitionSingleHostShard(tnaItems, { index: i, total: 4 });
      counts.push(bucket.length);
      for (const entry of bucket) {
        expect(seen.has(entry.recordId)).toBe(false);
        seen.add(entry.recordId);
      }
    }
    expect(seen.size).toBe(10);
    expect(counts).toEqual([3, 3, 2, 2]);
  });

  it('isolates HTTP 429 rate-limiting per host in runLiveLinkChecks and skips remaining URLs on that host without aborting other hosts', async () => {
    const fetchedUrls = [];
    const { passed, skipped, failed } = await runLiveLinkChecks({
      standardToCheck: [
        { url: 'https://throttled.example/1', hostname: 'throttled.example' },
        { url: 'https://throttled.example/2', hostname: 'throttled.example' },
        { url: 'https://throttled.example/3', hostname: 'throttled.example' },
        { url: 'https://healthy.example/ok', hostname: 'healthy.example' },
        { url: 'https://healthy.example/missing', hostname: 'healthy.example' },
      ],
      tnaToCheck: [],
      sourceArchiveRefsByUrl: new Map(),
      concurrency: 1,
      perHostConcurrency: 1,
      sleepFn: async () => {},
      probeOptions: {
        baseDelayMs: 0,
        sleepFn: async () => {},
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        fetchImpl: async (url) => {
          const target = String(url);
          fetchedUrls.push(target);
          if (target.includes('throttled.example')) {
            return { ok: false, status: 429, headers: new Headers() };
          }
          if (target.endsWith('/ok')) {
            return { ok: true, status: 200, headers: new Headers() };
          }
          return { ok: false, status: 404, headers: new Headers() };
        },
      },
    });

    expect(passed.map((p) => p.url)).toEqual(['https://healthy.example/ok']);
    expect(failed.map((f) => f.url)).toEqual(['https://healthy.example/missing']);
    expect(skipped.map((s) => s.url)).toEqual([
      'https://throttled.example/1',
      'https://throttled.example/2',
      'https://throttled.example/3',
    ]);
    // Third URL on throttled.example should be skipped without making a network request
    expect(fetchedUrls.some((u) => u.includes('throttled.example/3'))).toBe(false);
  });

  it('soft-skips allowlisted WAF 403/503 and transient archive timeouts/5xx while failing loudly on 404', async () => {
    const allowlistDomains = [
      { domain: 'waf.example', reason: 'Bot-blocked WAF', allowTransient: false },
      { domain: 'flaky.example', reason: 'Transient archive', allowTransient: true },
    ];
    const { passed, skipped, failed } = await runLiveLinkChecks({
      standardToCheck: [
        { url: 'https://waf.example/403', hostname: 'waf.example' },
        { url: 'https://waf.example/503', hostname: 'waf.example' },
        { url: 'https://waf.example/404', hostname: 'waf.example' },
        { url: 'https://flaky.example/500', hostname: 'flaky.example' },
        { url: 'https://flaky.example/timeout', hostname: 'flaky.example' },
        { url: 'https://flaky.example/404', hostname: 'flaky.example' },
      ],
      tnaToCheck: [],
      sourceArchiveRefsByUrl: new Map(),
      allowlistDomains,
      concurrency: 2,
      sleepFn: async () => {},
      probeOptions: {
        baseDelayMs: 0,
        sleepFn: async () => {},
        lookup: async () => [{ address: '1.1.1.1', family: 4 }],
        fetchImpl: async (url) => {
          const target = String(url);
          if (target.endsWith('/timeout')) throw new Error('fetch failed');
          const status = Number(target.split('/').pop());
          return { ok: false, status, headers: new Headers() };
        },
      },
    });

    expect(passed).toEqual([]);
    expect(skipped.map((s) => s.url).sort()).toEqual([
      'https://flaky.example/500',
      'https://flaky.example/timeout',
      'https://waf.example/403',
      'https://waf.example/503',
    ]);
    expect(failed.map((f) => f.url).sort()).toEqual([
      'https://flaky.example/404',
      'https://waf.example/404',
    ]);
  });

  it('excludes generated archiveSearchCoreIndex.json, archiveSearchResearchIndex.json, and sourceBacklinks shards from URL extraction', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-links-search-index-'));
    try {
      const dataDir = path.join(tmpDir, 'src', 'data');
      const backlinksDir = path.join(dataDir, 'sourceBacklinks');
      fs.mkdirSync(backlinksDir, { recursive: true });
      fs.writeFileSync(
        path.join(dataDir, 'sources.ts'),
        `export const SOURCES = { real: { url: 'https://www.theredhairedstokie.co.uk/the-real-article/' } };\n`,
        'utf8'
      );
      fs.writeFileSync(
        path.join(dataDir, 'archiveSearchCoreIndex.json'),
        JSON.stringify([
          { entries: [['id', 't', 's', 'https://www.theredhairedstokie.co.uk/the']] },
        ]),
        'utf8'
      );
      fs.writeFileSync(
        path.join(dataDir, 'archiveSearchResearchIndex.json'),
        JSON.stringify([
          {
            entries: [
              ['id', 't', 's', 'https://collection.sciencemuseumgroup.org.uk/objects/co8185602/st'],
            ],
          },
        ]),
        'utf8'
      );
      fs.writeFileSync(
        path.join(backlinksDir, 'b1.json'),
        JSON.stringify({ t: [{ id: 'https://example.org/from-backlink-shard' }] }),
        'utf8'
      );

      const collected = collectRepoExternalLinks(tmpDir);
      const urls = collected.externalLinks.map((l) => l.url);
      expect(urls).toContain('https://www.theredhairedstokie.co.uk/the-real-article/');
      expect(urls).not.toContain('https://www.theredhairedstokie.co.uk/the');
      expect(urls).not.toContain(
        'https://collection.sciencemuseumgroup.org.uk/objects/co8185602/st'
      );
      expect(urls).not.toContain('https://example.org/from-backlink-shard');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
