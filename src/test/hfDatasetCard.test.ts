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
  it('emits a valid lowercase license_name slug and valid frontmatter for all 31 splits', async () => {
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
        audioNarrationScripts: 44,
        storyThemes: 6,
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

  it('verifyHfDatasetExport rejects malformed JSONL, quarantined IDs in README.md, and duplicate SHA256SUMS.txt entries', async () => {
    const crypto = await import('node:crypto');
    const fs = await import('node:fs');
    const os = await import('node:os');
    const path = await import('node:path');
    const verifyScriptPath = '../../scripts/verify-hf-dataset.mjs';
    const { verifyHfDatasetExport } = (await import(verifyScriptPath)) as {
      verifyHfDatasetExport: (options: { dir: string }) => { errors: string[] };
    };
    const secondaryLeads = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'secondaryLeads.json'), 'utf8')
    ) as { leads: Array<{ id: string }> };
    const quarantinedId = secondaryLeads.leads[0]?.id;
    expect(quarantinedId).toBeTruthy();

    const buildValidDir = () => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hf-verify-test-'));
      const checksumLines: string[] = [];
      for (const fileName of HF_EXPORT_SPLIT_FILES) {
        const content = '{"id":"ok"}\n';
        fs.writeFileSync(path.join(dir, fileName), content, 'utf8');
        const digest = crypto.createHash('sha256').update(content).digest('hex');
        checksumLines.push(`${digest}  ${fileName}`);
      }
      const readme = '# Dataset Card\n';
      fs.writeFileSync(path.join(dir, 'README.md'), readme, 'utf8');
      checksumLines.push(`${crypto.createHash('sha256').update(readme).digest('hex')}  README.md`);
      fs.writeFileSync(path.join(dir, 'SHA256SUMS.txt'), `${checksumLines.join('\n')}\n`, 'utf8');
      return dir;
    };

    // 1. Malformed JSONL
    const badJsonlDir = buildValidDir();
    try {
      fs.writeFileSync(path.join(badJsonlDir, HF_EXPORT_SPLIT_FILES[0]), '{"broken":\n', 'utf8');
      await expect(verifyHfDatasetExport({ dir: badJsonlDir })).rejects.toThrow(/Invalid JSON/);
    } finally {
      fs.rmSync(badJsonlDir, { recursive: true, force: true });
    }

    // 2. Quarantined ID leaked in README.md
    const badReadmeDir = buildValidDir();
    try {
      fs.writeFileSync(
        path.join(badReadmeDir, 'README.md'),
        `# Dataset\nLeaked \`${quarantinedId}\`\n`,
        'utf8'
      );
      await expect(verifyHfDatasetExport({ dir: badReadmeDir })).rejects.toThrow(
        /Quarantined secondaryLeads\.json ID/
      );
    } finally {
      fs.rmSync(badReadmeDir, { recursive: true, force: true });
    }

    // 2b. Unquoted quarantined ID leaked inside a JSONL prose field (e.g. notes/reason)
    const badUnquotedDir = buildValidDir();
    try {
      const leakedJsonl = `${JSON.stringify({ id: 'ok', notes: `See ${quarantinedId} for details` })}\n`;
      fs.writeFileSync(path.join(badUnquotedDir, HF_EXPORT_SPLIT_FILES[0]), leakedJsonl, 'utf8');
      await expect(verifyHfDatasetExport({ dir: badUnquotedDir })).rejects.toThrow(
        /Quarantined secondaryLeads\.json ID/
      );
    } finally {
      fs.rmSync(badUnquotedDir, { recursive: true, force: true });
    }

    // 3. Duplicate filename in SHA256SUMS.txt
    const dupSumDir = buildValidDir();
    try {
      const existing = fs.readFileSync(path.join(dupSumDir, 'SHA256SUMS.txt'), 'utf8');
      const firstLine = existing.split('\n')[0];
      fs.writeFileSync(path.join(dupSumDir, 'SHA256SUMS.txt'), `${existing}${firstLine}\n`, 'utf8');
      await expect(verifyHfDatasetExport({ dir: dupSumDir })).rejects.toThrow(
        /Duplicate SHA256SUMS\.txt entry/
      );
    } finally {
      fs.rmSync(dupSumDir, { recursive: true, force: true });
    }

    // 4. Rejects 0-row whitespace-only .jsonl file
    const emptyJsonlDir = buildValidDir();
    try {
      fs.writeFileSync(path.join(emptyJsonlDir, HF_EXPORT_SPLIT_FILES[0]), '   \n\n  \n', 'utf8');
      await expect(verifyHfDatasetExport({ dir: emptyJsonlDir })).rejects.toThrow(/found 0 rows/);
    } finally {
      fs.rmSync(emptyJsonlDir, { recursive: true, force: true });
    }

    // 5. Rejects symbolic links inside export directory
    const symlinkDir = buildValidDir();
    try {
      fs.symlinkSync(path.join(symlinkDir, 'README.md'), path.join(symlinkDir, 'sneaky-link.txt'));
      await expect(verifyHfDatasetExport({ dir: symlinkDir })).rejects.toThrow(
        /symbolic link detected/
      );
    } finally {
      fs.rmSync(symlinkDir, { recursive: true, force: true });
    }
  });
});
