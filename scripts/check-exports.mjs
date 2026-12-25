/**
 * Static export boundary check for `src/**` and `scripts/lib/**`.
 *
 * Ensures every runtime value export in production `src/` and `scripts/lib/`
 * modules has at least one non-test production caller (in `src/`, `scripts/`,
 * or `vite.config.ts`), preventing dead or test-only exports from silently
 * re-accumulating.
 *
 * Type-only exports (`export type`, `export interface`, `export { type Foo }`)
 * are ignored because they are erased at build time.
 *
 * Usage:
 *   node scripts/check-exports.mjs
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const SCRIPTS_DIR = path.join(ROOT, 'scripts');

const IGNORED_SRC_FILES = new Set(['src/main.tsx', 'src/vite-env.d.ts']);

/**
 * Explicit allowlist for exports intentionally retained outside static import analysis:
 * - Constants validated via regex or loaded at build time by scripts using `loadTsModule`
 * Key format: `<posix-relative-path>:<exportName>`
 */
const ALLOWED_UNUSED_EXPORTS = new Set([
  // Referenced by scripts/validate-archive.mjs parity checks
  'src/data/comparisonFileMatchIndex.ts:COMPARISON_FILE_MATCH_BY_FILE',
  'src/data/comparisonPairsIndex.ts:COMPARISON_PAIR_ID_BY_LANDMARK',
  'src/data/comparisonPairsIndex.ts:COMPARISON_PAIR_IDS_BY_LANDMARK',
  'src/data/comparisonPairsIndex.ts:COMPARISON_PAIR_SHORT_LABELS',
  // Validated via regex parity checks in scripts/check-assets.mjs
  'src/data/overviewData.ts:GALLERY_COUNT',
  'src/data/overviewData.ts:HERO_FILE',
  // Consumed at build time by scripts/generate-storytelling-indexes.mjs & validate-archive.mjs (via loadTsModule)
  'src/data/deriveHistory.ts:ARCHIVAL_DATASET',
  'src/data/deriveHistory.ts:deriveBayNumberingBridge',
  'src/data/deriveHistory.ts:deriveChecklist',
  'src/data/deriveHistory.ts:deriveFollowUpTasks',
  'src/data/deriveHistory.ts:deriveModernResidents',
  'src/data/deriveHistory.ts:deriveResidents',
  'src/data/deriveHistory.ts:deriveUnconfirmedLeads',
  'src/utils/archiveSearchBuilder.ts:buildArchiveSearchArtifacts',
  'src/utils/sourceBacklinks.ts:getSourceBacklinkIndex',
  // Dynamically imported on demand by CitationList.tsx when collapsed source IDs lack inline tiers
  'src/data/sourceTierIndex.ts:getSourceTierById',
  // Retained public helpers after sharded plate and in-place map marker migrations
  'src/data/timelinePlatesShards/index.ts:loadAllTimelinePlates',
  'src/data/timelineSpatialPlatesIndex.ts:TIMELINE_SPATIAL_PLATES_BY_FILE',
  'src/data/timelineSpatialPlatesIndex.ts:resolveTimelineSpatialPlates',
  'src/hooks/useLeafletClusteredPins.ts:renderClusteredLeafletPins',
  // Diagnostic/test helpers for batched esbuild TS module loader
  'scripts/lib/ts-module-loader.mjs:getTsModuleLoaderTempDir',
  'scripts/lib/ts-module-loader.mjs:resetTsModuleLoaderCache',
  // Public audio provider/helpers retained for backwards compatibility with existing test suites
  // after migrating production callers (including StoryReaderModal) to AudioTourShellProvider
  'src/contexts/AudioTourContext.tsx:AudioTourProvider',
  'src/contexts/AudioTourContext.tsx:buildStorySpeechSegments',
  'src/contexts/AudioTourContext.tsx:useAudioTour',
  // Retained gallery resolver utility covered by evidenceLinks.test.ts and wave27Performance.test.tsx
  'src/data/evidenceLinks.ts:resolveEvidenceItems',
  // Public Node-side helper symmetric with src/utils/imageVariantHydration.ts, covered by unit tests
  'scripts/lib/image-variant-hydration.mjs:hydrateImageVariant',
  // Public SSRF IP-classification primitive covered by securityHardening.test.ts
  'scripts/lib/outbound-url-guard.mjs:isPrivateOrReservedIp',
  // Asset-sync primitives covered directly by scripts/lib/asset-sync.test.mjs
  'scripts/lib/asset-sync.mjs:ASSET_SYNC_USER_AGENT',
  'scripts/lib/asset-sync.mjs:DEFAULT_MAX_RETRY_DELAY_MS',
  'scripts/lib/asset-sync.mjs:REDIRECT_STATUSES',
  'scripts/lib/asset-sync.mjs:mergeAndWriteImageManifest',
  'scripts/lib/asset-sync.mjs:parseRetryAfterMs',
  'scripts/lib/asset-sync.mjs:sleep',
  'scripts/lib/asset-sync.mjs:validateAndNormalizeImageBuffer',
  // Geodesic helper exported alongside validateComparisonPairsGeoProximity
  'scripts/lib/comparison-geo.mjs:haversineMeters',
  // Public Firecrawl barrel facade re-exports consumed by tests and research tooling
  'scripts/lib/firecrawl/index.mjs:CircuitBreakerOpenError',
  'scripts/lib/firecrawl/index.mjs:DEFAULT_CORRIDOR_EXTRACT_PROMPT',
  'scripts/lib/firecrawl/index.mjs:DEFAULT_CORRIDOR_EXTRACT_SCHEMA',
  'scripts/lib/firecrawl/index.mjs:DEFAULT_FIRECRAWL_API_BASE_URL',
  'scripts/lib/firecrawl/index.mjs:DEFAULT_FIRECRAWL_TIMEOUT_MS',
  'scripts/lib/firecrawl/index.mjs:QuotaError',
  'scripts/lib/firecrawl/index.mjs:UpstreamScrapeError',
  'scripts/lib/firecrawl/index.mjs:buildFirecrawlDraft',
  'scripts/lib/firecrawl/index.mjs:buildSecondaryLeadDraft',
  'scripts/lib/firecrawl/index.mjs:createSlotPool',
  'scripts/lib/firecrawl/index.mjs:formatStructuredExtraction',
  'scripts/lib/firecrawl/index.mjs:inferRepositoryCode',
  // Public provenance barrel facade re-exports from scripts/lib/ingestion-gate.mjs
  'scripts/lib/provenance.mjs:DISALLOWED_DOMAINS',
  'scripts/lib/provenance.mjs:EXCLUDED_TNA_IDS',
  'scripts/lib/provenance.mjs:EXCLUDED_TNA_ID_REGEX',
  'scripts/lib/provenance.mjs:HOMONYM_EXCLUSIONS',
  'scripts/lib/provenance.mjs:checkHomonymExclusion',
  // Retained spatial export serializers covered by spatialExport.test.ts after removing public map export clutter
  'src/utils/spatialExport.ts:serializeLandmarksToGeoJson',
  'src/utils/spatialExport.ts:serializeLandmarksToGpx',
  'src/utils/spatialExport.ts:serializeLandmarksToKml',
  'src/utils/spatialExport.ts:serializeWalkthroughToGeoJson',
  'src/utils/spatialExport.ts:serializeWalkthroughToGpx',
  'src/utils/spatialExport.ts:serializeWalkthroughToKml',
  // Retained public lookup helpers covered by existing test suites after migrating HistoricMapTab to localStoriesIndex.ts
  'src/data/localStories.ts:getStoriesForAdventure',
  'src/data/localStories.ts:getStoriesForLandmark',
  'src/data/localStories.ts:getStoryForLandmark',
]);

function toPosixRel(absPath) {
  return path.relative(ROOT, absPath).split(path.sep).join('/');
}

function isTestFile(relPath) {
  return (
    relPath.startsWith('src/test/') ||
    /\.test\.[cm]?[jt]sx?$/.test(relPath) ||
    /\.testUtils\.[cm]?[jt]sx?$/.test(relPath) ||
    /-test-helpers\.[cm]?[jt]sx?$/.test(relPath) ||
    /\.spec\.[cm]?[jt]sx?$/.test(relPath)
  );
}

function walkFiles(dir, extensions) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'dist') {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, extensions));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

const STRIP_COMMENTS_RE =
  /'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)/g;

/**
 * Strips JS/TS comments while preserving string and template literals so
 * `https://` and regexes inside strings are not misparsed.
 */
export function stripComments(source) {
  return source.replace(STRIP_COMMENTS_RE, (match) => {
    if (match.startsWith('//')) return '';
    if (match.startsWith('/*')) return match.replace(/[^\n]/g, '');
    return match;
  });
}

function createCheckCaches(knownFilesSet = null) {
  return {
    strippedSourceByPath: new Map(),
    importTargetByKey: new Map(),
    isFileByPath: new Map(),
    knownFilesSet,
  };
}

function isExistingFile(candidatePath, caches) {
  if (caches?.knownFilesSet?.has(candidatePath)) return true;
  const cached = caches?.isFileByPath.get(candidatePath);
  if (cached !== undefined) return cached;
  let result = false;
  try {
    result = fs.statSync(candidatePath).isFile();
  } catch {
    result = false;
  }
  caches?.isFileByPath.set(candidatePath, result);
  return result;
}

export function getStrippedSource(absPath, caches = null) {
  const cached = caches?.strippedSourceByPath.get(absPath);
  if (cached !== undefined) return cached;
  const cleaned = stripComments(fs.readFileSync(absPath, 'utf8'));
  caches?.strippedSourceByPath.set(absPath, cleaned);
  return cleaned;
}

export function resolveImportTarget(fromFileAbs, specifier, caches = null) {
  if (!specifier.startsWith('.')) return null;
  const fromDir = path.dirname(fromFileAbs);
  const cacheKey = `${fromDir}\0${specifier}`;
  if (caches?.importTargetByKey.has(cacheKey)) {
    return caches.importTargetByKey.get(cacheKey);
  }
  const base = path.resolve(fromDir, specifier);
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.mjs`,
    `${base}.js`,
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
  ];
  let resolved = null;
  for (const candidate of candidates) {
    if (isExistingFile(candidate, caches)) {
      resolved = toPosixRel(candidate);
      break;
    }
  }
  caches?.importTargetByKey.set(cacheKey, resolved);
  return resolved;
}

function parseNamedSpecifiers(braceBody, pickLocal = false) {
  const names = [];
  for (const rawPart of braceBody.split(',')) {
    const part = rawPart.trim();
    if (!part) continue;
    // Skip inline type-only specifiers: `type Foo` or `type Foo as Bar`
    if (/^type\s+/.test(part)) continue;
    const asMatch = part.match(/^([A-Za-z_$][\w$]*)\s+as\s+([A-Za-z_$][\w$]*)$/);
    if (asMatch) {
      names.push(pickLocal ? asMatch[1] : asMatch[2]);
    } else if (/^[A-Za-z_$][\w$]*$/.test(part)) {
      names.push(part);
    }
  }
  return names;
}

export function collectRuntimeExports(absPath, caches = null) {
  const cleaned = getStrippedSource(absPath, caches);
  const exportedNames = new Set();

  // export [async] function|const|let|var|class|enum NAME
  const declRe =
    /(?:^|\n)\s*export\s+(?:async\s+)?(?:function|const|let|var|class|enum)\s+([A-Za-z_$][\w$]*)\b/g;
  for (const match of cleaned.matchAll(declRe)) {
    exportedNames.add(match[1]);
  }

  // export { a, b as c } [from '...'] (excluding `export type { ... }`)
  const namedExportRe = /(?:^|\n)\s*export\s+(?!type\b)\{([^}]+)\}/g;
  for (const match of cleaned.matchAll(namedExportRe)) {
    for (const name of parseNamedSpecifiers(match[1], false)) {
      exportedNames.add(name);
    }
  }

  return exportedNames;
}

function parseDestructuredBindings(braceBody) {
  const names = [];
  let depth = 0;
  let start = 0;
  const parts = [];
  for (let i = 0; i < braceBody.length; i += 1) {
    const ch = braceBody[i];
    if (ch === '{' || ch === '[' || ch === '(') depth += 1;
    else if (ch === '}' || ch === ']' || ch === ')') depth -= 1;
    else if (ch === ',' && depth === 0) {
      parts.push(braceBody.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(braceBody.slice(start));
  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part || part.startsWith('...')) continue;
    const propMatch = part.match(/^([A-Za-z_$][\w$]*)\b/);
    if (propMatch) {
      names.push(propMatch[1]);
    }
  }
  return names;
}

function findMatchingClose(str, openIdx, openChar, closeChar) {
  let depth = 0;
  for (let i = openIdx; i < str.length; i += 1) {
    const ch = str[i];
    if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitTopLevelCommas(str) {
  const items = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < str.length; i += 1) {
    const ch = str[i];
    if (ch === '{' || ch === '[' || ch === '(') depth += 1;
    else if (ch === '}' || ch === ']' || ch === ')') depth -= 1;
    else if (ch === ',' && depth === 0) {
      items.push(str.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = str.slice(start).trim();
  if (tail) items.push(tail);
  return items;
}

function markIdentifierMembers(source, varName, targetRel, markUsed) {
  const memberRe = new RegExp(`\\b${varName}\\s*\\??\\.\\s*([A-Za-z_$][\\w$]*)\\b`, 'g');
  for (const m of source.matchAll(memberRe)) {
    markUsed(targetRel, m[1]);
  }
}

function resolveDynamicExprTarget(expr, absPath, caches) {
  const dynMatch = expr.match(/\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/);
  if (dynMatch) {
    return resolveImportTarget(absPath, dynMatch[1], caches);
  }
  const tsMatch = expr.match(/loadTsModule\s*\(\s*path\.join\s*\(\s*ROOT\s*,([^)]+)\)\s*\)/);
  if (tsMatch) {
    const segments = [...tsMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
    if (segments.length > 0) {
      const targetAbs = path.join(ROOT, ...segments);
      if (isExistingFile(targetAbs, caches)) {
        return toPosixRel(targetAbs);
      }
    }
  }
  return null;
}

function applyBindingToTarget(binding, targetRel, searchScope, markUsed) {
  const trimmed = binding.trim();
  if (!trimmed) return;
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    for (const name of parseDestructuredBindings(trimmed.slice(1, -1))) {
      markUsed(targetRel, name);
    }
    return;
  }
  const identMatch = trimmed.match(/^([A-Za-z_$][\w$]*)$/);
  if (identMatch) {
    markIdentifierMembers(searchScope, identMatch[1], targetRel, markUsed);
  }
}

export function collectImports(absPath, usedByFile, wildcardFiles, caches = null) {
  const cleaned = getStrippedSource(absPath, caches);

  const markUsed = (targetRel, name) => {
    if (!usedByFile.has(targetRel)) {
      usedByFile.set(targetRel, new Set());
    }
    usedByFile.get(targetRel).add(name);
  };

  // Named / namespace / default imports (skip `import type`)
  const importRe = /(?:^|\n)\s*import\s+(?!type\b)([\s\S]*?)\s+from\s+['"]([^'"]+)['"]/g;
  for (const match of cleaned.matchAll(importRe)) {
    const clause = match[1].trim();
    const specifier = match[2];
    const targetRel = resolveImportTarget(absPath, specifier, caches);
    if (!targetRel) continue;

    if (/\*\s+as\s+[A-Za-z_$][\w$]*/.test(clause)) {
      wildcardFiles.add(targetRel);
    }
    const braceMatch = clause.match(/\{([\s\S]*?)\}/);
    if (braceMatch) {
      for (const name of parseNamedSpecifiers(braceMatch[1], true)) {
        markUsed(targetRel, name);
      }
    }
  }

  // Re-exports: `export { a, b as c } from '...'`
  const reExportRe = /(?:^|\n)\s*export\s+(?!type\b)\{([\s\S]*?)\}\s+from\s+['"]([^'"]+)['"]/g;
  for (const match of cleaned.matchAll(reExportRe)) {
    const targetRel = resolveImportTarget(absPath, match[2], caches);
    if (!targetRel) continue;
    for (const name of parseNamedSpecifiers(match[1], true)) {
      markUsed(targetRel, name);
    }
  }

  // Star re-exports: `export * from '...'`
  const starReExportRe =
    /(?:^|\n)\s*export\s+\*\s+(?:as\s+[A-Za-z_$][\w$]*\s+)?from\s+['"]([^'"]+)['"]/g;
  for (const match of cleaned.matchAll(starReExportRe)) {
    const targetRel = resolveImportTarget(absPath, match[1], caches);
    if (targetRel) wildcardFiles.add(targetRel);
  }

  // Track character ranges handled by Promise.all([...]) so standalone dynamic import
  // scanning does not re-process them.
  const handledRanges = [];
  const isInsideHandledRange = (idx) =>
    handledRanges.some(([start, end]) => idx >= start && idx < end);

  // 1. `const [a, b] = await Promise.all([...])` and `Promise.all([...]).then(([a, b]) => ...)`
  const promiseAllRe = /Promise\.all\s*\(\s*\[/g;
  for (const match of cleaned.matchAll(promiseAllRe)) {
    const arrOpenIdx = match.index + match[0].length - 1;
    const arrCloseIdx = findMatchingClose(cleaned, arrOpenIdx, '[', ']');
    if (arrCloseIdx === -1) continue;
    const exprs = splitTopLevelCommas(cleaned.slice(arrOpenIdx + 1, arrCloseIdx));
    const targets = exprs.map((expr) => resolveDynamicExprTarget(expr, absPath, caches));
    if (!targets.some(Boolean)) continue;

    handledRanges.push([arrOpenIdx, arrCloseIdx + 1]);

    // Check preceding `const|let|var [...] = await `
    const before = cleaned.slice(Math.max(0, match.index - 2000), match.index);
    const awaitAssignMatch = before.match(/=\s*await\s*$/);
    if (awaitAssignMatch) {
      const assignIdx = match.index - awaitAssignMatch[0].length;
      const beforeAssign = cleaned.slice(Math.max(0, assignIdx - 2000), assignIdx).trimEnd();
      if (beforeAssign.endsWith(']')) {
        let depth = 0;
        let bindOpenIdx = -1;
        for (let i = beforeAssign.length - 1; i >= 0; i -= 1) {
          const ch = beforeAssign[i];
          if (ch === ']') depth += 1;
          else if (ch === '[') {
            depth -= 1;
            if (depth === 0) {
              bindOpenIdx = i;
              break;
            }
          }
        }
        if (bindOpenIdx !== -1) {
          const bindings = splitTopLevelCommas(beforeAssign.slice(bindOpenIdx + 1, -1));
          const afterPromiseAll = cleaned.slice(arrCloseIdx + 1);
          for (let i = 0; i < Math.min(bindings.length, targets.length); i += 1) {
            if (targets[i]) {
              applyBindingToTarget(bindings[i], targets[i], afterPromiseAll, markUsed);
            }
          }
          continue;
        }
      }
    }

    // Check trailing `.then(([...]) => ...)`
    const afterParenClose = cleaned.indexOf(')', arrCloseIdx + 1);
    if (afterParenClose !== -1) {
      const after = cleaned.slice(afterParenClose + 1);
      const thenMatch = after.match(/^\s*\.then\s*\(\s*(?:async\s*)?\(\s*\[/);
      if (thenMatch) {
        const bindOpenIdx = afterParenClose + 1 + thenMatch[0].length - 1;
        const bindCloseIdx = findMatchingClose(cleaned, bindOpenIdx, '[', ']');
        if (bindCloseIdx !== -1) {
          const bindings = splitTopLevelCommas(cleaned.slice(bindOpenIdx + 1, bindCloseIdx));
          const thenOpenParenIdx =
            afterParenClose + 1 + after.indexOf('(', thenMatch[0].indexOf('.then'));
          const thenCloseParenIdx = findMatchingClose(cleaned, thenOpenParenIdx, '(', ')');
          const callbackScope =
            thenCloseParenIdx !== -1
              ? cleaned.slice(bindCloseIdx + 1, thenCloseParenIdx)
              : cleaned.slice(bindCloseIdx + 1);
          for (let i = 0; i < Math.min(bindings.length, targets.length); i += 1) {
            if (targets[i]) {
              applyBindingToTarget(bindings[i], targets[i], callbackScope, markUsed);
            }
          }
        }
      }
    }
  }

  // 2. Standalone dynamic imports: `import('...')` and `loadTsModule(path.join(ROOT, ...))`
  const standaloneDynamicCalls = [];
  const dynImportRe = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const match of cleaned.matchAll(dynImportRe)) {
    if (isInsideHandledRange(match.index)) continue;
    const matchEnd = match.index + match[0].length;
    const beforeSlice = cleaned.slice(Math.max(0, match.index - 24), match.index);
    const afterSlice = cleaned.slice(matchEnd, matchEnd + 48);
    // Skip TypeScript inline type queries such as `import('./mod').SomeType` or `typeof import('./mod')`
    if (
      /\btypeof\s+$/.test(beforeSlice) ||
      /^\s*\.\s*(?!then\b|catch\b|finally\b)[A-Za-z_$][\w$]*/.test(afterSlice)
    ) {
      continue;
    }
    const targetRel = resolveImportTarget(absPath, match[1], caches);
    if (targetRel) {
      standaloneDynamicCalls.push({
        targetRel,
        start: match.index,
        end: matchEnd,
      });
    }
  }

  const tsModuleImportRe = /loadTsModule\s*\(\s*path\.join\s*\(\s*ROOT\s*,([^)]+)\)\s*\)/g;
  for (const match of cleaned.matchAll(tsModuleImportRe)) {
    if (isInsideHandledRange(match.index)) continue;
    const segments = [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
    if (segments.length > 0) {
      const targetAbs = path.join(ROOT, ...segments);
      if (isExistingFile(targetAbs, caches)) {
        standaloneDynamicCalls.push({
          targetRel: toPosixRel(targetAbs),
          start: match.index,
          end: match.index + match[0].length,
        });
      }
    }
  }

  for (const { targetRel, start, end } of standaloneDynamicCalls) {
    const before = cleaned.slice(Math.max(0, start - 600), start);
    const after = cleaned.slice(end);

    // Case A: `const { a, b } = await import(...)`
    const destructAwaitMatch = before.match(/(?:const|let|var)\s*\{([\s\S]*?)\}\s*=\s*await\s*$/);
    if (destructAwaitMatch) {
      for (const name of parseDestructuredBindings(destructAwaitMatch[1])) {
        markUsed(targetRel, name);
      }
      continue;
    }

    // Case B: `const mod = await import(...)`
    const identAwaitMatch = before.match(/(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*await\s*$/);
    if (identAwaitMatch) {
      markIdentifierMembers(after, identAwaitMatch[1], targetRel, markUsed);
      continue;
    }

    // Case C: `import(...).then(({ a, b }) => ...)`
    const thenDestructMatch = after.match(/^\s*\.then\s*\(\s*(?:async\s*)?\(\s*\{([\s\S]*?)\}/);
    if (thenDestructMatch) {
      for (const name of parseDestructuredBindings(thenDestructMatch[1])) {
        markUsed(targetRel, name);
      }
      continue;
    }

    // Case D: `import(...).then((mod) => ...)` or `.then(mod => ...)`
    const thenIdentMatch = after.match(
      /^\s*\.then\s*\(\s*(?:async\s*)?(?:\(\s*([A-Za-z_$][\w$]*)\s*\)|([A-Za-z_$][\w$]*))\s*=>/
    );
    if (thenIdentMatch) {
      const varName = thenIdentMatch[1] ?? thenIdentMatch[2];
      const thenParenIdx = end + after.indexOf('(');
      const thenCloseIdx = findMatchingClose(cleaned, thenParenIdx, '(', ')');
      const callbackScope = thenCloseIdx !== -1 ? cleaned.slice(thenParenIdx, thenCloseIdx) : after;
      markIdentifierMembers(callbackScope, varName, targetRel, markUsed);
      continue;
    }

    // Case E: Lazy component loader `() => import('./Component')`
    if (/=>\s*$/.test(before)) {
      markUsed(targetRel, 'default');
      continue;
    }

    // Unrecognized dynamic import shape: fall back to wildcard so we don't produce false positives
    wildcardFiles.add(targetRel);
  }
}

export function runExportBoundaryCheck({ allowedUnusedExports = ALLOWED_UNUSED_EXPORTS } = {}) {
  const allSrcFiles = walkFiles(SRC_DIR, ['.ts', '.tsx']);
  const allScriptFiles = walkFiles(SCRIPTS_DIR, ['.mjs', '.js', '.ts']);

  const srcProdFiles = allSrcFiles.filter((absPath) => {
    const rel = toPosixRel(absPath);
    return !isTestFile(rel) && !IGNORED_SRC_FILES.has(rel);
  });

  const scriptLibFiles = allScriptFiles.filter((absPath) => {
    const rel = toPosixRel(absPath);
    return rel.startsWith('scripts/lib/') && !isTestFile(rel);
  });

  const checkedProdFiles = [...srcProdFiles, ...scriptLibFiles];

  const callerFiles = [
    ...allSrcFiles.filter((absPath) => !isTestFile(toPosixRel(absPath))),
    ...allScriptFiles.filter((absPath) => !isTestFile(toPosixRel(absPath))),
  ];

  const viteConfig = path.join(ROOT, 'vite.config.ts');
  if (fs.existsSync(viteConfig)) {
    callerFiles.push(viteConfig);
  }

  const caches = createCheckCaches(new Set(callerFiles));
  const usedByFile = new Map();
  const wildcardFiles = new Set();

  for (const absPath of callerFiles) {
    collectImports(absPath, usedByFile, wildcardFiles, caches);
  }

  const violations = [];
  const exportsByFile = new Map();
  let totalExportsChecked = 0;

  for (const absPath of checkedProdFiles) {
    const rel = toPosixRel(absPath);
    const exportedNames = collectRuntimeExports(absPath, caches);
    exportsByFile.set(rel, exportedNames);
    const usedNames = usedByFile.get(rel) ?? new Set();
    const isWildcardImported = wildcardFiles.has(rel);

    for (const name of exportedNames) {
      totalExportsChecked += 1;
      if (isWildcardImported || usedNames.has(name)) continue;
      if (allowedUnusedExports.has(`${rel}:${name}`)) continue;
      violations.push(`${rel}: ${name}`);
    }
  }

  const staleAllowlist = [];
  for (const entry of allowedUnusedExports) {
    const colonIdx = entry.lastIndexOf(':');
    const rel = entry.slice(0, colonIdx);
    const name = entry.slice(colonIdx + 1);
    const exportedNames = exportsByFile.get(rel);
    if (!exportedNames?.has(name)) {
      staleAllowlist.push(`${entry} (export does not exist)`);
    } else if (wildcardFiles.has(rel) || usedByFile.get(rel)?.has(name)) {
      staleAllowlist.push(`${entry} (export now has a production caller)`);
    }
  }

  return {
    violations,
    staleAllowlist,
    totalExportsChecked,
    moduleCount: checkedProdFiles.length,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const { violations, staleAllowlist, totalExportsChecked, moduleCount } = runExportBoundaryCheck();

  if (violations.length > 0) {
    console.error(
      `\nExport boundary check failed — ${violations.length} runtime export(s) have no non-test production caller:\n`
    );
    for (const v of violations.sort()) {
      console.error(`  - ${v}`);
    }
    console.error(
      '\nUn-export internal helpers, delete dead exports, or migrate test-only callers to public APIs.'
    );
  }

  if (staleAllowlist.length > 0) {
    console.error(
      `\nExport boundary check failed — ${staleAllowlist.length} stale ALLOWED_UNUSED_EXPORTS entr(y/ies):\n`
    );
    for (const entry of staleAllowlist.sort()) {
      console.error(`  - ${entry}`);
    }
    console.error(
      '\nRemove stale entries from ALLOWED_UNUSED_EXPORTS in scripts/check-exports.mjs.'
    );
  }

  if (violations.length > 0 || staleAllowlist.length > 0) {
    process.exit(1);
  }

  console.log(
    `✓ Export boundary check passed (${totalExportsChecked} runtime exports across ${moduleCount} production modules verified).`
  );
}
