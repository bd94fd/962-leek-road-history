// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { extractQuotedField, parseSourcesContent } from './provenance.mjs';

describe('scripts/lib/provenance.mjs', () => {
  it('extractQuotedField handles apostrophes, inner quotes, escaped quotes, and multiline formatting', () => {
    const blockDouble = `
      label: "St Mary's Church, Bucknall — 1891 Valuation",
      accessNote: "Copied from the rector's \\"parish\\" ledger",
      url:
        "https://example.org/record/1",
    `;
    expect(extractQuotedField(blockDouble, 'label')).toBe(
      "St Mary's Church, Bucknall — 1891 Valuation"
    );
    expect(extractQuotedField(blockDouble, 'accessNote')).toBe(
      'Copied from the rector\'s "parish" ledger'
    );
    expect(extractQuotedField(blockDouble, 'url')).toBe('https://example.org/record/1');

    const blockSingle = `
      label: 'Joiner\\'s Square & "Trent Terrace" Survey',
      archiveRef:
        'D4452/2/3/1/1',
    `;
    expect(extractQuotedField(blockSingle, 'label')).toBe(
      'Joiner\'s Square & "Trent Terrace" Survey'
    );
    expect(extractQuotedField(blockSingle, 'archiveRef')).toBe('D4452/2/3/1/1');

    expect(extractQuotedField(blockSingle, 'missingField')).toBeNull();
  });

  it('parseSourcesContent extracts label, url, accessNote, archiveRef, and sourceTier without truncation on apostrophes', () => {
    const sampleSources = `
export const SOURCES = {
  st_marys_bucknall_1891: {
    id: 'st_marys_bucknall_1891',
    label:
      "St Mary's Church, Bucknall — Sexton's Ledger (1891)",
    repository: "Staffordshire Record Office",
    sourceTier: 'primary',
    archiveRef: 'D3272/1/21/1/126',
    accessNote: "Holdings confirmed at Stafford; see rector's note.",
    url: 'https://discovery.nationalarchives.gov.uk/details/r/C4805086',
  },
  commons_2015_joiners_square: {
    id: 'commons_2015_joiners_square',
    label: 'Wikimedia Commons / Geograph 4520552 — Joiner\\'s Square (2015)',
    sourceTier: 'secondary',
    archiveRef: 'Geograph 4520552',
    url: 'https://commons.wikimedia.org/wiki/File:Joiner%27s_Square.jpg',
  },
};
`;

    const parsed = parseSourcesContent(sampleSources, 'src/data/sources.ts');
    expect(parsed.entries.size).toBe(2);

    expect(parsed.entries.get('st_marys_bucknall_1891')).toEqual({
      id: 'st_marys_bucknall_1891',
      url: 'https://discovery.nationalarchives.gov.uk/details/r/C4805086',
      label: "St Mary's Church, Bucknall — Sexton's Ledger (1891)",
      accessNote: "Holdings confirmed at Stafford; see rector's note.",
      archiveRef: 'D3272/1/21/1/126',
      sourceTier: 'primary',
      sourceLabel: 'src/data/sources.ts',
    });

    expect(parsed.entries.get('commons_2015_joiners_square')).toEqual({
      id: 'commons_2015_joiners_square',
      url: 'https://commons.wikimedia.org/wiki/File:Joiner%27s_Square.jpg',
      label: "Wikimedia Commons / Geograph 4520552 — Joiner's Square (2015)",
      accessNote: null,
      archiveRef: 'Geograph 4520552',
      sourceTier: 'secondary',
      sourceLabel: 'src/data/sources.ts',
    });
  });
});
