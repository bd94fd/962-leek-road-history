import type { ImageAvifVariant, ImageVariant } from '../data/types';

export interface CompactImageAvifVariant {
  f?: string;
  t?: string;
  '480'?: string;
  '640'?: string;
  '800'?: string;
  '1200'?: string;
  '1600'?: string;
}

export interface CompactImageVariant {
  w: number;
  h: number;
  p: 'p' | 'd';
  fp?: string;
  f: string;
  t?: string;
  '480'?: string;
  '640'?: string;
  '800'?: string;
  '1200'?: string;
  '1600'?: string;
  a?: CompactImageAvifVariant;
}

export type RawImageVariantEntry = CompactImageVariant | ImageVariant;

const OPTIMIZED_PREFIX = '/images/optimized/';

function getFileStem(file: string): string {
  const dotIdx = file.lastIndexOf('.');
  return dotIdx > 0 ? file.slice(0, dotIdx) : file;
}

function buildDerivativeUrl(
  stem: string,
  rung: string,
  hash: string,
  ext: 'webp' | 'avif'
): string {
  return `${OPTIMIZED_PREFIX}${stem}.${rung}.${hash}.${ext}`;
}

function isExpandedImageVariant(entry: RawImageVariantEntry): entry is ImageVariant {
  return 'full' in entry && typeof entry.full === 'string';
}

export function hydrateImageVariant(
  file: string,
  entry: RawImageVariantEntry | undefined
): ImageVariant | undefined {
  if (!entry) return undefined;
  if (isExpandedImageVariant(entry)) return entry;

  const stem = getFileStem(file);
  const variant: ImageVariant = {
    width: entry.w,
    height: entry.h,
    profile: entry.p === 'd' ? 'document-lossless' : 'photo',
    ...(entry.fp ? { focalPosition: entry.fp } : {}),
    full: buildDerivativeUrl(stem, 'full', entry.f, 'webp'),
  };

  if (entry.t) variant.thumbNative = buildDerivativeUrl(stem, 'thumb', entry.t, 'webp');
  if (entry['480']) variant.w480 = buildDerivativeUrl(stem, '480w', entry['480'], 'webp');
  if (entry['640']) variant.w640 = buildDerivativeUrl(stem, '640w', entry['640'], 'webp');
  if (entry['800']) variant.w800 = buildDerivativeUrl(stem, '800w', entry['800'], 'webp');
  if (entry['1200']) variant.w1200 = buildDerivativeUrl(stem, '1200w', entry['1200'], 'webp');
  if (entry['1600']) variant.w1600 = buildDerivativeUrl(stem, '1600w', entry['1600'], 'webp');

  if (entry.a) {
    const avif: ImageAvifVariant = {};
    if (entry.a.f) avif.full = buildDerivativeUrl(stem, 'full', entry.a.f, 'avif');
    if (entry.a.t) avif.thumbNative = buildDerivativeUrl(stem, 'thumb', entry.a.t, 'avif');
    if (entry.a['480']) avif.w480 = buildDerivativeUrl(stem, '480w', entry.a['480'], 'avif');
    if (entry.a['640']) avif.w640 = buildDerivativeUrl(stem, '640w', entry.a['640'], 'avif');
    if (entry.a['800']) avif.w800 = buildDerivativeUrl(stem, '800w', entry.a['800'], 'avif');
    if (entry.a['1200']) avif.w1200 = buildDerivativeUrl(stem, '1200w', entry.a['1200'], 'avif');
    if (entry.a['1600']) avif.w1600 = buildDerivativeUrl(stem, '1600w', entry.a['1600'], 'avif');
    variant.avif = avif;
  }

  return variant;
}

export function hydrateImageVariantsMap(
  rawMap: Record<string, RawImageVariantEntry>
): Record<string, ImageVariant> {
  const hydrated: Record<string, ImageVariant> = {};
  for (const [file, entry] of Object.entries(rawMap)) {
    const variant = hydrateImageVariant(file, entry);
    if (variant) {
      hydrated[file] = variant;
    }
  }
  return hydrated;
}
