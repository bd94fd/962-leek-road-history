import fs from 'node:fs';
import path from 'node:path';
import {
  checkHomonymExclusion,
  DISALLOWED_DOMAIN_REGEX,
  DISALLOWED_DOMAINS,
  EXCLUDED_HOMONYM_REGEX,
  EXCLUDED_TNA_ID_REGEX,
  EXCLUDED_TNA_IDS,
  HOMONYM_EXCLUSIONS,
  isExcludedTnaId,
  isModernPersonalBankruptcy,
} from './ingestion-gate.mjs';

const SOURCE_SHARD_FILENAMES = ['sourcesCore.ts', 'sourcesNational.ts', 'sourcesMedia.ts'];

/**
 * Reads a TypeScript source registry file from disk. When given `src/data/sources.ts`
 * and its sibling domain shard files exist, concatenates all shard contents so
 * offline validators and link checkers inspect the complete registry seamlessly.
 *
 * @param {string} filePath
 * @returns {string}
 */
export function readSourcesRegistryContent(filePath) {
  const baseContent = fs.readFileSync(filePath, 'utf8');
  if (path.basename(filePath) !== 'sources.ts') {
    return baseContent;
  }
  const dir = path.dirname(filePath);
  const parts = [baseContent];
  for (const shardName of SOURCE_SHARD_FILENAMES) {
    const shardPath = path.join(dir, shardName);
    if (fs.existsSync(shardPath)) {
      parts.push(fs.readFileSync(shardPath, 'utf8'));
    }
  }
  return parts.join('\n');
}

export {
  checkHomonymExclusion,
  DISALLOWED_DOMAIN_REGEX,
  DISALLOWED_DOMAINS,
  EXCLUDED_TNA_ID_REGEX,
  EXCLUDED_TNA_IDS,
  HOMONYM_EXCLUSIONS,
  isExcludedTnaId,
  isModernPersonalBankruptcy,
};

/**
 * Canonical homonym exclusion pattern covering Norton Green / Ball Lane (ST6 8PE).
 */
export const EXCLUDED_HOMONYM_RE = EXCLUDED_HOMONYM_REGEX;

/**
 * Returns true if a hostname matches any disallowed secondary domain or subdomain.
 *
 * @param {string} hostname
 * @returns {boolean}
 */
export function isDisallowedHostname(hostname) {
  const lower = String(hostname ?? '').toLowerCase();
  return DISALLOWED_DOMAINS.some((blocked) => lower === blocked || lower.endsWith(`.${blocked}`));
}

/**
 * Builds a global case-insensitive URL regex matching all DISALLOWED_DOMAINS.
 *
 * @returns {RegExp}
 */
export function createDisallowedDomainUrlRegex() {
  const escaped = DISALLOWED_DOMAINS.map((d) => d.replace(/\./g, '\\.')).join('|');
  return new RegExp(`\\bhttps?:\\/\\/(?:[a-z0-9-]+\\.)*(?:${escaped})\\b`, 'gi');
}

/**
 * Extracts a quoted TypeScript string property value from an object literal block,
 * supporting paired single/double quotes, inner apostrophes/quotes, escaped quotes,
 * and line breaks after the colon.
 *
 * @param {string} block
 * @param {string} fieldName
 * @returns {string | null}
 */
const QUOTED_FIELD_REGEX_CACHE = new Map();

export function extractQuotedField(block, fieldName) {
  let regex = QUOTED_FIELD_REGEX_CACHE.get(fieldName);
  if (!regex) {
    regex = new RegExp(
      `\\b${fieldName}\\s*:\\s*(?:'((?:\\\\.|[^'\\\\])*)'|"((?:\\\\.|[^"\\\\])*)")`
    );
    QUOTED_FIELD_REGEX_CACHE.set(fieldName, regex);
  }
  const match = block.match(regex);
  if (!match) return null;
  const raw = match[1] ?? match[2] ?? '';
  return raw
    .replace(/\\'/g, "'")
    .replace(/\\"/g, '"')
    .replace(/\\n/g, '\n')
    .replace(/\\t/g, '\t')
    .replace(/\\\\/g, '\\')
    .trim();
}

/**
 * Parses a TypeScript source registry file (`src/data/sources.ts` or
 * `src/data/overviewSources.ts`) into defined SourceId keys and per-entry
 * metadata (`label`, `url`, `accessNote`, `archiveRef`, `sourceTier`).
 *
 * @param {string} content
 * @param {string} [sourceLabel]
 */
export function parseSourcesContent(content, sourceLabel = 'src/data/sources.ts') {
  const definedSourceIds = new Set();
  const duplicateIds = [];
  const entries = new Map();
  const idsByUrl = new Map();
  const archiveRefsByUrl = new Map();

  const blocks = String(content).split(/\n {2}(?=[a-z0-9_]+:\s*\{)/);
  for (const block of blocks.slice(1)) {
    const idMatch = block.match(/^([a-z0-9_]+)\s*:/);
    if (!idMatch) continue;
    const id = idMatch[1];
    if (definedSourceIds.has(id)) {
      duplicateIds.push({
        id,
        firstSource: entries.get(id)?.sourceLabel ?? sourceLabel,
        duplicateSource: sourceLabel,
      });
    }
    definedSourceIds.add(id);

    const label = extractQuotedField(block, 'label');
    const url = extractQuotedField(block, 'url');
    const accessNote = extractQuotedField(block, 'accessNote');
    const archiveRef = extractQuotedField(block, 'archiveRef');
    const rawTier = extractQuotedField(block, 'sourceTier');
    const sourceTier =
      rawTier === 'primary' || rawTier === 'official' || rawTier === 'secondary' ? rawTier : null;

    entries.set(id, { id, label, url, accessNote, archiveRef, sourceTier, sourceLabel });

    if (url) {
      const existingIds = idsByUrl.get(url) ?? [];
      existingIds.push(id);
      idsByUrl.set(url, existingIds);

      if (archiveRef) {
        const existingRefs = archiveRefsByUrl.get(url) ?? [];
        existingRefs.push(archiveRef);
        archiveRefsByUrl.set(url, existingRefs);
      }
    }
  }

  return {
    definedSourceIds,
    duplicateIds,
    entries,
    idsByUrl,
    archiveRefsByUrl,
  };
}

function expandSourceFileSpecs(fileSpecs) {
  const expanded = [];
  for (const spec of fileSpecs) {
    const filePath = typeof spec === 'string' ? spec : spec.path;
    const label = typeof spec === 'string' ? spec : (spec.label ?? spec.path);
    expanded.push({ path: filePath, label });
    if (path.basename(filePath) === 'sources.ts') {
      const dir = path.dirname(filePath);
      const labelDir = path.posix.dirname(String(label).replace(/\\/g, '/'));
      for (const shardName of SOURCE_SHARD_FILENAMES) {
        const shardPath = path.join(dir, shardName);
        if (fs.existsSync(shardPath)) {
          const shardLabel = labelDir && labelDir !== '.' ? `${labelDir}/${shardName}` : shardPath;
          expanded.push({ path: shardPath, label: shardLabel });
        }
      }
    }
  }
  return expanded;
}

/**
 * Reads and merges multiple TypeScript source registry files (e.g.,
 * `src/data/overviewSources.ts` and `src/data/sources.ts` plus its sibling
 * shards), tracking any intra-file or cross-shard duplicate SourceId keys.
 *
 * @param {Array<string | { path: string, label?: string }>} fileSpecs
 */
export function parseSourceFiles(fileSpecs) {
  const definedSourceIds = new Set();
  const duplicateIds = [];
  const entries = new Map();
  const idsByUrl = new Map();
  const archiveRefsByUrl = new Map();

  for (const { path: filePath, label } of expandSourceFileSpecs(fileSpecs)) {
    if (!fs.existsSync(filePath)) continue;

    const parsed = parseSourcesContent(fs.readFileSync(filePath, 'utf8'), label);
    for (const intraDup of parsed.duplicateIds) {
      duplicateIds.push(intraDup);
    }
    for (const [id, meta] of parsed.entries.entries()) {
      if (definedSourceIds.has(id)) {
        duplicateIds.push({
          id,
          firstSource: entries.get(id)?.sourceLabel,
          duplicateSource: label,
        });
      }
      definedSourceIds.add(id);
      entries.set(id, meta);

      if (meta.url) {
        const existingIds = idsByUrl.get(meta.url) ?? [];
        existingIds.push(id);
        idsByUrl.set(meta.url, existingIds);

        if (meta.archiveRef) {
          const existingRefs = archiveRefsByUrl.get(meta.url) ?? [];
          existingRefs.push(meta.archiveRef);
          archiveRefsByUrl.set(meta.url, existingRefs);
        }
      }
    }
  }

  return {
    definedSourceIds,
    duplicateIds,
    entries,
    idsByUrl,
    archiveRefsByUrl,
  };
}
