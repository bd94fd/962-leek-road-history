import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { expect } from 'vitest';

/**
 * Creates a temporary directory tracker with `makeTempDir()` and `cleanup()`
 * for use in Vitest `afterEach` hooks.
 *
 * @param {string} prefix
 */
export function createTempDirTracker(prefix) {
  const tempDirs = [];
  return {
    makeTempDir() {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
      tempDirs.push(dir);
      return dir;
    },
    cleanup() {
      while (tempDirs.length > 0) {
        const dir = tempDirs.pop();
        fs.rmSync(dir, { recursive: true, force: true });
      }
    },
  };
}

/**
 * Generates a small synthetic JPEG buffer for offline asset sync tests.
 */
export async function createTestJpegBuffer({
  width = 16,
  height = 16,
  background = { r: 80, g: 90, b: 100 },
} = {}) {
  return sharp({
    create: { width, height, channels: 3, background },
  })
    .jpeg()
    .toBuffer();
}

/**
 * Builds a mock `fetch` that streams `totalChunks` chunks of `chunkSize` bytes
 * and tracks `bytesRead` and `cancelled` for oversized-stream abort tests.
 */
export function createOversizedStreamFetch({ totalChunks = 100, chunkSize = 1024 } = {}) {
  const state = { bytesRead: 0, cancelled: false, chunkCount: 0 };
  const mockFetch = async () => {
    const stream = new ReadableStream(
      {
        pull(controller) {
          if (state.chunkCount >= totalChunks) {
            controller.close();
            return;
          }
          state.chunkCount += 1;
          const chunk = new Uint8Array(chunkSize).fill(0xff);
          state.bytesRead += chunk.byteLength;
          controller.enqueue(chunk);
        },
        cancel() {
          state.cancelled = true;
        },
      },
      { highWaterMark: 0 }
    );
    return new Response(stream, { status: 200 });
  };
  return { mockFetch, state };
}

/**
 * Shared contract assertion verifying fail-closed rejection of path traversal,
 * nested paths, and absolute paths before any network fetch or file write.
 */
export async function assertPathTraversalRejected({
  dir,
  catalogFilename,
  unsafeFiles,
  buildCatalogEntry,
  runSync,
  canaryFilename,
}) {
  const imagesDir = path.join(dir, 'images');
  fs.mkdirSync(imagesDir, { recursive: true });
  const manifestPath = path.join(dir, 'imageManifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify([]));

  let fetchCalls = 0;
  const mockFetch = async () => {
    fetchCalls += 1;
    throw new Error('fetch should not be called for invalid filenames');
  };

  for (const unsafeFile of unsafeFiles) {
    const catalogPath = path.join(dir, catalogFilename);
    fs.writeFileSync(catalogPath, JSON.stringify([buildCatalogEntry(unsafeFile)]));

    await expect(
      runSync({
        catalogPath,
        manifestPath,
        publicImagesDir: imagesDir,
        fetchImpl: mockFetch,
      })
    ).rejects.toThrow(/Unsafe asset filename|Invalid asset filename/i);
  }

  expect(fetchCalls).toBe(0);
  if (canaryFilename) {
    expect(fs.existsSync(path.join(dir, canaryFilename))).toBe(false);
  }
}

/**
 * Shared contract assertion verifying that `skipExisting: true` skips network
 * fetches and preserves curated manifest fields (`category`, `sourceId`,
 * `focalPosition`, `disableAutoTrim`).
 */
export async function assertSkipExistingPreservesCuratedFields({
  dir,
  catalogFilename,
  file,
  existingBytes,
  catalogEntry,
  existingManifestEntry,
  runSync,
}) {
  const imagesDir = path.join(dir, 'images');
  fs.mkdirSync(imagesDir, { recursive: true });
  fs.writeFileSync(path.join(imagesDir, file), existingBytes);

  const catalogPath = path.join(dir, catalogFilename);
  const manifestPath = path.join(dir, 'imageManifest.json');
  fs.writeFileSync(catalogPath, JSON.stringify([catalogEntry]));
  fs.writeFileSync(manifestPath, JSON.stringify([existingManifestEntry]));

  let fetchCalls = 0;
  const mockFetch = async () => {
    fetchCalls += 1;
    throw new Error('fetch should not be called when skipExisting is true');
  };

  const result = await runSync({
    catalogPath,
    manifestPath,
    publicImagesDir: imagesDir,
    fetchImpl: mockFetch,
  });

  expect(fetchCalls).toBe(0);
  expect(result.syncedCount).toBe(1);
  const merged = result.manifest[0];
  expect(merged.category).toBe(catalogEntry.category ?? existingManifestEntry.category);
  expect(merged.sourceId).toBe(existingManifestEntry.sourceId);
  expect(merged.focalPosition).toBe(existingManifestEntry.focalPosition);
  expect(merged.disableAutoTrim).toBe(existingManifestEntry.disableAutoTrim);
}
