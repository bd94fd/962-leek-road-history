const OPTIMIZED_PREFIX = '/images/optimized/';

const RUNG_DEFS = [
  { expandedKey: 'full', compactKey: 'f', suffix: 'full' },
  { expandedKey: 'thumbNative', compactKey: 't', suffix: 'thumb' },
  { expandedKey: 'w480', compactKey: '480', suffix: '480w' },
  { expandedKey: 'w640', compactKey: '640', suffix: '640w' },
  { expandedKey: 'w800', compactKey: '800', suffix: '800w' },
  { expandedKey: 'w1200', compactKey: '1200', suffix: '1200w' },
  { expandedKey: 'w1600', compactKey: '1600', suffix: '1600w' },
];

function getFileStem(file) {
  const dotIdx = file.lastIndexOf('.');
  return dotIdx > 0 ? file.slice(0, dotIdx) : file;
}

function buildDerivativeUrl(stem, suffix, hash, ext) {
  return `${OPTIMIZED_PREFIX}${stem}.${suffix}.${hash}.${ext}`;
}

function extractDerivativeHash(url, stem, suffix, ext) {
  if (typeof url !== 'string') {
    throw new Error(`Expected string URL for ${stem}.${suffix}.${ext}, received ${typeof url}`);
  }
  const expectedPrefix = `${OPTIMIZED_PREFIX}${stem}.${suffix}.`;
  const expectedSuffix = `.${ext}`;
  if (!url.startsWith(expectedPrefix) || !url.endsWith(expectedSuffix)) {
    throw new Error(
      `Derivative URL "${url}" does not match expected pattern "${expectedPrefix}<hash>${expectedSuffix}"`
    );
  }
  const hash = url.slice(expectedPrefix.length, url.length - expectedSuffix.length);
  if (!/^[0-9a-f]{8}$/.test(hash)) {
    throw new Error(`Derivative URL "${url}" has invalid 8-char hex hash "${hash}"`);
  }
  return hash;
}

export function isExpandedImageVariant(entry) {
  return Boolean(entry && typeof entry === 'object' && typeof entry.full === 'string');
}

export function compactImageVariant(file, variant) {
  const stem = getFileStem(file);
  const compact = {
    w: variant.width,
    h: variant.height,
    p: variant.profile === 'document-lossless' ? 'd' : 'p',
    ...(variant.focalPosition ? { fp: variant.focalPosition } : {}),
    f: extractDerivativeHash(variant.full, stem, 'full', 'webp'),
  };

  for (const { expandedKey, compactKey, suffix } of RUNG_DEFS) {
    if (expandedKey === 'full') continue;
    if (variant[expandedKey]) {
      compact[compactKey] = extractDerivativeHash(variant[expandedKey], stem, suffix, 'webp');
    }
  }

  if (variant.avif && typeof variant.avif === 'object') {
    const compactAvif = {};
    for (const { expandedKey, compactKey, suffix } of RUNG_DEFS) {
      if (variant.avif[expandedKey]) {
        compactAvif[compactKey] = extractDerivativeHash(
          variant.avif[expandedKey],
          stem,
          suffix,
          'avif'
        );
      }
    }
    compact.a = compactAvif;
  }

  return compact;
}

export function compactImageVariantsMap(variantsMap) {
  const compactMap = {};
  for (const [file, variant] of Object.entries(variantsMap)) {
    compactMap[file] = compactImageVariant(file, variant);
  }
  return compactMap;
}

export function hydrateImageVariant(file, entry) {
  if (!entry || typeof entry !== 'object') return undefined;
  if (isExpandedImageVariant(entry)) return entry;

  const stem = getFileStem(file);
  const variant = {
    width: entry.w,
    height: entry.h,
    profile: entry.p === 'd' ? 'document-lossless' : 'photo',
    ...(entry.fp ? { focalPosition: entry.fp } : {}),
    full: buildDerivativeUrl(stem, 'full', entry.f, 'webp'),
  };

  for (const { expandedKey, compactKey, suffix } of RUNG_DEFS) {
    if (expandedKey === 'full') continue;
    if (entry[compactKey]) {
      variant[expandedKey] = buildDerivativeUrl(stem, suffix, entry[compactKey], 'webp');
    }
  }

  if (entry.a && typeof entry.a === 'object') {
    const avif = {};
    for (const { expandedKey, compactKey, suffix } of RUNG_DEFS) {
      if (entry.a[compactKey]) {
        avif[expandedKey] = buildDerivativeUrl(stem, suffix, entry.a[compactKey], 'avif');
      }
    }
    variant.avif = avif;
  }

  return variant;
}

export function hydrateImageVariantsMap(rawMap) {
  if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return {};
  const hydrated = {};
  for (const [file, entry] of Object.entries(rawMap)) {
    const variant = hydrateImageVariant(file, entry);
    if (variant) {
      hydrated[file] = variant;
    }
  }
  return hydrated;
}
