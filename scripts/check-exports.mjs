/**
 * Static export boundary check for `src/**`.
 *
 * Ensures every runtime value export in production `src/` modules has at least
 * one non-test production caller (in `src/`, `scripts/`, or `vite.config.ts`),
 * preventing dead or test-only exports from silently re-accumulating.
 *
 * Type-only exports (`export type`, `export interface`, `export { type Foo }`)
 * are ignored because they are erased at build time.
 *
 * Usage:
 *   node scripts/check-exports.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const SCRIPTS_DIR = path.join(ROOT, 'scripts');

const IGNORED_SRC_FILES = new Set(['src/main.tsx', 'src/vite-env.d.ts']);

/**
 * Explicit allowlist for exports intentionally retained outside this check:
 * - Sibling-insight APIs preserved for other waves
 * - Public utility/state APIs and validator-referenced constants
 * Key format: `<posix-relative-path>:<exportName>`
 */
const ALLOWED_UNUSED_EXPORTS = new Set([
  // Sibling insight: lightboxViewport v1 API
  'src/utils/lightboxViewport.ts:LIGHTBOX_MIN_SCALE',
  'src/utils/lightboxViewport.ts:LIGHTBOX_MAX_SCALE',
  'src/utils/lightboxViewport.ts:LIGHTBOX_ZOOM_STEP',
  'src/utils/lightboxViewport.ts:LIGHTBOX_DOUBLE_CLICK_SCALE',
  'src/utils/lightboxViewport.ts:clampLightboxScale',
  'src/utils/lightboxViewport.ts:stepLightboxZoom',
  'src/utils/lightboxViewport.ts:clampLightboxPan',
  'src/utils/lightboxViewport.ts:getLightboxDownloadUrl',
  'src/utils/lightboxViewport.ts:getLightboxDownloadFilename',
  // Sibling insight: comparisonPairs lookup map
  'src/data/comparisonPairs.ts:COMPARISON_BY_ID',
  // Referenced by scripts/validate-archive.mjs parity checks
  'src/data/comparisonPairsIndex.ts:COMPARISON_PAIR_ID_BY_LANDMARK',
  'src/data/comparisonPairsIndex.ts:COMPARISON_PAIR_IDS_BY_LANDMARK',
  'src/data/comparisonPairsIndex.ts:COMPARISON_PAIR_SHORT_LABELS',
  // Public module APIs & constants outside Wave 35 encapsulation scope
  'src/components/ExploreTab.tsx:shouldUseExploreCardMatte',
  'src/components/SpyglassLensOverlay.tsx:SPYGLASS_RADIUS_PRESETS',
  'src/contexts/AudioTourContext.tsx:SPEECH_RATES',
  'src/contexts/AudioTourContext.tsx:isSpeechSynthesisSupported',
  'src/data/evidenceLinks.ts:HOUSE_GALLERY_FILES',
  'src/data/evidenceLinks.ts:RESIDENT_EVIDENCE',
  'src/data/evidenceLinks.ts:TERRACE_EVIDENCE',
  'src/utils/comparisonFraming.ts:AUTO_FILL_MAX_CROP_PERCENT',
  'src/utils/comparisonFraming.ts:MAX_COMPARISON_ASPECT',
  'src/utils/comparisonFraming.ts:MIN_COMPARISON_ASPECT',
  'src/utils/comparisonFraming.ts:computePlateCropPercent',
  'src/utils/comparisonFraming.ts:computeWorstCaseCropPercent',
  'src/utils/hashState.ts:HOUSE_SUB_TABS',
  'src/utils/hashState.ts:VALID_WALKING_TRAIL_IDS',
  'src/utils/offlineTrails.ts:SAVED_TRAIL_CACHE_NAME',
  'src/utils/offlineTrails.ts:collectTrailOfflineAssetUrls',
  'src/utils/offlineTrails.ts:saveTrailForOffline',
  'src/utils/offlineTrails.ts:verifyStoredOfflineTrails',
  'src/utils/osgb.ts:haversineMeters',
  'src/utils/osgb.ts:osgb36EastNorthToWgs84',
  'src/utils/osgb.ts:parseOsgbGridRefToWgs84',
  'src/utils/savedCollection.ts:SAVED_COLLECTION_STORAGE_KEY',
  'src/utils/savedCollection.ts:clearSavedCollection',
  'src/utils/savedCollection.ts:getSavedCollectionCount',
  'src/utils/savedCollection.ts:mergeSavedCollection',
  'src/utils/savedCollection.ts:readSavedCollection',
  'src/utils/savedCollection.ts:removeSavedItem',
  'src/utils/savedCollection.ts:replaceSavedCollection',
  'src/utils/savedCollection.ts:toggleSavedComparison',
  'src/utils/savedCollection.ts:toggleSavedItem',
  'src/utils/savedCollection.ts:toggleSavedPlate',
  'src/utils/savedCollection.ts:toggleSavedSource',
  'src/utils/spatialExport.ts:escapeXml',
  // Consumed at build time by scripts/generate-storytelling-indexes.mjs (via esbuild loadTsModule)
  'src/utils/sourceBacklinks.ts:getSourceBacklinkIndex',
  'src/utils/walkingDistance.ts:MAX_GOOGLE_MAPS_WAYPOINTS',
]);

function toPosixRel(absPath) {
  return path.relative(ROOT, absPath).split(path.sep).join('/');
}

function isTestFile(relPath) {
  return (
    relPath.startsWith('src/test/') ||
    /\.test\.[cm]?[jt]sx?$/.test(relPath) ||
    /\.testUtils\.[cm]?[jt]sx?$/.test(relPath) ||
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

  // Dynamic imports: `import('...')`
  const dynImportRe = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const match of cleaned.matchAll(dynImportRe)) {
    const targetRel = resolveImportTarget(absPath, match[1], caches);
    if (targetRel) wildcardFiles.add(targetRel);
  }

  // Script helper dynamic TS imports: `importTsModule(path.join(ROOT, 'src', ...))`
  const tsModuleImportRe = /importTsModule\s*\(\s*path\.join\s*\(\s*ROOT\s*,([^)]+)\)\s*\)/g;
  for (const match of cleaned.matchAll(tsModuleImportRe)) {
    const segments = [...match[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
    if (segments.length > 0) {
      const targetAbs = path.join(ROOT, ...segments);
      if (isExistingFile(targetAbs, caches)) {
        wildcardFiles.add(toPosixRel(targetAbs));
      }
    }
  }
}

export function runExportBoundaryCheck() {
  const allSrcFiles = walkFiles(SRC_DIR, ['.ts', '.tsx']);
  const allScriptFiles = walkFiles(SCRIPTS_DIR, ['.mjs', '.js', '.ts']);

  const srcProdFiles = allSrcFiles.filter((absPath) => {
    const rel = toPosixRel(absPath);
    return !isTestFile(rel) && !IGNORED_SRC_FILES.has(rel);
  });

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
  let totalExportsChecked = 0;

  for (const absPath of srcProdFiles) {
    const rel = toPosixRel(absPath);
    const exportedNames = collectRuntimeExports(absPath, caches);
    const usedNames = usedByFile.get(rel) ?? new Set();
    const isWildcardImported = wildcardFiles.has(rel);

    for (const name of exportedNames) {
      totalExportsChecked += 1;
      if (isWildcardImported || usedNames.has(name)) continue;
      if (ALLOWED_UNUSED_EXPORTS.has(`${rel}:${name}`)) continue;
      violations.push(`${rel}: ${name}`);
    }
  }

  return {
    violations,
    totalExportsChecked,
    moduleCount: srcProdFiles.length,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { violations, totalExportsChecked, moduleCount } = runExportBoundaryCheck();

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
    process.exit(1);
  }

  console.log(
    `✓ Export boundary check passed (${totalExportsChecked} runtime exports across ${moduleCount} production modules verified).`
  );
}
