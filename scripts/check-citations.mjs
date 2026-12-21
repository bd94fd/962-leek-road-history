/**
 * Offline guardrail for `src/data/sourceArchives.json`.
 *
 * Proves that every source URL has either a Wayback snapshot timestamp or a
 * curated exemption, that every stored timestamp is a valid 14-digit capture,
 * and that the unverified backlog stays within its committed budget. Snapshot
 * URLs are rebuilt from those timestamps at render time. Runs inside
 * `npm run verify`; never touches the network.
 *
 * Usage:
 *   node scripts/check-citations.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { parseSourceFiles } from './lib/provenance.mjs';
import { findExemption, loadExemptions } from './lib/source-archive-exemptions.mjs';
import { isValidWaybackTimestamp } from './lib/wayback.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
export const ARCHIVES_PATH = path.join(ROOT, 'src', 'data', 'sourceArchives.json');

/**
 * Loads the source registry exactly as the application sees it.
 *
 * @param {string} [root]
 * @returns {Map<string, { id: string, url: string | null }>}
 */
export function loadRegistrySources(root = ROOT) {
  const parsed = parseSourceFiles([
    path.join(root, 'src', 'data', 'overviewSources.ts'),
    path.join(root, 'src', 'data', 'sources.ts'),
  ]);
  const sources = new Map();
  for (const entry of parsed.entries.values()) {
    sources.set(entry.id, { id: entry.id, url: entry.url ?? null });
  }
  return sources;
}

/**
 * Reads and parses `sourceArchives.json`.
 *
 * @param {string} [archivesPath]
 * @returns {{ version: number, pendingBudget: number, captured: Record<string, string>, exempt: Record<string, string> }}
 */
export function loadArchives(archivesPath = ARCHIVES_PATH) {
  const parsed = JSON.parse(fs.readFileSync(archivesPath, 'utf8'));
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Expected a JSON object with "captured" and "exempt" maps');
  }
  for (const key of ['captured', 'exempt']) {
    const map = parsed[key] ?? {};
    if (typeof map !== 'object' || Array.isArray(map)) {
      throw new Error(`Expected "${key}" to be a JSON object keyed by source id`);
    }
  }
  const version = Number(parsed.version);
  if (!Number.isInteger(version) || version < 1) {
    throw new Error('Expected "version" to be a positive integer');
  }
  const pendingBudget = Number(parsed.pendingBudget ?? 0);
  if (!Number.isInteger(pendingBudget) || pendingBudget < 0) {
    throw new Error('Expected "pendingBudget" to be a non-negative integer');
  }
  return {
    version,
    pendingBudget,
    captured: parsed.captured ?? {},
    exempt: parsed.exempt ?? {},
  };
}

/**
 * Applies every archive rule and returns human-readable failures plus counts.
 *
 * @param {{
 *   sources: Map<string, { id: string, url: string | null }>,
 *   archives: { pendingBudget?: number, entries: Record<string, { status: string, archivedUrl?: string, capturedAt?: string, reason?: string }> },
 *   exemptions: { hosts: Array<{ host: string, reason: string }>, sources: Array<{ id: string, reason: string }> },
 * }} input
 * @returns {{ errors: string[], counts: { total: number, withUrl: number, captured: number, exempt: number, pending: number } }}
 */
export function validateArchives({ sources, archives, exemptions }) {
  const errors = [];
  if (
    archives.version !== undefined &&
    (!Number.isInteger(archives.version) || archives.version < 1)
  ) {
    errors.push(`archives.version: expected a positive integer (got "${archives.version}")`);
  }
  const counts = {
    total: sources.size,
    withUrl: 0,
    captured: 0,
    exempt: 0,
    pending: 0,
  };

  for (const source of sources.values()) {
    if (source.url) counts.withUrl += 1;
  }

  for (const [id, timestamp] of Object.entries(archives.captured ?? {})) {
    const source = sources.get(id);
    if (!source) {
      errors.push(`${id}: captured entry references an unknown source id`);
      continue;
    }
    if (!source.url) {
      errors.push(`${id}: captured entry has no source URL to archive`);
      continue;
    }
    counts.captured += 1;
    if (!isValidWaybackTimestamp(timestamp)) {
      errors.push(`${id}: malformed snapshot timestamp "${timestamp}" (expected 14 digits)`);
    }
  }

  for (const [id, reason] of Object.entries(archives.exempt ?? {})) {
    const source = sources.get(id);
    if (!source) {
      errors.push(`${id}: exempt entry references an unknown source id`);
      continue;
    }
    counts.exempt += 1;
    if (typeof reason !== 'string' || !reason.trim()) {
      errors.push(`${id}: exempt entry must carry a non-empty reason`);
      continue;
    }
    if (!source.url) continue;
    if (!findExemption({ id: source.id, url: source.url }, exemptions)) {
      errors.push(`${id}: exempt entry is not backed by scripts/source-archive-exemptions.json`);
    }
  }

  for (const id of Object.keys(archives.captured ?? {})) {
    if (id in (archives.exempt ?? {})) {
      errors.push(`${id}: entry is both captured and exempt`);
    }
  }

  const pendingIds = [];
  for (const source of sources.values()) {
    if (archives.captured?.[source.id] || archives.exempt?.[source.id]) continue;
    if (!source.url) {
      errors.push(
        `${source.id}: source has no URL and no exemption — run npm run archive:citations`
      );
      continue;
    }
    pendingIds.push(source.id);
    counts.pending += 1;
  }

  const pendingBudget = Number(archives.pendingBudget ?? 0);
  if (pendingBudget === 0) {
    for (const id of pendingIds) {
      errors.push(`${id}: still pending — run npm run archive:citations to capture or exempt it`);
    }
  } else if (pendingIds.length > pendingBudget) {
    errors.push(
      `pending backlog grew to ${pendingIds.length}, above the committed pendingBudget of ${pendingBudget} ` +
        `(${pendingIds.slice(0, 5).join(', ')}${pendingIds.length > 5 ? ', …' : ''}) — run npm run archive:citations`
    );
  }

  return { errors, counts };
}

function main() {
  let sources;
  let archives;
  let exemptions;
  try {
    sources = loadRegistrySources(ROOT);
    archives = loadArchives(ARCHIVES_PATH);
    exemptions = loadExemptions();
  } catch (err) {
    console.error(`Citation archive check failed: ${err instanceof Error ? err.message : err}`);
    process.exit(1);
  }

  const { errors, counts } = validateArchives({ sources, archives, exemptions });
  if (errors.length > 0) {
    console.error(`Citation archive check failed with ${errors.length} error(s):`);
    for (const error of errors) {
      console.error(`  - ${error}`);
    }
    process.exit(1);
  }

  const pendingBudget = Number(archives.pendingBudget ?? 0);
  const pendingNote =
    counts.pending === 0
      ? '0 pending'
      : `${counts.pending} pending (within the committed pendingBudget of ${pendingBudget})`;
  console.log(
    `Citation archive check passed: ${counts.captured} captured, ${counts.exempt} exempt, ${pendingNote} across ${counts.total} sources (${counts.withUrl} with URLs).`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  main();
}
