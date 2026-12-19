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
  probeGazetteUrl,
  probeTnaDiscoveryUrl,
  scanMarkdownDocument,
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
});
