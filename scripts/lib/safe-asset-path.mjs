/**
 * Shared asset filename validation and directory containment helper (CWE-22).
 *
 * Enforces the imageManifest.schema.json filename pattern and verifies that
 * the resolved target path stays strictly inside `baseDir`.
 */
import path from 'node:path';

export const SAFE_ASSET_FILENAME_REGEX = /^[a-z0-9][a-z0-9._-]*\.(?:png|jpg)$/;

/**
 * Validates an asset filename and returns its resolved path strictly contained
 * within `baseDir`. Throws on path traversal, separators, null bytes, or
 * non-conforming filenames.
 *
 * @param {string} baseDir
 * @param {string} filename
 * @returns {string}
 */
export function resolveSafeAssetPath(baseDir, filename) {
  if (typeof filename !== 'string' || !filename) {
    throw new Error('Invalid asset filename: expected a non-empty string');
  }
  if (
    filename.includes('\0') ||
    filename.includes('/') ||
    filename.includes('\\') ||
    filename.includes('..')
  ) {
    throw new Error(`Unsafe asset filename "${filename}": path traversal or separator rejected`);
  }
  if (!SAFE_ASSET_FILENAME_REGEX.test(filename)) {
    throw new Error(
      `Invalid asset filename "${filename}": must match ${SAFE_ASSET_FILENAME_REGEX.source}`
    );
  }

  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, filename);
  const expectedPrefix = resolvedBase.endsWith(path.sep)
    ? resolvedBase
    : `${resolvedBase}${path.sep}`;

  if (!resolvedTarget.startsWith(expectedPrefix)) {
    throw new Error(`Unsafe asset filename "${filename}": resolved path escapes target directory`);
  }

  return resolvedTarget;
}
