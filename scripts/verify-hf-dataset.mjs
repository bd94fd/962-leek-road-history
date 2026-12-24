/**
 * Offline verifier for the exported Hugging Face structured dataset (`dist/hf-dataset/`).
 *
 * Enforces all four publishing safety gates using `HF_EXPORT_ALLOWED_FILES` from
 * `src/data/hfDatasetMappers.ts` inside the checked-out commit:
 *   1. Zero forbidden image, audio, or PDF binary files anywhere under the export directory.
 *   2. Zero quarantined `src/data/secondaryLeads.json` IDs leaked into exported `.jsonl` files.
 *   3. Exact allowlist parity: every file in `HF_EXPORT_ALLOWED_FILES` exists and is non-empty,
 *      and zero extra or nested files exist outside `HF_EXPORT_ALLOWED_FILES`.
 *   4. Valid `SHA256SUMS.txt` covering every allowlisted file except `SHA256SUMS.txt` itself.
 *
 * When `GITHUB_OUTPUT` is set in the environment, appends `summary_files=...` with
 * backticked file names from `HF_EXPORT_ALLOWED_FILES` for workflow job summaries.
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadTsModule } from './generate-storytelling-indexes.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DEFAULT_EXPORT_DIR = path.join(ROOT, 'dist', 'hf-dataset');
const SECONDARY_LEADS_PATH = path.join(ROOT, 'src', 'data', 'secondaryLeads.json');

const FORBIDDEN_BINARY_EXTENSIONS = new Set([
  '.jpg',
  '.jpeg',
  '.png',
  '.webp',
  '.avif',
  '.gif',
  '.svg',
  '.mp3',
  '.wav',
  '.ogg',
  '.pdf',
]);

function walkRelativePosixFiles(baseDir, currentDir = baseDir, acc = []) {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    const rel = path.relative(baseDir, fullPath).split(path.sep).join('/');
    if (entry.isSymbolicLink()) {
      throw new Error(`Refusing to publish: symbolic link detected in ${baseDir}: ${rel}`);
    }
    if (entry.isDirectory()) {
      walkRelativePosixFiles(baseDir, fullPath, acc);
    } else if (entry.isFile()) {
      acc.push(rel);
    }
  }
  return acc;
}

function sha256File(filePath) {
  const hash = crypto.createHash('sha256');
  hash.update(fs.readFileSync(filePath));
  return hash.digest('hex');
}

export async function verifyHfDatasetExport(options = {}) {
  const exportDir = path.resolve(options.dir ?? DEFAULT_EXPORT_DIR);
  const secondaryLeadsPath = path.resolve(options.secondaryLeadsPath ?? SECONDARY_LEADS_PATH);
  const githubOutputPath = options.githubOutputPath ?? process.env.GITHUB_OUTPUT ?? '';

  if (!fs.existsSync(exportDir) || !fs.statSync(exportDir).isDirectory()) {
    throw new Error(`Export directory does not exist: ${exportDir}`);
  }

  const mappersMod = await loadTsModule(path.join(ROOT, 'src', 'data', 'hfDatasetMappers.ts'));
  const allowedFiles = [...mappersMod.HF_EXPORT_ALLOWED_FILES];
  const allowedSet = new Set(allowedFiles);

  const allFiles = walkRelativePosixFiles(exportDir).sort();

  // Gate 1: Reject forbidden binary extensions anywhere under exportDir
  const forbiddenBinaries = allFiles.filter((rel) =>
    FORBIDDEN_BINARY_EXTENSIONS.has(path.extname(rel).toLowerCase())
  );
  if (forbiddenBinaries.length > 0) {
    throw new Error(
      `Refusing to publish: forbidden binary file(s) detected in ${exportDir}: ${forbiddenBinaries.join(', ')}`
    );
  }

  // Gate 2: Validate JSONL row syntax and reject quarantined secondaryLeads.json IDs across all allowlisted text files
  const leadsJson = JSON.parse(fs.readFileSync(secondaryLeadsPath, 'utf8'));
  const leadIds = (leadsJson.leads ?? []).map((lead) => lead.id).filter(Boolean);
  for (const rel of allFiles) {
    const text = fs.readFileSync(path.join(exportDir, rel), 'utf8');
    if (rel.endsWith('.jsonl')) {
      const lines = text.split(/\r?\n/);
      let rowCount = 0;
      for (let i = 0; i < lines.length; i += 1) {
        const trimmed = lines[i].trim();
        if (!trimmed) continue;
        let parsed;
        try {
          parsed = JSON.parse(trimmed);
        } catch (err) {
          throw new Error(
            `Invalid JSON in ${rel} at line ${i + 1}: ${err instanceof Error ? err.message : String(err)}`
          );
        }
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          throw new Error(`Expected JSON object row in ${rel} at line ${i + 1}`);
        }
        rowCount += 1;
      }
      if (rowCount === 0) {
        throw new Error(`Expected at least one JSON object row in ${rel}, found 0 rows`);
      }
    }
    if (allowedSet.has(rel)) {
      for (const id of leadIds) {
        const escapedId = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const boundaryRe = new RegExp(`(?<![A-Za-z0-9_-])${escapedId}(?![A-Za-z0-9_-])`);
        if (boundaryRe.test(text)) {
          throw new Error(`Quarantined secondaryLeads.json ID "${id}" leaked into ${rel}`);
        }
      }
    }
  }

  // Gate 3: Exact allowlist parity (all required files present & non-empty; zero unexpected files)
  for (const required of allowedFiles) {
    const fullPath = path.join(exportDir, required);
    if (!fs.existsSync(fullPath) || fs.statSync(fullPath).size === 0) {
      throw new Error(`Expected exported file missing or empty: ${required}`);
    }
  }
  for (const rel of allFiles) {
    if (!allowedSet.has(rel)) {
      throw new Error(`Refusing to publish: unexpected file outside allowlist: ${rel}`);
    }
  }

  // Gate 4: Verify SHA256SUMS.txt covers every allowlisted file except SHA256SUMS.txt
  const checksumPath = path.join(exportDir, 'SHA256SUMS.txt');
  const checksumLines = fs
    .readFileSync(checksumPath, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const expectedChecksumTargets = allowedFiles.filter((f) => f !== 'SHA256SUMS.txt');
  const parsedChecksums = new Map();
  for (const line of checksumLines) {
    const match = line.match(/^([0-9a-f]{64})\s+\*?(.+)$/i);
    if (!match) {
      throw new Error(`Malformed SHA256SUMS.txt line: ${line}`);
    }
    const targetName = match[2].trim();
    if (parsedChecksums.has(targetName)) {
      throw new Error(`Duplicate SHA256SUMS.txt entry for ${targetName}`);
    }
    parsedChecksums.set(targetName, match[1].toLowerCase());
  }

  for (const target of expectedChecksumTargets) {
    const expectedDigest = parsedChecksums.get(target);
    if (!expectedDigest) {
      throw new Error(`SHA256SUMS.txt is missing checksum entry for ${target}`);
    }
    const actualDigest = sha256File(path.join(exportDir, target));
    if (actualDigest !== expectedDigest) {
      throw new Error(
        `SHA-256 mismatch for ${target}: expected ${expectedDigest}, got ${actualDigest}`
      );
    }
  }
  if (parsedChecksums.size !== expectedChecksumTargets.length) {
    throw new Error(
      `SHA256SUMS.txt contains ${parsedChecksums.size} entries, expected ${expectedChecksumTargets.length}`
    );
  }

  const summaryFiles = allowedFiles.map((f) => `\`${f}\``).join(', ');
  if (githubOutputPath) {
    fs.appendFileSync(githubOutputPath, `summary_files=${summaryFiles}\n`, 'utf8');
  }

  return {
    exportDir,
    allowedFiles,
    leadCountChecked: leadIds.length,
    summaryFiles,
  };
}

function parseCliArgs(argv) {
  let dir = DEFAULT_EXPORT_DIR;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dir') {
      const next = argv[i + 1];
      if (!next) throw new Error('Missing value for --dir');
      dir = next;
      i += 1;
    } else if (arg === '--help' || arg === '-h') {
      console.log(`Usage: node scripts/verify-hf-dataset.mjs [--dir <path>]

Verifies an exported Hugging Face dataset directory against HF_EXPORT_ALLOWED_FILES
from src/data/hfDatasetMappers.ts (binary exclusion, secondaryLeads quarantine,
exact allowlist parity, and SHA-256 checksums).`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return { dir };
}

const isCliEntry =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(import.meta.filename);

if (isCliEntry) {
  try {
    const { dir } = parseCliArgs(process.argv.slice(2));
    const result = await verifyHfDatasetExport({ dir });
    console.log(
      `Quarantine check passed: 0 of ${result.leadCountChecked} secondaryLeads.json IDs found in ${result.exportDir}.`
    );
    console.log(
      `Safety check passed: ${result.exportDir} contains only the ${result.allowedFiles.length} allowlisted structured text files, verified SHA-256 checksums, and no image/audio/PDF binaries.`
    );
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
