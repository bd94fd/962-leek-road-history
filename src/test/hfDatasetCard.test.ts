// @vitest-environment node
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { HF_EXPORT_SPLIT_FILES } from '../data/hfDatasetMappers';

const REPO_ROOT = path.resolve(__dirname, '..', '..');

function extractFrontmatter(markdown: string): string {
  const match = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  if (!match) {
    throw new Error('Dataset Card is missing YAML frontmatter delimited by ---');
  }
  return match[1];
}

function unquoteYamlScalar(raw: string): string {
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function getYamlScalar(frontmatter: string, key: string): string | null {
  const regex = new RegExp(`^${key}:\\s*(.+)$`, 'm');
  const match = frontmatter.match(regex);
  return match ? unquoteYamlScalar(match[1]) : null;
}

function getYamlList(frontmatter: string, key: string): string[] {
  const lines = frontmatter.split(/\r?\n/);
  const startIdx = lines.findIndex((line) => new RegExp(`^${key}:\\s*$`).test(line));
  if (startIdx === -1) return [];
  const items: string[] = [];
  for (let i = startIdx + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^[a-z0-9_-]+:/i.test(line)) break;
    const itemMatch = line.match(/^\s+-\s+(.+)$/);
    if (itemMatch) {
      items.push(unquoteYamlScalar(itemMatch[1]));
    }
  }
  return items;
}

describe('Hugging Face Dataset Card YAML frontmatter', () => {
  it('emits a valid lowercase license_name slug and valid frontmatter for all 29 splits', async () => {
    const mod = (await import(
      pathToFileURL(path.join(REPO_ROOT, 'scripts', 'export-hf-dataset.mjs')).href
    )) as {
      buildDatasetCard: (args: {
        counts: Record<string, number>;
        residentSpan: string;
        licenseSummary: Array<{ license: string; count: number }>;
        exportedAt: string;
        boreholeMaxDistanceM?: number;
      }) => string;
    };

    const card = mod.buildDatasetCard({
      counts: {
        terraceLedger: 41,
        timeline: 101,
        residents: 9,
        sources: 2263,
        landmarks: 114,
        prices: 31,
        guidedTour: 12,
        imageManifest: 1271,
        localStories: 15,
        walkingAdventures: 3,
        archivalCatalogue: 234,
        excludedHomonyms: 3,
        archives: 8,
        followUpTasks: 4,
        bgsBoreholes: 69,
        statutoryHeritage: 30,
        comparisonPairs: 58,
        timelineSpatialLayers: 10,
        historicAerialViews: 6,
        videos: 20,
        walkthroughs: 27,
        mapLayers: 24,
        keyFacts: 12,
        auditCorrections: 8,
        audioManifest: 124,
        arcgisGeoJsonOverlays: 7,
        corridorHighlights: 8,
        localGlossaryTerms: 22,
        overviewContextItems: 5,
      },
      residentSpan: '1911–1983',
      licenseSummary: [{ license: 'CC BY-SA 2.0', count: 1271 }],
      exportedAt: '2026-12-17T00:00:00.000Z',
      boreholeMaxDistanceM: 1107,
    });

    expect(card).not.toContain('undefined');
    expect(card).not.toContain('within 300 m');
    expect(card).toContain('1,107 m');

    const frontmatter = extractFrontmatter(card);
    const prettyName = getYamlScalar(frontmatter, 'pretty_name');
    const license = getYamlScalar(frontmatter, 'license');
    const licenseName = getYamlScalar(frontmatter, 'license_name');
    const language = getYamlList(frontmatter, 'language');
    const taskCategories = getYamlList(frontmatter, 'task_categories');
    const tags = getYamlList(frontmatter, 'tags');

    expect(prettyName).toBeTruthy();
    expect(license).toBe('other');
    if (license === 'other') {
      expect(licenseName).toBeTruthy();
      expect(licenseName ?? '').toMatch(/^[a-z0-9-.]+$/);
    }
    expect(language.length).toBeGreaterThan(0);
    expect(taskCategories.length).toBeGreaterThan(0);
    expect(tags.length).toBeGreaterThan(0);

    const configNames = [...frontmatter.matchAll(/^\s+-\s+config_name:\s*(\S+)\s*$/gm)].map(
      (m) => m[1]
    );
    const configPaths = [...frontmatter.matchAll(/^\s+path:\s*(\S+)\s*$/gm)].map((m) => m[1]);

    expect(configNames).toHaveLength(HF_EXPORT_SPLIT_FILES.length);
    expect(configPaths).toEqual([...HF_EXPORT_SPLIT_FILES]);
    expect(configNames).toEqual(
      HF_EXPORT_SPLIT_FILES.map((splitFile) => splitFile.replace(/\.jsonl$/, ''))
    );

    // Human-readable licensing breakdown remains intact in the README body
    expect(card).toContain('## Licensing');
    expect(card).toContain('CC BY 4.0');
    expect(card).toContain('| Image Manifest Licence | Rows |');
  });
});
