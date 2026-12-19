// @vitest-environment node
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import imageVariantsRaw from '../data/imageVariants.json';
import type { ImageVariant } from '../data/types';
import {
  hydrateImageVariant,
  hydrateImageVariantsMap,
  type RawImageVariantEntry,
} from './imageVariantHydration';

const SCRIPT_HYDRATION_URL = pathToFileURL(
  path.resolve(import.meta.dirname, '../../scripts/lib/image-variant-hydration.mjs')
).href;

describe('imageVariantHydration', () => {
  it('round-trips photo and document-lossless profiles, optional focalPosition, thumbNative, and avif rungs', async () => {
    const {
      compactImageVariant,
      compactImageVariantsMap,
      hydrateImageVariant: hydrateNodeVariant,
      hydrateImageVariantsMap: hydrateNodeMap,
    } = (await import(SCRIPT_HYDRATION_URL)) as {
      compactImageVariant: (file: string, v: ImageVariant) => Record<string, unknown>;
      compactImageVariantsMap: (
        m: Record<string, ImageVariant>
      ) => Record<string, Record<string, unknown>>;
      hydrateImageVariant: (file: string, e: unknown) => ImageVariant | undefined;
      hydrateImageVariantsMap: (m: Record<string, unknown>) => Record<string, ImageVariant>;
    };
    const sample: Record<string, ImageVariant> = {
      'photo_plate.jpg': {
        width: 1200,
        height: 800,
        profile: 'photo',
        focalPosition: 'center 25%',
        full: '/images/optimized/photo_plate.full.a1b2c3d4.webp',
        thumbNative: '/images/optimized/photo_plate.thumb.11223344.webp',
        w480: '/images/optimized/photo_plate.480w.22334455.webp',
        w640: '/images/optimized/photo_plate.640w.33445566.webp',
        w800: '/images/optimized/photo_plate.800w.44556677.webp',
        w1200: '/images/optimized/photo_plate.1200w.55667788.webp',
        w1600: '/images/optimized/photo_plate.1600w.66778899.webp',
        avif: {
          full: '/images/optimized/photo_plate.full.abcdef01.avif',
          thumbNative: '/images/optimized/photo_plate.thumb.bcdef012.avif',
          w480: '/images/optimized/photo_plate.480w.cdef0123.avif',
          w640: '/images/optimized/photo_plate.640w.def01234.avif',
          w800: '/images/optimized/photo_plate.800w.ef012345.avif',
          w1200: '/images/optimized/photo_plate.1200w.f0123456.avif',
          w1600: '/images/optimized/photo_plate.1600w.01234567.avif',
        },
      },
      'os_sheet_map.png': {
        width: 2400,
        height: 1800,
        profile: 'document-lossless',
        full: '/images/optimized/os_sheet_map.full.99887766.webp',
        w480: '/images/optimized/os_sheet_map.480w.88776655.webp',
        avif: {
          w480: '/images/optimized/os_sheet_map.480w.77665544.avif',
        },
      },
    };

    const compact = compactImageVariantsMap(sample);
    expect(compact['photo_plate.jpg']).toEqual({
      w: 1200,
      h: 800,
      p: 'p',
      fp: 'center 25%',
      f: 'a1b2c3d4',
      t: '11223344',
      '480': '22334455',
      '640': '33445566',
      '800': '44556677',
      '1200': '55667788',
      '1600': '66778899',
      a: {
        f: 'abcdef01',
        t: 'bcdef012',
        '480': 'cdef0123',
        '640': 'def01234',
        '800': 'ef012345',
        '1200': 'f0123456',
        '1600': '01234567',
      },
    });
    expect(compact['os_sheet_map.png']).toEqual({
      w: 2400,
      h: 1800,
      p: 'd',
      f: '99887766',
      '480': '88776655',
      a: {
        '480': '77665544',
      },
    });

    expect(
      hydrateImageVariantsMap(compact as unknown as Record<string, RawImageVariantEntry>)
    ).toEqual(sample);
    expect(hydrateNodeMap(compact)).toEqual(sample);
    expect(
      hydrateImageVariant(
        'photo_plate.jpg',
        compactImageVariant(
          'photo_plate.jpg',
          sample['photo_plate.jpg']
        ) as unknown as RawImageVariantEntry
      )
    ).toEqual(sample['photo_plate.jpg']);
    expect(hydrateNodeVariant('os_sheet_map.png', compact['os_sheet_map.png'])).toEqual(
      sample['os_sheet_map.png']
    );
  });

  it('hydrates all entries in compact src/data/imageVariants.json identically between runtime and script helpers', async () => {
    const { hydrateImageVariantsMap: hydrateNodeMap } = (await import(SCRIPT_HYDRATION_URL)) as {
      hydrateImageVariantsMap: (m: Record<string, unknown>) => Record<string, ImageVariant>;
    };
    const rawMap = imageVariantsRaw as unknown as Record<string, RawImageVariantEntry>;
    const keys = Object.keys(rawMap);
    expect(keys.length).toBeGreaterThanOrEqual(851);

    // Ensure committed JSON is in compact hash-only format
    for (const [file, entry] of Object.entries(rawMap)) {
      expect('f' in entry, `${file} should be stored in compact hash-only format`).toBe(true);
      expect('full' in entry, `${file} should not store expanded full URL`).toBe(false);
    }

    const runtimeHydrated = hydrateImageVariantsMap(rawMap);
    const scriptHydrated = hydrateNodeMap(rawMap);
    expect(runtimeHydrated).toEqual(scriptHydrated);
  });
});
