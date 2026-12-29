// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, describe, expect, it } from 'vitest';
import { hydrateImageVariantsMap } from './lib/image-variant-hydration.mjs';
import {
  getThumbWidthsForEntry,
  optimizeImages,
  THUMB_WIDTHS,
  WIDER_POTTERIES_UNPINNED_THUMB_WIDTHS,
} from './optimize-images.mjs';

const tempDirs = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('optimize-images tiered responsive widths', () => {
  it('selects [480, 800] for wider_potteries_unpinned entries and full widths for all others', () => {
    expect(getThumbWidthsForEntry({ linkageScope: 'wider_potteries_unpinned' })).toEqual(
      WIDER_POTTERIES_UNPINNED_THUMB_WIDTHS
    );
    expect(WIDER_POTTERIES_UNPINNED_THUMB_WIDTHS).toEqual([480, 800]);
    expect(getThumbWidthsForEntry({ linkageScope: 'corridor_pinned' })).toEqual(THUMB_WIDTHS);
    expect(getThumbWidthsForEntry({})).toEqual(THUMB_WIDTHS);
    expect(THUMB_WIDTHS).toEqual([480, 800, 1200, 1600]);
  });

  it('omits 1200w and 1600w derivatives for wider_potteries_unpinned while preserving full WebP/AVIF and full widths for pinned plates', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'optimize-images-test-'));
    tempDirs.push(root);
    const publicImagesDir = path.join(root, 'images');
    const optimizedDir = path.join(publicImagesDir, 'optimized');
    const manifestPath = path.join(root, 'imageManifest.json');
    const variantsPath = path.join(root, 'imageVariants.json');
    const heroVariantPath = path.join(root, 'heroVariant.json');
    const cachePath = path.join(root, 'cache.json');

    fs.mkdirSync(publicImagesDir, { recursive: true });

    const imgBuf = await sharp({
      create: {
        width: 1800,
        height: 1200,
        channels: 3,
        background: { r: 120, g: 95, b: 70 },
      },
    })
      .jpeg({ quality: 80 })
      .toBuffer();

    fs.writeFileSync(path.join(publicImagesDir, 'pinned_plate.jpg'), imgBuf);
    fs.writeFileSync(path.join(publicImagesDir, 'unpinned_plate.jpg'), imgBuf);

    fs.writeFileSync(
      manifestPath,
      JSON.stringify([
        {
          file: 'pinned_plate.jpg',
          caption: 'Pinned corridor plate',
          category: 'Historic Photographs',
          disableAutoTrim: true,
        },
        {
          file: 'unpinned_plate.jpg',
          caption: 'Wider Potteries gallery-only plate',
          category: 'Historic Photographs',
          linkageScope: 'wider_potteries_unpinned',
          disableAutoTrim: true,
        },
      ])
    );

    await optimizeImages({
      publicImagesDir,
      optimizedDir,
      manifestPath,
      variantsPath,
      heroVariantPath,
      cachePath,
      heroFile: 'pinned_plate.jpg',
      concurrency: 2,
      silent: true,
    });

    const compact = JSON.parse(fs.readFileSync(variantsPath, 'utf8'));
    const hydrated = hydrateImageVariantsMap(compact);

    expect(hydrated['pinned_plate.jpg'].full).toMatch(/\.webp$/);
    expect(hydrated['pinned_plate.jpg'].avif?.full).toMatch(/\.avif$/);
    expect(hydrated['pinned_plate.jpg'].w480).toBeTruthy();
    expect(hydrated['pinned_plate.jpg'].w800).toBeTruthy();
    expect(hydrated['pinned_plate.jpg'].w1200).toBeTruthy();
    expect(hydrated['pinned_plate.jpg'].w1600).toBeTruthy();

    expect(hydrated['unpinned_plate.jpg'].full).toMatch(/\.webp$/);
    expect(hydrated['unpinned_plate.jpg'].avif?.full).toMatch(/\.avif$/);
    expect(hydrated['unpinned_plate.jpg'].w480).toBeTruthy();
    expect(hydrated['unpinned_plate.jpg'].w800).toBeTruthy();
    expect(hydrated['unpinned_plate.jpg'].w1200).toBeUndefined();
    expect(hydrated['unpinned_plate.jpg'].w1600).toBeUndefined();
    expect(hydrated['unpinned_plate.jpg'].avif?.w1200).toBeUndefined();
    expect(hydrated['unpinned_plate.jpg'].avif?.w1600).toBeUndefined();
  });

  it('skips redundant 480w derivatives when cappedWidth <= 640 while preserving 480w for wider images', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'optimize-images-640-test-'));
    tempDirs.push(root);
    const publicImagesDir = path.join(root, 'images');
    const optimizedDir = path.join(publicImagesDir, 'optimized');
    const manifestPath = path.join(root, 'imageManifest.json');
    const variantsPath = path.join(root, 'imageVariants.json');
    const heroVariantPath = path.join(root, 'heroVariant.json');
    const cachePath = path.join(root, 'cache.json');

    fs.mkdirSync(publicImagesDir, { recursive: true });

    const smallBuf = await sharp({
      create: { width: 640, height: 480, channels: 3, background: { r: 90, g: 80, b: 70 } },
    })
      .jpeg({ quality: 80 })
      .toBuffer();
    const wideBuf = await sharp({
      create: { width: 900, height: 600, channels: 3, background: { r: 100, g: 90, b: 80 } },
    })
      .jpeg({ quality: 80 })
      .toBuffer();

    fs.writeFileSync(path.join(publicImagesDir, 'small_640.jpg'), smallBuf);
    fs.writeFileSync(path.join(publicImagesDir, 'wide_900.jpg'), wideBuf);
    fs.writeFileSync(
      manifestPath,
      JSON.stringify([
        {
          file: 'small_640.jpg',
          caption: '640px plate',
          category: 'Historic Photographs',
          disableAutoTrim: true,
        },
        {
          file: 'wide_900.jpg',
          caption: '900px plate',
          category: 'Historic Photographs',
          disableAutoTrim: true,
        },
      ])
    );

    await optimizeImages({
      publicImagesDir,
      optimizedDir,
      manifestPath,
      variantsPath,
      heroVariantPath,
      cachePath,
      heroFile: 'wide_900.jpg',
      concurrency: 2,
      silent: true,
    });

    const compact = JSON.parse(fs.readFileSync(variantsPath, 'utf8'));
    const hydrated = hydrateImageVariantsMap(compact);

    expect(hydrated['small_640.jpg'].full).toMatch(/\.webp$/);
    expect(hydrated['small_640.jpg'].w480).toBeUndefined();
    expect(hydrated['small_640.jpg'].avif?.w480).toBeUndefined();

    expect(hydrated['wide_900.jpg'].w480).toMatch(/\.480w\./);
    expect(hydrated['wide_900.jpg'].avif?.w480).toMatch(/\.480w\./);
  });
});
