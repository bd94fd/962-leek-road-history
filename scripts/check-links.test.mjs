// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  extractMarkdownHeadings,
  findUnusedAllowlistDomains,
  scanMarkdownDocument,
} from './check-links.mjs';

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
});
