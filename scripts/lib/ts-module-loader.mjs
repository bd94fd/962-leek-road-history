import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import * as esbuild from 'esbuild';

/** @type {Map<string, Promise<Record<string, any>>>} */
const modulePromiseCache = new Map();
let processTempDir = null;
let batchSequence = 0;
let exitHookRegistered = false;

function cleanupTempDirSync() {
  if (!processTempDir) return;
  const dirToRemove = processTempDir;
  processTempDir = null;
  try {
    fs.rmSync(dirToRemove, { recursive: true, force: true });
  } catch {
    // Best-effort cleanup on process exit
  }
}

function ensureProcessTempDir() {
  if (!processTempDir) {
    processTempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'leek-road-ts-loader-'));
    if (!exitHookRegistered) {
      exitHookRegistered = true;
      process.once('exit', cleanupTempDirSync);
    }
  }
  return processTempDir;
}

/**
 * Loads multiple TypeScript modules in a single batched `esbuild.build` call with
 * code splitting and `file://` URL imports, caching every module Promise in memory.
 *
 * @param {string[]} absPaths
 * @returns {Promise<Record<string, any>[]>}
 */
export async function loadTsModules(absPaths) {
  const normalizedPaths = absPaths.map((p) => path.resolve(p));
  const uncachedPaths = [];
  const seenUncached = new Set();

  for (const resolvedPath of normalizedPaths) {
    if (!modulePromiseCache.has(resolvedPath) && !seenUncached.has(resolvedPath)) {
      seenUncached.add(resolvedPath);
      uncachedPaths.push(resolvedPath);
    }
  }

  if (uncachedPaths.length > 0) {
    const batchDir = path.join(ensureProcessTempDir(), `batch-${++batchSequence}`);
    const entryPoints = {};
    /** @type {Map<string, string>} */
    const outFileByAbsPath = new Map();

    for (let i = 0; i < uncachedPaths.length; i += 1) {
      const absPath = uncachedPaths[i];
      const stem = path.basename(absPath, path.extname(absPath)).replace(/[^a-zA-Z0-9_-]/g, '_');
      const hash = crypto.createHash('sha1').update(absPath).digest('hex').slice(0, 8);
      const entryName = `${stem}-${i}-${hash}`;
      entryPoints[entryName] = absPath;
      outFileByAbsPath.set(absPath, path.join(batchDir, `${entryName}.mjs`));
    }

    const buildPromise = esbuild.build({
      entryPoints,
      bundle: true,
      splitting: true,
      format: 'esm',
      platform: 'node',
      outdir: batchDir,
      outExtension: { '.js': '.mjs' },
      logLevel: 'silent',
    });

    for (const absPath of uncachedPaths) {
      const outFile = outFileByAbsPath.get(absPath);
      const modPromise = buildPromise.then(() => import(pathToFileURL(outFile).href));
      // Evict failed loads from cache so subsequent attempts or tests propagate cleanly
      modPromise.catch(() => {
        if (modulePromiseCache.get(absPath) === modPromise) {
          modulePromiseCache.delete(absPath);
        }
      });
      modulePromiseCache.set(absPath, modPromise);
    }
  }

  return Promise.all(normalizedPaths.map((resolvedPath) => modulePromiseCache.get(resolvedPath)));
}

/**
 * Loads a single TypeScript module into Node ESM via `file://` URLs with in-process caching.
 *
 * @param {string} absPath
 * @returns {Promise<Record<string, any>>}
 */
export async function loadTsModule(absPath) {
  const [mod] = await loadTsModules([absPath]);
  return mod;
}

/**
 * Clears the in-process module cache and removes the temporary build directory.
 * Intended for unit tests.
 */
export function resetTsModuleLoaderCache() {
  modulePromiseCache.clear();
  cleanupTempDirSync();
}

/**
 * Returns the active temporary directory path (or null if none has been created).
 * Intended for unit tests.
 */
export function getTsModuleLoaderTempDir() {
  return processTempDir;
}
