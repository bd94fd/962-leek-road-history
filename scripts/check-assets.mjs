import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { loadTsModule } from './generate-storytelling-indexes.mjs';
import { hydrateImageVariantsMap } from './lib/image-variant-hydration.mjs';
import { MEDIA_CATALOGS, resolveCatalogPath } from './lib/media-catalogs.mjs';
import { loadTsModules } from './lib/ts-module-loader.mjs';
import { isRawCatalogCreator as isRawCatalogCreatorString } from './sync-commons-assets.mjs';
import {
  escapeMarkdownAlt,
  extractSection4dSlideFiles,
  formatSection4dCreditLine,
  formatSection4dSummary,
} from './sync-dossier-captions.mjs';
import { validateAgainstSchema } from './validate-records.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

const PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');
const OPTIMIZED_IMAGES_DIR = path.join(PUBLIC_IMAGES_DIR, 'optimized');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
const MANIFEST_SCHEMA_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.schema.json');
const COMMONS_SOURCES_PATH = resolveCatalogPath(MEDIA_CATALOGS[0], ROOT);
const PASTTRACK_SOURCES_PATH = resolveCatalogPath(MEDIA_CATALOGS[1], ROOT);
const CRT_SOURCES_PATH = resolveCatalogPath(MEDIA_CATALOGS[2], ROOT);
const VARIANTS_PATH = path.join(ROOT, 'src', 'data', 'imageVariants.json');
const HERO_VARIANT_PATH = path.join(ROOT, 'src', 'data', 'heroVariant.json');
const HERO_MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'heroManifest.json');
const EXPLORE_MEDIA_PATH = path.join(ROOT, 'src', 'data', 'exploreMedia.json');
const LANDING_HERO_MEDIA_PATH = path.join(ROOT, 'src', 'data', 'landingHeroMedia.json');
const EXPLORE_TAB_PATH = path.join(ROOT, 'src', 'components', 'ExploreTab.tsx');
const LOCAL_STORIES_PATH = path.join(ROOT, 'src', 'data', 'localStories.ts');
const LOCAL_STORIES_INDEX_PATH = path.join(ROOT, 'src', 'data', 'localStoriesIndex.ts');
const OVERVIEW_DATA_PATH = path.join(ROOT, 'src', 'data', 'overviewData.ts');
const LANDING_DATA_PATH = path.join(ROOT, 'src', 'data', 'landingData.ts');
const OVERVIEW_EVIDENCE_PATH = path.join(ROOT, 'src', 'data', 'overviewEvidence.ts');
const EVIDENCE_LINK_FILES_PATH = path.join(ROOT, 'src', 'data', 'evidenceLinkFiles.ts');
const COMPONENTS_DIR = path.join(ROOT, 'src', 'components');
const UTILS_DIR = path.join(ROOT, 'src', 'utils');
const INDEX_HTML_PATH = path.join(ROOT, 'index.html');
const PUBLIC_DIR = path.join(ROOT, 'public');
const PUBLIC_MANIFEST_PATH = path.join(PUBLIC_DIR, 'manifest.webmanifest');
const PUBLIC_SW_PATH = path.join(PUBLIC_DIR, 'sw.js');
const APP_PATH = path.join(ROOT, 'src', 'App.tsx');
const DOSSIER_PATH = path.join(ROOT, 'docs', '962_leek_road_dossier.md');
const README_PATH = path.join(ROOT, 'README.md');
const DESIGN_PATH = path.join(ROOT, 'DESIGN.md');
const AGENTS_PATH = path.join(ROOT, 'AGENTS.md');
const HERO_FILE = 'facade_966_964_962_leek_road.png';

const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg']);
const ALLOWED_OPTIMIZED_EXTENSIONS = new Set(['.webp', '.avif']);
const VALID_PROFILES = new Set(['photo', 'document-lossless']);
const VALID_CATEGORIES = new Set([
  'Architecture & 962',
  'Historic Photographs',
  'Maps & Aerials',
  'Archive Records',
  'Geology & Mining',
]);
const REQUIRED_PROVENANCE_FIELDS = [
  'caption',
  'alt',
  'category',
  'source',
  'date',
  'creator',
  'license',
];
const CANONICAL_LICENSE_URLS = new Map([
  ['CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'],
  ['CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'],
  ['CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'],
  ['CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/'],
  ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
  ['CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['CC BY-NC-SA 4.0', 'https://creativecommons.org/licenses/by-nc-sa/4.0/'],
  [
    'Open Government Licence v1.0',
    'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/1/',
  ],
  [
    'Open Government Licence v3.0',
    'https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/',
  ],
  ['ODbL 1.0 / CC BY-SA 2.0', 'https://www.openstreetmap.org/copyright'],
  ['No restrictions', 'https://www.flickr.com/commons/usage/'],
]);
const UK_ARCHIVAL_DATE_REGEX =
  /^(?:(?:[1-9]|[12][0-9]|3[01]) (?:January|February|March|April|May|June|July|August|September|October|November|December) (?:1[5-9][0-9]{2}|20[0-9]{2})|(?:January|February|March|April|May|June|July|August|September|October|November|December) (?:1[5-9][0-9]{2}|20[0-9]{2})|(?:1[5-9][0-9]{2}|20[0-9]{2})(?:–(?:1[5-9][0-9]{2}|20[0-9]{2}))?|c\.(?:1[5-9][0-9]{2}|20[0-9]{2})s?)$/;
const MIN_ALT_LENGTH = 40;

const STANDARD_CATALOG_PARITY_FIELDS = [
  { catalogField: 'date' },
  { catalogField: 'creator' },
  { catalogField: 'license' },
  { catalogField: 'archiveRef' },
  { catalogField: 'sourceUrl' },
  { catalogField: 'caption', requireString: true },
  { catalogField: 'alt', requireString: true },
  { catalogField: 'source', requireString: true },
  { catalogField: 'category', requireString: true },
];

/**
 * Validates a provider source catalog JSON file against `imageManifest.json`,
 * checking file presence, JSON array shape, duplicate filenames, UK archival
 * dates, field parity, trimmed `sourceId` parity, and reverse manifest coverage.
 *
 * @param {{
 *   catalogPath: string,
 *   catalogRelPath: string,
 *   duplicateFileLabel: string,
 *   dateField: string,
 *   manifestPrefix: string,
 *   providerLabel: string,
 *   manifestFiles: Set<string>,
 *   manifestByFile: Map<string, Record<string, unknown>>,
 *   parityFields: Array<{ catalogField: string, manifestField?: string, requireString?: boolean }>,
 *   addError: (msg: string) => void,
 *   beforeManifestCheck?: (args: { entry: Record<string, unknown>, idx: number, ctx: string, file: string, addError: (msg: string) => void }) => void,
 *   afterDateCheck?: (args: { entry: Record<string, unknown>, idx: number, ctx: string, file: string, addError: (msg: string) => void }) => void,
 * }} options
 * @returns {number}
 */
export const DOC_VERIFIED_IMAGE_COUNT_RE =
  /\b(\d[\d,]*)(?:\s+verified\s+(?:local\s+)?(?:images|historic\s+photographs)|-(?:image\s+archival\s+gallery|Image\s+Pictures\s+Gallery|Image\s+Gallery)|\s+images\b)/gi;

export const RETIRED_640W_FILE_RE = /(?:-640w|\.640w\.)/i;

export function validateDocImageCountMentions(docContent, docLabel, liveImageCount, addError) {
  let matchCount = 0;
  for (const m of docContent.matchAll(DOC_VERIFIED_IMAGE_COUNT_RE)) {
    const mentioned = Number(m[1].replace(/,/g, ''));
    const isUnqualifiedImages = /^\s+images$/i.test(m[0].slice(m[1].length));
    if (isUnqualifiedImages && mentioned < 100) {
      continue;
    }
    matchCount += 1;
    if (mentioned !== liveImageCount) {
      addError(`${docLabel}: stale verified image count "${m[0]}" (expected ${liveImageCount})`);
    }
  }
  return matchCount;
}

export function validateDocDerivativeSubCounts(
  docContent,
  docLabel,
  liveWebpCount,
  liveAvifCount,
  addError
) {
  for (const m of docContent.matchAll(/\b(\d[\d,]*)\s+WebP(?!\s+and\s+AVIF)\b/g)) {
    const mentioned = Number(m[1].replace(/,/g, ''));
    if (mentioned >= 100 && mentioned !== liveWebpCount) {
      addError(`${docLabel}: stale WebP derivative count "${m[0]}" (expected ${liveWebpCount})`);
    }
  }
  for (const m of docContent.matchAll(/\b(\d[\d,]*)\s+AVIF\b/g)) {
    const mentioned = Number(m[1].replace(/,/g, ''));
    if (mentioned >= 100 && mentioned !== liveAvifCount) {
      addError(`${docLabel}: stale AVIF derivative count "${m[0]}" (expected ${liveAvifCount})`);
    }
  }
}

export function validateGalleryMetadataHygiene(entry, addError) {
  const file = entry?.file ?? '<unknown>';
  const caption = typeof entry?.caption === 'string' ? entry.caption : '';
  const alt = typeof entry?.alt === 'string' ? entry.alt : '';
  const date = typeof entry?.date === 'string' ? entry.date : '';

  if (/recorded in \d{1,2}\s+[A-Z][a-z]+\s+\d{4}/i.test(caption)) {
    addError(
      `src/data/imageManifest.json (${file}): caption uses "recorded in <DD Month YYYY>" instead of "recorded on"`
    );
  }
  if (/recorded in \d{1,2}\s+[A-Z][a-z]+\s+\d{4}/i.test(alt)) {
    addError(
      `src/data/imageManifest.json (${file}): alt uses "recorded in <DD Month YYYY>" instead of "recorded on"`
    );
  }

  const dupCaption = caption.match(/\b([a-z]{2,})\s+\1\b/i);
  if (dupCaption) {
    addError(
      `src/data/imageManifest.json (${file}): duplicate consecutive word "${dupCaption[0]}" in caption`
    );
  }
  const dupAlt = alt.match(/\b([a-z]{2,})\s+\1\b/i);
  if (dupAlt) {
    addError(
      `src/data/imageManifest.json (${file}): duplicate consecutive word "${dupAlt[0]}" in alt`
    );
  }

  if (/^(\d{4})\s+archival or documentary photograph showing \1\b/i.test(alt)) {
    addError(`src/data/imageManifest.json (${file}): duplicated leading year in alt "${alt}"`);
  }

  const altLeadYear = alt.match(/^(1[789]\d{2}|20[0-2]\d)\b/);
  const dateYears = date.match(/\b(1[789]\d{2}|20[0-2]\d)\b/g);
  if (altLeadYear && dateYears && !dateYears.includes(altLeadYear[1])) {
    addError(
      `src/data/imageManifest.json (${file}): leading year ${altLeadYear[1]} in alt contradicts date "${date}"`
    );
  }

  const rawSlugRe =
    /(?:Commons:[^\s)]+\.(?:jpg|jpeg|png)|photo_wk\/[^\s)]+|\.(?:jpg|jpeg|png|htm|html)\b)/i;
  if (rawSlugRe.test(caption)) {
    addError(
      `src/data/imageManifest.json (${file}): raw filename or slug leaked in caption "${caption}"`
    );
  }
  if (rawSlugRe.test(alt)) {
    addError(`src/data/imageManifest.json (${file}): raw filename or slug leaked in alt "${alt}"`);
  }

  if (/^on-Trent\b/i.test(alt)) {
    addError(`src/data/imageManifest.json (${file}): broken leading "on-Trent" prefix in alt`);
  }
  if (/^on-Trent\b/i.test(caption)) {
    addError(`src/data/imageManifest.json (${file}): broken leading "on-Trent" prefix in caption`);
  }

  if (/Artist:\s*$|drawn at\s*\(/i.test(alt)) {
    addError(
      `src/data/imageManifest.json (${file}): dangling label or truncated scale clause in alt "${alt}"`
    );
  }
  if (alt.length === 260 && !/[.!?)"'’]$/.test(alt.trim())) {
    addError(`src/data/imageManifest.json (${file}): alt appears hard-truncated at 260 characters`);
  }
  if (
    file.startsWith('pasttrack_') &&
    /\.\s+[A-Z]/.test(alt) &&
    !/[.!?)"'’]$/.test(alt.trim()) &&
    !/(?:Stoke-on-Trent|corridor|Bucknall|Canal|dismantling)$/.test(alt.trim())
  ) {
    addError(
      `src/data/imageManifest.json (${file}): multi-sentence Past Track alt appears truncated mid-clause`
    );
  }

  const VERIFIED_JAN_1_FILES = new Set();
  if (/^1 January \d{4}$/i.test(date.trim()) && !VERIFIED_JAN_1_FILES.has(file)) {
    addError(
      `src/data/imageManifest.json (${file}): synthetic "1 January YYYY" placeholder date "${date}"`
    );
  }

  const commonsYearMatch = file.match(/^commons_(1[6-9]\d{2}|20\d{2})_/);
  if (commonsYearMatch && dateYears && !dateYears.includes(commonsYearMatch[1])) {
    addError(
      `src/data/imageManifest.json (${file}): Commons filename year ${commonsYearMatch[1]} contradicts date "${date}"`
    );
  }

  if (/\(\s*\)/.test(caption)) {
    addError(`src/data/imageManifest.json (${file}): empty parentheses "()" in caption`);
  }
  if (/\(\s*\)/.test(alt)) {
    addError(`src/data/imageManifest.json (${file}): empty parentheses "()" in alt`);
  }
}

export const AUDIO_CANONICAL_SAMPLE_RATE = 24000;
export const AUDIO_CANONICAL_BITRATE = 64000;
export const AUDIO_MIN_SEGMENT_PAUSE_SEC = 0.25;
export const FOREIGN_AUDIO_ENCODER_RE = /\b(Lavf63\.1\.102|LAME3\.101|LAME4\.1)\b/;
export const CHATTERBOX_PROVENANCE_TAGS = {
  male: 'chatterbox-turbo:v5:midlands-male',
  female: 'chatterbox-turbo:v5:midlands-female',
};

// Fixed baseline of the 17 remaining pre-provenance MP3 tracks (5 stories + 12 legacy guided:* tracks)
// pinned to their exact current revision in src/data/audioManifest.json. Any re-voiced track with a
// bumped or missing revision must carry a verified CHATTERBOX_PROVENANCE_TAGS ID3v2 tag.
export const GRANDFATHERED_PROVENANCE_TRACKS = new Map([
  ['story:botteslow-eastwood-industrial-corridor', { maxRevision: 2 }],
  ['story:hanley-park-and-joiners-square', { maxRevision: 2 }],
  ['story:deep-pit-sneyd-and-mossfield-disasters', { maxRevision: 2 }],
  ['story:hazelhurst-aqueduct-and-upper-caldon', { maxRevision: 2 }],
  ['guided:chronological-era:tour-1840-turnpike-tithe', { maxRevision: 2 }],
  ['guided:chronological-era:tour-1859-railway-colliery', { maxRevision: 2 }],
  ['guided:chronological-era:tour-1900-trent-terrace', { maxRevision: 2 }],
  ['guided:chronological-era:tour-1917-wwi-wwii', { maxRevision: 2 }],
  ['guided:chronological-era:tour-1950s-renumbering-bentley', { maxRevision: 2 }],
  ['guided:chronological-era:tour-2009-2026-modern-corridor', { maxRevision: 2 }],
  ['guided:industrial-mining-railway:ind-hanley-bucknall-colliery', { maxRevision: 2 }],
  ['guided:industrial-mining-railway:ind-berry-hill-colliery', { maxRevision: 2 }],
  ['guided:industrial-mining-railway:ind-bucknall-northwood-station', { maxRevision: 2 }],
  ['guided:industrial-mining-railway:ind-potteries-loop-line', { maxRevision: 2 }],
  ['guided:industrial-mining-railway:ind-caldon-canal-corridor', { maxRevision: 2 }],
  ['guided:industrial-mining-railway:ind-trent-terrace-miners-railmen', { maxRevision: 2 }],
]);

// Narrow baseline allowlist for pre-existing untouched PR #156 scripts so their genuine
// Midlands MP3 recordings remain byte-identical; all 11 re-voiced and any new stories
// are strictly enforced with zero allowlist.
export const GRANDFATHERED_SPEECH_HYGIENE_TRACKS = new Set([
  'story:statutory-heritage-caldon-and-abbey',
  'story:secret-wwi-gas-depot',
  'story:coal-miners-under-bucknall',
  'story:waterwheel-flint-mill',
  'story:glowing-steel-ivy-house-foundry',
  'story:hanley-pottery-bucknall-new-road',
  'story:eastwood-emma-bridgewater-pottery',
  'story:hanley-park-and-joiners-square',
  'story:carmountside-and-bucknall-war-memorials',
  'story:village-school-and-st-marys',
  'story:bucknall-hospital-and-ash-hall',
  'story:bagnall-and-corridor-churches',
  'story:hazelhurst-aqueduct-and-upper-caldon',
]);

export const SPEECH_HYGIENE_DISCLAIMER_RE =
  /\b(remains unproven pending|remains unproven until|Verified city archives|The National Archives preserves|pending offline Valuation Office|archival verification|catalogue reference|London Gazette notices|Hansard debates)\b/i;
export const SPEECH_HYGIENE_INITIAL_RE = /\b[A-Z]\.\s+[A-Z][a-z]+/;
export const SPEECH_HYGIENE_NUM_POSS_RE = /\b\d+['’]s\b/;
export const SPEECH_HYGIENE_LATIN_CUM_RE = /-cum-/i;
export const SPEECH_HYGIENE_MAX_SENTENCE_WORDS = 45;

export function validateAudioNarrationScriptHygiene({
  trackId,
  segments,
  addError,
  allowlist = GRANDFATHERED_SPEECH_HYGIENE_TRACKS,
  maxSentenceWords = SPEECH_HYGIENE_MAX_SENTENCE_WORDS,
}) {
  if (!trackId.startsWith('story:') || !Array.isArray(segments)) return;
  if (allowlist instanceof Set && allowlist.has(trackId)) return;

  segments.forEach((seg, segIdx) => {
    if (typeof seg !== 'string') return;
    const disclaimerMatch = seg.match(SPEECH_HYGIENE_DISCLAIMER_RE);
    if (disclaimerMatch) {
      addError(
        `src/data/audioNarrationScripts.json (${trackId}.segments[${segIdx}]): raw archival disclaimer or catalogue meta-talk "${disclaimerMatch[0]}"`
      );
    }
    if (SPEECH_HYGIENE_LATIN_CUM_RE.test(seg)) {
      addError(
        `src/data/audioNarrationScripts.json (${trackId}.segments[${segIdx}]): raw Latin "-cum-" phrasing must be normalized for spoken narration`
      );
    }
    const possMatch = seg.match(SPEECH_HYGIENE_NUM_POSS_RE);
    if (possMatch) {
      addError(
        `src/data/audioNarrationScripts.json (${trackId}.segments[${segIdx}]): numeric possessive "${possMatch[0]}" risks TTS misread`
      );
    }
    const initialMatch = seg.match(SPEECH_HYGIENE_INITIAL_RE);
    if (initialMatch) {
      addError(
        `src/data/audioNarrationScripts.json (${trackId}.segments[${segIdx}]): middle-initial period "${initialMatch[0]}" risks mid-name TTS pause`
      );
    }
    const sentences = seg
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const sentence of sentences) {
      const wordCount = sentence.split(/\s+/).length;
      if (wordCount > maxSentenceWords) {
        addError(
          `src/data/audioNarrationScripts.json (${trackId}.segments[${segIdx}]): overlong spoken sentence (${wordCount} words > ${maxSentenceWords} limit)`
        );
      }
    }
  });
}

export function inspectMp3Buffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 4) return null;
  let offset = 0;
  let id3End = 0;
  if (buf.length >= 10 && buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) {
    const size =
      ((buf[6] & 0x7f) << 21) | ((buf[7] & 0x7f) << 14) | ((buf[8] & 0x7f) << 7) | (buf[9] & 0x7f);
    offset = 10 + size;
    id3End = Math.min(buf.length, offset);
  }

  // Scan ID3v2 tag + initial MP3 header/Xing bytes (strip NUL bytes for UTF-16 ID3v2 COMM frames)
  const headerSliceEnd = Math.min(buf.length, Math.max(id3End + 2048, 4096));
  const headerText = buf.subarray(0, headerSliceEnd).toString('latin1').replaceAll('\u0000', '');
  const foreignEncoderMatch = headerText.match(FOREIGN_AUDIO_ENCODER_RE);
  const provenanceMatch = headerText.match(/chatterbox-turbo:v5:midlands-(?:male|female)/);

  const bitratesV1L3 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
  const bitratesV2L3 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
  const ratesV1 = [44100, 48000, 32000, 0];
  const ratesV2 = [22050, 24000, 16000, 0];
  const ratesV25 = [11025, 12000, 8000, 0];

  let totalSec = 0;
  let frames = 0;
  let sampleRate = null;
  let bitrate = null;
  let isMono = null;

  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff || (buf[offset + 1] & 0xe0) !== 0xe0) {
      offset += 1;
      continue;
    }
    const versionBits = (buf[offset + 1] >> 3) & 0x03;
    const layerBits = (buf[offset + 1] >> 1) & 0x03;
    if (versionBits === 1 || layerBits !== 1) {
      offset += 1;
      continue;
    }
    const bitrateIdx = (buf[offset + 2] >> 4) & 0x0f;
    const rateIdx = (buf[offset + 2] >> 2) & 0x03;
    const padding = (buf[offset + 2] >> 1) & 0x01;
    const channelMode = (buf[offset + 3] >> 6) & 0x03;
    const isV1 = versionBits === 3;
    const frameBitrate = (isV1 ? bitratesV1L3[bitrateIdx] : bitratesV2L3[bitrateIdx]) * 1000;
    const frameSampleRate = isV1
      ? ratesV1[rateIdx]
      : versionBits === 2
        ? ratesV2[rateIdx]
        : ratesV25[rateIdx];
    if (!frameBitrate || !frameSampleRate) {
      offset += 1;
      continue;
    }
    const samplesPerFrame = isV1 ? 1152 : 576;
    const frameLen = Math.floor(((samplesPerFrame / 8) * frameBitrate) / frameSampleRate) + padding;
    if (frameLen < 4 || offset + frameLen > buf.length) break;
    if (frames === 0) {
      sampleRate = frameSampleRate;
      bitrate = frameBitrate;
      isMono = channelMode === 3;
    }
    totalSec += samplesPerFrame / frameSampleRate;
    frames += 1;
    offset += frameLen;
  }

  return frames > 0
    ? {
        durationSec: totalSec,
        sampleRate,
        bitrate,
        isMono,
        foreignEncoder: foreignEncoderMatch ? foreignEncoderMatch[1] : null,
        provenanceTag: provenanceMatch ? provenanceMatch[0] : null,
      }
    : null;
}

export function estimateMp3DurationSec(buf) {
  const info = inspectMp3Buffer(buf);
  return info ? info.durationSec : null;
}

export function validateImageVariantDerivatives({
  file,
  variant,
  optimizedDiskFiles,
  referencedOptimizedFiles,
  addError,
}) {
  const checkDerivativePath = (obj, fieldPath, propName, required, expectedExt) => {
    const value = obj?.[propName];
    if (value === undefined) {
      if (required) {
        addError(`src/data/imageVariants.json["${file}"].${fieldPath}: missing required path`);
      }
      return false;
    }
    if (
      typeof value !== 'string' ||
      !value.startsWith('/images/optimized/') ||
      !value.endsWith(expectedExt)
    ) {
      addError(
        `src/data/imageVariants.json["${file}"].${fieldPath}: invalid optimized ${expectedExt} path "${value}"`
      );
      return false;
    }
    const basename = value.slice('/images/optimized/'.length);
    if (!basename || basename.includes('/')) {
      addError(`src/data/imageVariants.json["${file}"].${fieldPath}: invalid filename "${value}"`);
      return false;
    }
    if (RETIRED_640W_FILE_RE.test(basename)) {
      addError(
        `src/data/imageVariants.json["${file}"].${fieldPath}: retired 640w derivative "${basename}" is disallowed`
      );
    }
    referencedOptimizedFiles.add(basename);
    if (!optimizedDiskFiles.has(basename)) {
      addError(
        `src/data/imageVariants.json["${file}"].${fieldPath}: missing file public/images/optimized/${basename}`
      );
    }
    return true;
  };

  if (variant?.w640 !== undefined) {
    addError(
      `src/data/imageVariants.json["${file}"].w640: retired 640w derivative key is disallowed`
    );
  }

  checkDerivativePath(variant, 'full', 'full', true, '.webp');
  checkDerivativePath(variant, 'thumbNative', 'thumbNative', false, '.webp');
  checkDerivativePath(variant, 'w480', 'w480', false, '.webp');
  checkDerivativePath(variant, 'w800', 'w800', false, '.webp');
  checkDerivativePath(variant, 'w1200', 'w1200', false, '.webp');
  checkDerivativePath(variant, 'w1600', 'w1600', false, '.webp');

  if (!variant?.avif || typeof variant.avif !== 'object' || Array.isArray(variant.avif)) {
    addError(`src/data/imageVariants.json["${file}"].avif: missing required non-empty avif object`);
    return;
  }

  if (variant.avif.w640 !== undefined) {
    addError(
      `src/data/imageVariants.json["${file}"].avif.w640: retired 640w AVIF derivative key is disallowed`
    );
  }

  const avifKeys = Object.keys(variant.avif).filter((k) => k !== 'w640');
  if (avifKeys.length === 0) {
    addError(`src/data/imageVariants.json["${file}"].avif: must contain at least one AVIF variant`);
  }

  const isPhoto = variant.profile === 'photo';
  checkDerivativePath(variant.avif, 'avif.full', 'full', isPhoto, '.avif');
  const hasThumbNative = checkDerivativePath(
    variant.avif,
    'avif.thumbNative',
    'thumbNative',
    false,
    '.avif'
  );
  const hasW480 = checkDerivativePath(variant.avif, 'avif.w480', 'w480', false, '.avif');
  const hasW800 = checkDerivativePath(variant.avif, 'avif.w800', 'w800', false, '.avif');
  const hasW1200 = checkDerivativePath(variant.avif, 'avif.w1200', 'w1200', false, '.avif');
  const hasW1600 = checkDerivativePath(variant.avif, 'avif.w1600', 'w1600', false, '.avif');

  if (variant.profile === 'document-lossless') {
    const hasAnyThumb = hasThumbNative || hasW480 || hasW800 || hasW1200 || hasW1600;
    if (!hasAnyThumb) {
      addError(
        `src/data/imageVariants.json["${file}"].avif: document-lossless entry must include at least one AVIF thumbnail`
      );
    }
  }
}

export function validateLandingHeroMedia({
  landingHeroMediaPath,
  expectedHeroFile,
  manifestByFile,
  variantsMap,
  addError,
}) {
  if (!fs.existsSync(landingHeroMediaPath)) {
    addError('Missing required src/data/landingHeroMedia.json');
    return;
  }
  let landingHeroMedia;
  try {
    landingHeroMedia = JSON.parse(fs.readFileSync(landingHeroMediaPath, 'utf8'));
  } catch (err) {
    addError(`Failed to validate src/data/landingHeroMedia.json: ${err.message}`);
    return;
  }
  if (
    !landingHeroMedia ||
    typeof landingHeroMedia !== 'object' ||
    Array.isArray(landingHeroMedia)
  ) {
    addError('src/data/landingHeroMedia.json must be a JSON object');
    return;
  }
  if (!expectedHeroFile) {
    addError(
      'src/data/landingHeroMedia.json: missing configured expectedHeroFile for landing hero validation'
    );
    return;
  }
  if (landingHeroMedia.file !== expectedHeroFile) {
    addError(
      `src/data/landingHeroMedia.json: file "${landingHeroMedia.file}" does not match configured landing hero "${expectedHeroFile}"`
    );
  }
  const expectedManifest = manifestByFile.get(expectedHeroFile);
  const expectedVariant = variantsMap?.[expectedHeroFile];
  if (!expectedManifest) {
    addError(
      `src/data/landingHeroMedia.json: expected hero "${expectedHeroFile}" not found in src/data/imageManifest.json`
    );
    return;
  }
  if (!expectedVariant) {
    addError(
      `src/data/landingHeroMedia.json: expected hero "${expectedHeroFile}" not found in src/data/imageVariants.json`
    );
    return;
  }
  if (landingHeroMedia.alt !== expectedManifest.alt) {
    addError(
      `src/data/landingHeroMedia.json: alt is out of sync with src/data/imageManifest.json["${expectedHeroFile}"]`
    );
  }
  if (JSON.stringify(landingHeroMedia.variant) !== JSON.stringify(expectedVariant)) {
    addError(
      `src/data/landingHeroMedia.json: variant is out of sync with hydrated src/data/imageVariants.json["${expectedHeroFile}"]`
    );
  }
}

export function validateAudioManifest({
  audioManifestPath,
  publicAudioDir,
  audioNarrationScriptsPath = null,
  expectedTrackKeys = null,
  generateAudioScriptPath = null,
  swPath = null,
  durationToleranceSec = 1.5,
  addError,
}) {
  if (!fs.existsSync(audioManifestPath)) {
    addError('Missing required src/data/audioManifest.json');
    return;
  }

  let audioManifest;
  try {
    audioManifest = JSON.parse(fs.readFileSync(audioManifestPath, 'utf8'));
  } catch (err) {
    addError(`Failed to parse src/data/audioManifest.json: ${err.message}`);
    return;
  }

  if (!audioManifest || typeof audioManifest !== 'object' || Array.isArray(audioManifest)) {
    addError('src/data/audioManifest.json: root payload must be a JSON object');
    return;
  }

  const tracks = audioManifest.tracks;
  if (!tracks || typeof tracks !== 'object' || Array.isArray(tracks)) {
    addError('src/data/audioManifest.json: missing required "tracks" object');
    return;
  }

  const manifestVersion = audioManifest.version;
  if (!Number.isInteger(manifestVersion) || manifestVersion < 1) {
    addError(
      `src/data/audioManifest.json: version must be a positive integer (got ${manifestVersion})`
    );
  }
  if (generateAudioScriptPath && fs.existsSync(generateAudioScriptPath)) {
    const pyText = fs.readFileSync(generateAudioScriptPath, 'utf8');
    const pyMatch = pyText.match(/^MANIFEST_VERSION\s*=\s*(\d+)/m);
    if (!pyMatch) {
      addError('scripts/generate-audio-tours.py: missing MANIFEST_VERSION constant');
    } else if (Number(pyMatch[1]) !== manifestVersion) {
      addError(
        `Audio version mismatch: scripts/generate-audio-tours.py MANIFEST_VERSION=${pyMatch[1]} !== src/data/audioManifest.json version=${manifestVersion}`
      );
    }
  }
  if (swPath && fs.existsSync(swPath)) {
    const swText = fs.readFileSync(swPath, 'utf8');
    const swMatch = swText.match(
      /const\s+AUDIO_CACHE\s*=\s*['"]bucknall-archive-audio-v(\d+)(?:-[a-f0-9]+)?['"]/
    );
    if (!swMatch) {
      addError('public/sw.js: missing AUDIO_CACHE bucknall-archive-audio-v<N> constant');
    } else if (Number(swMatch[1]) <= manifestVersion) {
      addError(
        `Audio cache version lag: public/sw.js AUDIO_CACHE=v${swMatch[1]} lags behind src/data/audioManifest.json version=${manifestVersion} (expected v${manifestVersion + 1} or newer)`
      );
    }
  }

  const referencedAudioFiles = new Set();
  const trackKeys = Object.keys(tracks);

  if (expectedTrackKeys instanceof Set) {
    for (const expectedKey of expectedTrackKeys) {
      if (!Object.hasOwn(tracks, expectedKey)) {
        addError(`src/data/audioManifest.json: missing expected track key "${expectedKey}"`);
      }
    }
    for (const actualKey of trackKeys) {
      if (!expectedTrackKeys.has(actualKey)) {
        addError(`src/data/audioManifest.json: unexpected track key "${actualKey}"`);
      }
    }
  }

  let narrationScriptsTracks = null;
  if (audioNarrationScriptsPath) {
    if (!fs.existsSync(audioNarrationScriptsPath)) {
      addError(`Missing required audio narration scripts file: ${audioNarrationScriptsPath}`);
    } else {
      try {
        const scriptsJson = JSON.parse(fs.readFileSync(audioNarrationScriptsPath, 'utf8'));
        if (
          !scriptsJson ||
          typeof scriptsJson !== 'object' ||
          !scriptsJson.tracks ||
          typeof scriptsJson.tracks !== 'object' ||
          Array.isArray(scriptsJson.tracks)
        ) {
          addError('src/data/audioNarrationScripts.json: missing required "tracks" object');
        } else {
          narrationScriptsTracks = scriptsJson.tracks;
          for (const scriptKey of Object.keys(narrationScriptsTracks)) {
            if (!Object.hasOwn(tracks, scriptKey)) {
              addError(
                `src/data/audioManifest.json: missing track "${scriptKey}" defined in src/data/audioNarrationScripts.json`
              );
            }
          }
          for (const manifestKey of trackKeys) {
            if (!Object.hasOwn(narrationScriptsTracks, manifestKey)) {
              addError(
                `src/data/audioNarrationScripts.json: missing narration script for track "${manifestKey}" in src/data/audioManifest.json`
              );
            }
          }
        }
      } catch (err) {
        addError(`Failed to parse src/data/audioNarrationScripts.json: ${err.message}`);
      }
    }
  }

  for (const [trackId, voices] of Object.entries(tracks)) {
    const maleRev = voices?.male?.revision;
    const femaleRev = voices?.female?.revision;
    if (!Number.isInteger(maleRev) || maleRev < 1) {
      addError(
        `src/data/audioManifest.json (${trackId}.male): revision must be a positive integer (got ${maleRev})`
      );
    }
    if (!Number.isInteger(femaleRev) || femaleRev < 1) {
      addError(
        `src/data/audioManifest.json (${trackId}.female): revision must be a positive integer (got ${femaleRev})`
      );
    }
    if (
      Number.isInteger(maleRev) &&
      maleRev >= 1 &&
      Number.isInteger(femaleRev) &&
      femaleRev >= 1 &&
      maleRev !== femaleRev
    ) {
      addError(
        `src/data/audioManifest.json (${trackId}): male revision (${maleRev}) does not match female revision (${femaleRev})`
      );
    }
    const expectedScriptSegments = narrationScriptsTracks?.[trackId]?.segments;
    if (Array.isArray(expectedScriptSegments)) {
      validateAudioNarrationScriptHygiene({
        trackId,
        segments: expectedScriptSegments,
        addError,
      });
    }
    for (const voiceKey of ['male', 'female']) {
      const track = voices?.[voiceKey];
      if (!track || typeof track.src !== 'string' || !track.src.trim()) {
        addError(`src/data/audioManifest.json (${trackId}.${voiceKey}): missing track src`);
        continue;
      }
      if (!track.src.startsWith('/audio/')) {
        addError(
          `src/data/audioManifest.json (${trackId}.${voiceKey}): track src "${track.src}" must start with "/audio/"`
        );
        continue;
      }
      const relAudio = track.src.slice('/audio/'.length);
      if (!relAudio || relAudio.includes('..') || !relAudio.endsWith('.mp3')) {
        addError(
          `src/data/audioManifest.json (${trackId}.${voiceKey}): invalid MP3 track src "${track.src}"`
        );
        continue;
      }
      referencedAudioFiles.add(relAudio);
      const diskAudioPath = path.join(publicAudioDir, relAudio);
      if (!fs.existsSync(diskAudioPath) || !fs.statSync(diskAudioPath).isFile()) {
        addError(
          `src/data/audioManifest.json (${trackId}.${voiceKey}): missing MP3 file on disk at public/audio/${relAudio}`
        );
      } else if (fs.statSync(diskAudioPath).size === 0) {
        addError(
          `src/data/audioManifest.json (${trackId}.${voiceKey}): empty (0-byte) MP3 file on disk at public/audio/${relAudio}`
        );
      } else {
        const mp3Info = inspectMp3Buffer(fs.readFileSync(diskAudioPath));
        if (!mp3Info) {
          addError(
            `src/data/audioManifest.json (${trackId}.${voiceKey}): invalid or unreadable MP3 frames in public/audio/${relAudio}`
          );
        } else {
          if (
            typeof track.durationSec === 'number' &&
            Number.isFinite(track.durationSec) &&
            Math.abs(mp3Info.durationSec - track.durationSec) > durationToleranceSec
          ) {
            addError(
              `src/data/audioManifest.json (${trackId}.${voiceKey}): durationSec ${track.durationSec}s drifts from disk MP3 ${mp3Info.durationSec.toFixed(2)}s (tolerance ${durationToleranceSec}s)`
            );
          }
          if (
            mp3Info.sampleRate !== AUDIO_CANONICAL_SAMPLE_RATE ||
            mp3Info.bitrate !== AUDIO_CANONICAL_BITRATE ||
            !mp3Info.isMono
          ) {
            addError(
              `src/data/audioManifest.json (${trackId}.${voiceKey}): non-canonical MP3 format (got ${mp3Info.sampleRate} Hz, ${Math.round((mp3Info.bitrate ?? 0) / 1000)} kbps, ${mp3Info.isMono ? 'mono' : 'stereo'}; expected 24000 Hz, 64 kbps, mono)`
            );
          }
          if (mp3Info.foreignEncoder) {
            addError(
              `src/data/audioManifest.json (${trackId}.${voiceKey}): rejected foreign non-Chatterbox encoder fingerprint "${mp3Info.foreignEncoder}" in public/audio/${relAudio}`
            );
          }
          const grandfathered = GRANDFATHERED_PROVENANCE_TRACKS.get(trackId);
          const isGrandfatheredAtRevision =
            Boolean(grandfathered) &&
            typeof track.revision === 'number' &&
            Number.isInteger(track.revision) &&
            track.revision <= grandfathered.maxRevision;
          if (!isGrandfatheredAtRevision) {
            const expectedTag = CHATTERBOX_PROVENANCE_TAGS[voiceKey];
            if (mp3Info.provenanceTag !== expectedTag) {
              addError(
                `src/data/audioManifest.json (${trackId}.${voiceKey}): missing Chatterbox-Turbo v5 provenance tag "${expectedTag}" in public/audio/${relAudio} (got ${mp3Info.provenanceTag ?? 'none'})`
              );
            }
          }
        }
      }
      if (
        typeof track.durationSec !== 'number' ||
        !Number.isFinite(track.durationSec) ||
        track.durationSec <= 0
      ) {
        addError(
          `src/data/audioManifest.json (${trackId}.${voiceKey}): durationSec must be a positive number`
        );
      }
      if (!Array.isArray(track.segments) || track.segments.length === 0) {
        addError(
          `src/data/audioManifest.json (${trackId}.${voiceKey}): missing or empty segments array`
        );
      } else {
        if (
          Array.isArray(expectedScriptSegments) &&
          track.segments.length !== expectedScriptSegments.length
        ) {
          addError(
            `src/data/audioManifest.json (${trackId}.${voiceKey}): segment count (${track.segments.length}) does not match src/data/audioNarrationScripts.json (${expectedScriptSegments.length})`
          );
        }
        let prevEnd = -0.01;
        for (let sIdx = 0; sIdx < track.segments.length; sIdx += 1) {
          const seg = track.segments[sIdx];
          const startSec = seg?.startSec;
          const endSec = seg?.endSec;
          if (
            typeof startSec !== 'number' ||
            !Number.isFinite(startSec) ||
            startSec < 0 ||
            typeof endSec !== 'number' ||
            !Number.isFinite(endSec) ||
            endSec < 0 ||
            startSec < prevEnd - 0.05 ||
            endSec <= startSec ||
            endSec > track.durationSec + 0.1
          ) {
            addError(
              `src/data/audioManifest.json (${trackId}.${voiceKey}.segments[${sIdx}]): non-monotonic or out-of-range timestamps (${startSec}..${endSec} vs duration ${track.durationSec})`
            );
          } else if (sIdx > 0 && startSec - prevEnd < AUDIO_MIN_SEGMENT_PAUSE_SEC) {
            addError(
              `src/data/audioManifest.json (${trackId}.${voiceKey}.segments[${sIdx}]): missing documentary inter-segment pause (${(startSec - prevEnd).toFixed(2)}s < ${AUDIO_MIN_SEGMENT_PAUSE_SEC}s)`
            );
          }
          if (typeof endSec === 'number' && Number.isFinite(endSec)) {
            prevEnd = endSec;
          }
        }
      }
    }
  }

  if (fs.existsSync(publicAudioDir) && fs.statSync(publicAudioDir).isDirectory()) {
    const walkPublicAudio = (dir, prefix = '') => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walkPublicAudio(full, rel);
        } else if (entry.isFile() && entry.name.endsWith('.mp3')) {
          if (!referencedAudioFiles.has(rel)) {
            addError(
              `public/audio/${rel}: orphaned MP3 file not referenced in src/data/audioManifest.json`
            );
          }
        }
      }
    };
    walkPublicAudio(publicAudioDir);
  }
}

export function validateSourceCatalog({
  catalogPath,
  catalogRelPath,
  duplicateFileLabel,
  dateField,
  manifestPrefix,
  providerLabel,
  manifestFiles,
  manifestByFile,
  parityFields,
  addError,
  beforeManifestCheck,
  afterDateCheck,
}) {
  if (!fs.existsSync(catalogPath)) {
    addError(`Missing catalog file: ${catalogRelPath}`);
    return 0;
  }

  try {
    const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    if (!Array.isArray(catalog)) {
      addError(`${catalogRelPath} must be a JSON array`);
      return 0;
    }

    const catalogFiles = new Set();
    catalog.forEach((entry, idx) => {
      const ctx = `${catalogRelPath}[${idx}]`;
      const file = typeof entry?.file === 'string' ? entry.file.trim() : '';
      if (!file) {
        addError(`${ctx}: missing or empty "file"`);
        return;
      }
      if (catalogFiles.has(file)) {
        addError(`${ctx}: ${duplicateFileLabel} "${file}"`);
      }
      catalogFiles.add(file);

      beforeManifestCheck?.({ entry, idx, ctx, file, addError });

      if (!manifestFiles.has(file)) {
        addError(`${ctx}: catalog file "${file}" is missing from src/data/imageManifest.json`);
      }

      const dateValue = entry[dateField];
      if (typeof dateValue !== 'string' || !UK_ARCHIVAL_DATE_REGEX.test(dateValue.trim())) {
        addError(`${ctx} (${file}): ${dateField} "${dateValue}" must match UkArchivalDate format`);
      }

      afterDateCheck?.({ entry, idx, ctx, file, addError });

      const manifestEntry = manifestByFile.get(file);
      if (manifestEntry) {
        for (const {
          catalogField,
          manifestField = catalogField,
          requireString = false,
        } of parityFields) {
          if (requireString && typeof entry[catalogField] !== 'string') {
            continue;
          }
          if (entry[catalogField] !== manifestEntry[manifestField]) {
            addError(
              `${ctx} (${file}): ${catalogField} "${entry[catalogField]}" does not match imageManifest.json ${manifestField} "${manifestEntry[manifestField]}"`
            );
          }
        }

        const catalogSourceId =
          typeof entry.sourceId === 'string' && entry.sourceId.trim()
            ? entry.sourceId.trim()
            : undefined;
        const manifestSourceId =
          typeof manifestEntry.sourceId === 'string' && manifestEntry.sourceId.trim()
            ? manifestEntry.sourceId.trim()
            : undefined;
        if (catalogSourceId !== manifestSourceId) {
          addError(
            `${ctx} (${file}): sourceId "${catalogSourceId ?? 'undefined'}" does not match imageManifest.json sourceId "${manifestSourceId ?? 'undefined'}"`
          );
        }
      }
    });

    for (const file of manifestFiles) {
      if (file.startsWith(manifestPrefix) && !catalogFiles.has(file)) {
        addError(
          `${catalogRelPath}: missing catalog entry for ${providerLabel} manifest file "${file}"`
        );
      }
    }

    return catalog.length;
  } catch (err) {
    addError(`Failed to read/parse ${catalogRelPath}: ${err.message}`);
    return 0;
  }
}

/**
 * Scans `public/images/` for valid files and detects duplicate binaries using
 * `stat.size` bucketing so only size-collision buckets are read and SHA-256 hashed.
 *
 * @param {string} [publicImagesDir]
 * @param {string} [rootDir]
 * @returns {{ diskFiles: Set<string>, errors: string[], hashedCount: number }}
 */
/**
 * Validates `src/data/imageManifest.json` entries (`file`, `caption`, `alt`, `sourceUrl`)
 * against `src/data/homonymExclusions.json` while honoring `corridorExceptions`
 * (e.g. Stockton Brook Caldon Canal photographs).
 */
export function validateImageManifestHomonyms({
  manifestEntries,
  homonymConfig = JSON.parse(
    fs.readFileSync(path.join(ROOT, 'src', 'data', 'homonymExclusions.json'), 'utf8')
  ),
  addError,
}) {
  const patterns = (homonymConfig?.homonymPatterns || []).map((raw) => ({
    raw,
    regex: new RegExp(raw, 'i'),
  }));
  const exceptions = (homonymConfig?.corridorExceptions || []).map((ex) => ({
    pattern: ex.pattern,
    requiredContext: ex.requiredContext ? new RegExp(ex.requiredContext, 'i') : null,
  }));

  for (const entry of manifestEntries || []) {
    const file = entry?.file || '(unknown)';
    const combinedContext = [entry?.file, entry?.caption, entry?.alt, entry?.sourceUrl]
      .filter((v) => typeof v === 'string' && v.trim())
      .join(' ');
    const fields = [
      ['file', entry?.file],
      ['caption', entry?.caption],
      ['alt', entry?.alt],
      ['sourceUrl', entry?.sourceUrl],
    ];
    for (const [fieldName, rawValue] of fields) {
      if (typeof rawValue !== 'string' || !rawValue.trim()) continue;
      // Strip explicit disambiguation caveats like "(exclude ...)" or "(distinct from ...)"
      const cleaned = rawValue.replace(/\((?:exclude|distinct from)[^)]*\)/gi, '');
      for (const { raw, regex } of patterns) {
        if (!regex.test(cleaned)) continue;
        const isExcepted = exceptions.some(
          (ex) =>
            ex.pattern === raw && ex.requiredContext && ex.requiredContext.test(combinedContext)
        );
        if (isExcepted) continue;
        addError(
          `src/data/imageManifest.json (${file}): ${fieldName} matched excluded homonym pattern ${raw}`
        );
        break;
      }
    }
  }
}

export function validateImageLinkageScope({
  manifestEntries,
  mappedFiles,
  linkedFiles,
  storyFiles = new Set(),
  addError,
}) {
  const validScopes = new Set(['story_only_corridor', 'wider_potteries_unpinned']);
  for (const entry of manifestEntries) {
    const scope = entry.linkageScope;
    if (scope !== undefined && !validScopes.has(scope)) {
      addError(
        `src/data/imageManifest.json (${entry.file}): invalid linkageScope "${scope}" (expected "story_only_corridor" or "wider_potteries_unpinned")`
      );
    }
    if (
      (scope === 'story_only_corridor' || scope === 'wider_potteries_unpinned') &&
      mappedFiles.has(entry.file)
    ) {
      addError(
        `src/data/imageManifest.json (${entry.file}): linkageScope "${scope}" contradicts src/data/landmarkIndex.ts — plate is pinned to a map landmark; remove linkageScope`
      );
    }
    if (scope === 'wider_potteries_unpinned') {
      if (entry.mapCoords !== undefined && entry.mapCoords !== null) {
        addError(
          `src/data/imageManifest.json (${entry.file}): linkageScope "wider_potteries_unpinned" must not carry mapCoords`
        );
      }
      if (storyFiles.has(entry.file)) {
        addError(
          `src/data/imageManifest.json (${entry.file}): linkageScope "wider_potteries_unpinned" must not be linked in Story covers or inline photo cues`
        );
      }
    }
    const isHistoricPhotoOrAerial =
      entry.category === 'Historic Photographs' ||
      (entry.file.startsWith('bfa_') && !entry.file.startsWith('bfa_map_'));
    if (
      isHistoricPhotoOrAerial &&
      scope !== 'wider_potteries_unpinned' &&
      scope !== 'story_only_corridor' &&
      !linkedFiles.has(entry.file)
    ) {
      addError(
        `Unlinked historic photograph / aerial "${entry.file}" (${entry.category}) is not referenced in src/data/mapData.ts or src/data/localStories.ts`
      );
    }
  }
}

export function scanPublicImagesDir(publicImagesDir = PUBLIC_IMAGES_DIR, rootDir = ROOT) {
  const scanErrors = [];
  const diskFiles = new Set();
  let hashedCount = 0;

  if (!fs.existsSync(publicImagesDir)) {
    scanErrors.push(`Missing directory: ${path.relative(rootDir, publicImagesDir)}`);
    return { diskFiles, errors: scanErrors, hashedCount };
  }

  const filesBySize = new Map();
  const entries = fs.readdirSync(publicImagesDir, { withFileTypes: true });
  for (const entry of entries) {
    const relPath = path.join('public', 'images', entry.name);
    if (entry.isDirectory() && entry.name === 'optimized') {
      continue;
    }
    if (!entry.isFile()) {
      scanErrors.push(`Unexpected non-file entry in public/images/: ${relPath}`);
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      scanErrors.push(
        `Disallowed image extension (${ext || 'none'}) in ${relPath}; allowed: .png, .jpg`
      );
    }
    const fullPath = path.join(publicImagesDir, entry.name);
    const stat = fs.statSync(fullPath);
    if (stat.size === 0) {
      scanErrors.push(`Empty image file (0 bytes): ${relPath}`);
    } else {
      let bucket = filesBySize.get(stat.size);
      if (!bucket) {
        bucket = [];
        filesBySize.set(stat.size, bucket);
      }
      bucket.push({ name: entry.name, fullPath });
    }
    diskFiles.add(entry.name);
  }

  const sha256Map = new Map();
  for (const bucket of filesBySize.values()) {
    if (bucket.length <= 1) continue;
    for (const { name, fullPath } of bucket) {
      hashedCount += 1;
      const hash = crypto.createHash('sha256').update(fs.readFileSync(fullPath)).digest('hex');
      if (sha256Map.has(hash)) {
        scanErrors.push(
          `Duplicate image binary (SHA-256 ${hash.slice(0, 12)}): "${name}" duplicates "${sha256Map.get(hash)}"`
        );
      } else {
        sha256Map.set(hash, name);
      }
    }
  }

  return { diskFiles, errors: scanErrors, hashedCount };
}

async function runCheckAssets() {
  const errors = [];

  function addError(message) {
    errors.push(message);
  }

  function validateOptionalHttpsUrl(value, fieldName, context) {
    if (value === undefined) return;
    if (typeof value !== 'string' || !value.trim()) {
      addError(`${context}: "${fieldName}" must be a non-empty string if provided`);
      return;
    }
    try {
      const parsed = new URL(value.trim());
      if (parsed.protocol !== 'https:') {
        addError(`${context}: "${fieldName}" must use https: (got "${parsed.protocol}")`);
      }
    } catch {
      addError(`${context}: "${fieldName}" is not a valid URL ("${value}")`);
    }
  }

  // 1. Validate public/images/ directory + duplicate SHA-256 detection (allowing public/images/optimized/)
  const { diskFiles, errors: publicImagesErrors } = scanPublicImagesDir(PUBLIC_IMAGES_DIR, ROOT);
  for (const err of publicImagesErrors) {
    addError(err);
  }

  // 2. Validate src/data/imageManifest.json against Draft 2020-12 JSON Schema + structured provenance
  const manifestFiles = new Set();
  const manifestCaptionByFile = new Map();
  const seenArchiveRefs = new Map();
  let manifestEntries = [];
  let manifestParsedOk = false;
  try {
    const raw = fs.readFileSync(MANIFEST_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      addError(`src/data/imageManifest.json must be a JSON array`);
    } else {
      manifestEntries = parsed;
      manifestParsedOk = true;
    }
  } catch (err) {
    addError(`Failed to read/parse src/data/imageManifest.json: ${err.message}`);
  }

  if (!fs.existsSync(MANIFEST_SCHEMA_PATH)) {
    addError('Missing JSON Schema: src/data/imageManifest.schema.json');
  } else if (manifestParsedOk) {
    try {
      const manifestSchema = JSON.parse(fs.readFileSync(MANIFEST_SCHEMA_PATH, 'utf8'));
      const schemaErrors = validateAgainstSchema(
        manifestEntries,
        manifestSchema,
        manifestSchema,
        'src/data/imageManifest.json'
      );
      for (const schemaErr of schemaErrors) {
        addError(schemaErr);
      }
    } catch (err) {
      addError(`Failed to read/validate src/data/imageManifest.schema.json: ${err.message}`);
    }
  }

  const seenAlts = new Map();
  const DISALLOWED_SOURCE_VARIANTS = new Map([
    ['Geograph Britain and Ireland / Wikimedia Commons', 'Wikimedia Commons / Geograph'],
    ['Wikimedia Commons / British Library', 'British Library / Wikimedia Commons'],
    [
      'Wikimedia Commons / Bibliothèque nationale de France',
      'Bibliothèque nationale de France / Wikimedia Commons',
    ],
    [
      'Wikimedia Commons / Yale Center for British Art',
      'Yale Center for British Art / Wikimedia Commons',
    ],
    [
      'Wikimedia Commons / The National Churches Trust',
      'The National Churches Trust / Wikimedia Commons',
    ],
    ['Historic England / Britain from Above', 'Historic England / Britain from Above (Aerofilms)'],
    ['Rightmove Sold House Prices (ST1 6AT)', 'Rightmove Sold House Prices Archive'],
    ['ThePotteries.org Local Archive (Steven Birks)', 'ThePotteries.org'],
    ['ThePotteries.org (Steven Birks Local History Archive)', 'ThePotteries.org'],
    ['ThePotteries.org Local Heritage Archive (Steven Birks)', 'ThePotteries.org'],
    ['ThePotteries.org Local Archive', 'ThePotteries.org'],
    ['ThePotteries.org Local Heritage Archive (Steven Birks / Sean Simms)', 'ThePotteries.org'],
    ['ThePotteries.org Photo of the Week 076 (Ewart Morris)', 'ThePotteries.org'],
    ['ThePotteries.org (Peter Longshaw late-1960s collection)', 'ThePotteries.org'],
    ['ThePotteries.org (from William Adams, an Old English Potter, 1904)', 'ThePotteries.org'],
    ['Staffordshire Sentinel Business Reference Guide (via ThePotteries.org)', 'ThePotteries.org'],
    ['ThePotteries.org / Stoke Sentinel Archive (Bert Bentley)', 'ThePotteries.org'],
  ]);
  const ANNOTATED_FILENAME_YEAR_EXCEPTIONS = new Set([
    // Filename preserves thepotteries.org source slug (1670); Plot's Natural History of Staffordshire map was surveyed 1682–1686.
    'potteries_walks_abbey_hulton_plot_1670.jpg',
    // Filename preserves thepotteries.org ingestion slug (2000); Northwood Park layout plan dates to 1898–1907.
    'potteries_2000_parks_northwood_1_plan.jpg',
    'commons_2007_ivy_house_road_lift_bridge_hanley_geograph_34457.jpg',
    'commons_2019_old_milemarker_by_the_caldon_canal_milton_geogra.jpg',
    'commons_2019_replica_milemarker_by_the_caldon_canal_stoke_on.jpg',
    'commons_2019_old_milemarker_by_the_caldon_canal_etruria_junct.jpg',
    'commons_2007_canal_footbridge_in_etruria_geograph_315835.jpg',
    'commons_2007_etruria_staircase_lock_geograph_315836.jpg',
    'commons_2019_botteslow_road_bridge_near_hanley_stoke_on_trent.jpg',
    'commons_2019_canal_at_planet_lock_near_shelton_stoke_on_trent.jpg',
    'commons_2008_dsc08449_hanley_railway_station.jpg',
    'commons_2019_new_footbridge_across_the_caldon_canal_near_hanl.jpg',
    'commons_2020_caldon_canal_by_stoke_on_trent_college_geograph.jpg',
    'commons_2019_caldon_canal_near_joiner_s_square_in_stoke_on_tr.jpg',
    'commons_2008_birches_head_pub.jpg',
    'commons_2021_lake_in_central_forest_park_hanley_geograph_6727.jpg',
    'nrm_1930s_1993_8117_lms_staffordshire_potteries_poster.jpg',
    'nrm_1930s_1986_9095_lms_north_stafford_hotel_poster.jpg',
    'nrm_1950s_1983_5236_56031_daily_herald_shelton_works.jpg',
    'nrm_1950s_1983_5236_56033_daily_herald_shelton_works.jpg',
    'nrm_undated_1986_8856_nsr_rudyard_lake_poster.jpg',
    'potteries_photo_wk_2010_sids_oct_2009.jpg',
  ]);

  manifestEntries.forEach((entry, index) => {
    const ctx = `src/data/imageManifest.json[${index}]`;
    if (!entry || typeof entry !== 'object') {
      addError(`${ctx}: entry must be an object`);
      return;
    }
    const file = typeof entry.file === 'string' ? entry.file.trim() : '';

    if (!file) {
      addError(`${ctx}: missing or empty "file"`);
    } else {
      if (manifestFiles.has(file)) {
        addError(`${ctx}: duplicate file entry "${file}"`);
      }
      manifestFiles.add(file);
      if (typeof entry.caption === 'string' && entry.caption.trim()) {
        manifestCaptionByFile.set(file, escapeMarkdownAlt(entry.caption.trim()));
      }
      if (!diskFiles.has(file)) {
        addError(`${ctx}: file "${file}" not found in public/images/`);
      }
    }

    for (const field of REQUIRED_PROVENANCE_FIELDS) {
      const val = typeof entry[field] === 'string' ? entry[field].trim() : '';
      if (!val) {
        addError(
          `${ctx} (${file || 'unknown'}): missing or empty required provenance field "${field}"`
        );
      }
    }

    if (typeof entry.alt === 'string' && entry.alt.trim()) {
      const trimmedAlt = entry.alt.trim();
      const trimmedCaption = typeof entry.caption === 'string' ? entry.caption.trim() : '';
      if (trimmedAlt.length < MIN_ALT_LENGTH) {
        addError(
          `${ctx} (${file || 'unknown'}): "alt" must be at least ${MIN_ALT_LENGTH} characters (got ${trimmedAlt.length})`
        );
      }
      if (trimmedCaption && trimmedAlt.toLowerCase() === trimmedCaption.toLowerCase()) {
        addError(`${ctx} (${file || 'unknown'}): "alt" must be distinct from "caption"`);
      }
      const altKey = trimmedAlt.toLowerCase();
      if (seenAlts.has(altKey)) {
        addError(
          `${ctx} (${file || 'unknown'}): duplicate "alt" text (already used by "${seenAlts.get(altKey)}")`
        );
      } else {
        seenAlts.set(altKey, file);
      }
      if (
        /\btaken on\s+(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{4}\b/i.test(
          trimmedAlt
        )
      ) {
        addError(
          `${ctx} (${file || 'unknown'}): grammatical error in "alt" ("taken on <Month YYYY>" — use "taken in <Month YYYY>")`
        );
      }
    }

    if (typeof entry.caption === 'string') {
      const cap = entry.caption.trim();
      if (/^Collection\s*[—–-]/i.test(cap)) {
        addError(
          `${ctx} (${file || 'unknown'}): generic placeholder caption "${cap}" must be rewritten to a descriptive title`
        );
      }
      if (/—\s*ThePotteries\.org local history archive\b/i.test(cap)) {
        addError(
          `${ctx} (${file || 'unknown'}): raw-slug ThePotteries.org caption "${cap}" must be rewritten to a descriptive title`
        );
      }
    }

    if (
      typeof entry.creator === 'string' &&
      /\bUnknown\s+author\s+Unknown\s+author\b/i.test(entry.creator)
    ) {
      addError(`${ctx} (${file || 'unknown'}): duplicated creator token in "${entry.creator}"`);
    }

    if (typeof entry.source === 'string') {
      const srcVal = entry.source.trim();
      if (DISALLOWED_SOURCE_VARIANTS.has(srcVal)) {
        addError(
          `${ctx} (${file || 'unknown'}): non-canonical source "${srcVal}" — use "${DISALLOWED_SOURCE_VARIANTS.get(srcVal)}"`
        );
      }
      if (/^Wellcome Collection \(IIIF /i.test(srcVal)) {
        addError(
          `${ctx} (${file || 'unknown'}): Wellcome IIIF ID leaked into source "${srcVal}" — use "Wellcome Collection" and keep IIIF ID in archiveRef`
        );
      }
    }

    if (file && typeof entry.date === 'string' && !ANNOTATED_FILENAME_YEAR_EXCEPTIONS.has(file)) {
      const yearMatch = file.match(/(?:^|[_-])((?:1[5-9]|20)\d{2})(?:[_.-]|$)/);
      if (yearMatch) {
        const slugYear = yearMatch[1];
        if (entry.date.trim() === 'Undated' || !entry.date.includes(slugYear)) {
          addError(
            `${ctx} (${file}): unannotated filename-year mismatch (slug year ${slugYear}, manifest date "${entry.date}")`
          );
        }
      }
    }

    if (
      typeof entry.category === 'string' &&
      entry.category.trim() &&
      !VALID_CATEGORIES.has(entry.category.trim())
    ) {
      addError(`${ctx} (${file || 'unknown'}): invalid category "${entry.category}"`);
    }

    if (entry.archiveRef !== undefined) {
      const ref = typeof entry.archiveRef === 'string' ? entry.archiveRef.trim() : '';
      if (!ref) {
        addError(`${ctx} (${file || 'unknown'}): "archiveRef" must be non-empty when present`);
      } else if (seenArchiveRefs.has(ref)) {
        addError(
          `${ctx} (${file || 'unknown'}): duplicate archiveRef "${ref}" (already used by "${seenArchiveRefs.get(ref)}")`
        );
      } else {
        seenArchiveRefs.set(ref, file);
      }
    }

    validateOptionalHttpsUrl(entry.sourceUrl, 'sourceUrl', `${ctx} (${file || 'unknown'})`);
    validateOptionalHttpsUrl(entry.licenseUrl, 'licenseUrl', `${ctx} (${file || 'unknown'})`);

    if (typeof entry.sourceId !== 'string' || !entry.sourceId.trim()) {
      addError(`${ctx} (${file || 'unknown'}): missing or empty required "sourceId"`);
    }

    if (
      typeof entry.sourceUrl === 'string' &&
      /^https?:\/\/thepotteries\.org\//i.test(entry.sourceUrl.trim())
    ) {
      addError(
        `${ctx} (${file || 'unknown'}): non-canonical thepotteries.org URL "${entry.sourceUrl}" (use https://www.thepotteries.org/)`
      );
    }

    if (typeof entry.creator === 'string' && isRawCatalogCreatorString(entry.creator)) {
      addError(
        `${ctx} (${file || 'unknown'}): raw library catalog string in creator "${entry.creator}"`
      );
    }

    const trimmedLicense = typeof entry.license === 'string' ? entry.license.trim() : '';
    if (trimmedLicense === 'Public domain' && entry.licenseUrl) {
      addError(
        `${ctx} (${file || 'unknown'}): license "Public domain" must omit licenseUrl (got "${entry.licenseUrl}")`
      );
    }

    const expectedLicenseUrl = trimmedLicense
      ? CANONICAL_LICENSE_URLS.get(trimmedLicense)
      : undefined;
    if (expectedLicenseUrl && entry.licenseUrl !== expectedLicenseUrl) {
      addError(
        `${ctx} (${file || 'unknown'}): license "${entry.license}" must use canonical licenseUrl "${expectedLicenseUrl}" (got "${entry.licenseUrl ?? 'undefined'}")`
      );
    }
  });

  const manifestByFile = new Map(manifestEntries.map((e) => [e.file, e]));

  // 2a. Validate src/data/commonsSources.json parity with commons_* manifest files
  const commonsCatalogCount = validateSourceCatalog({
    catalogPath: COMMONS_SOURCES_PATH,
    catalogRelPath: 'src/data/commonsSources.json',
    duplicateFileLabel: 'duplicate catalog entry',
    dateField: 'dateFallback',
    manifestPrefix: 'commons_',
    providerLabel: 'commons',
    manifestFiles,
    manifestByFile,
    parityFields: [
      { catalogField: 'dateFallback', manifestField: 'date' },
      { catalogField: 'creatorFallback', manifestField: 'creator', requireString: true },
      { catalogField: 'licenseFallback', manifestField: 'license' },
      { catalogField: 'caption', requireString: true },
      { catalogField: 'alt', requireString: true },
      { catalogField: 'source', requireString: true },
      { catalogField: 'category', requireString: true },
    ],
    addError,
    afterDateCheck: ({ entry, ctx, file }) => {
      const expectedLicUrl =
        typeof entry.licenseFallback === 'string'
          ? CANONICAL_LICENSE_URLS.get(entry.licenseFallback.trim())
          : undefined;
      if (entry.licenseFallback === 'Public domain' && entry.licenseUrlFallback) {
        addError(
          `${ctx} (${file}): licenseFallback "Public domain" must omit licenseUrlFallback (got "${entry.licenseUrlFallback}")`
        );
      }
      if (expectedLicUrl && entry.licenseUrlFallback !== expectedLicUrl) {
        addError(
          `${ctx} (${file}): licenseFallback "${entry.licenseFallback}" must use canonical licenseUrlFallback "${expectedLicUrl}" (got "${entry.licenseUrlFallback ?? 'undefined'}")`
        );
      }
      if (
        typeof entry.creatorFallback === 'string' &&
        isRawCatalogCreatorString(entry.creatorFallback)
      ) {
        addError(
          `${ctx} (${file}): raw library catalog string in creatorFallback "${entry.creatorFallback}"`
        );
      }
    },
  });

  // 2a-ii. Validate src/data/pastTrackSources.json parity with pasttrack_* manifest files
  const ptResourceIds = new Set();
  const pastTrackCatalogCount = validateSourceCatalog({
    catalogPath: PASTTRACK_SOURCES_PATH,
    catalogRelPath: 'src/data/pastTrackSources.json',
    duplicateFileLabel: 'duplicate catalog file',
    dateField: 'date',
    manifestPrefix: 'pasttrack_',
    providerLabel: 'pasttrack',
    manifestFiles,
    manifestByFile,
    parityFields: STANDARD_CATALOG_PARITY_FIELDS,
    addError,
    beforeManifestCheck: ({ entry, ctx, file }) => {
      const resourceId = typeof entry?.resourceId === 'string' ? entry.resourceId.trim() : '';
      if (!resourceId) {
        addError(`${ctx} (${file}): missing or empty "resourceId"`);
      } else if (ptResourceIds.has(resourceId)) {
        addError(`${ctx} (${file}): duplicate resourceId "${resourceId}"`);
      } else {
        ptResourceIds.add(resourceId);
      }
    },
    afterDateCheck: ({ entry, ctx, file }) => {
      validateOptionalHttpsUrl(entry.sourceUrl, 'sourceUrl', `${ctx} (${file})`);
      if (!entry.sourceUrl) {
        addError(`${ctx} (${file}): missing required "sourceUrl"`);
      }
    },
  });

  // 2a-iii. Validate src/data/canalRiverTrustSources.json parity with crt_* manifest files
  const crtPlateKeys = new Set();
  const crtCatalogCount = validateSourceCatalog({
    catalogPath: CRT_SOURCES_PATH,
    catalogRelPath: 'src/data/canalRiverTrustSources.json',
    duplicateFileLabel: 'duplicate catalog file',
    dateField: 'date',
    manifestPrefix: 'crt_',
    providerLabel: 'crt',
    manifestFiles,
    manifestByFile,
    parityFields: STANDARD_CATALOG_PARITY_FIELDS,
    addError,
    beforeManifestCheck: ({ entry, ctx, file }) => {
      const recordSlug = typeof entry?.recordSlug === 'string' ? entry.recordSlug.trim() : '';
      const plateIndex = entry?.plateIndex;
      if (!recordSlug) {
        addError(`${ctx} (${file}): missing or empty "recordSlug"`);
      }
      if (!Number.isInteger(plateIndex) || plateIndex < 0) {
        addError(`${ctx} (${file}): invalid "plateIndex" (${plateIndex})`);
      } else if (recordSlug) {
        const plateKey = `${recordSlug}#${plateIndex}`;
        if (crtPlateKeys.has(plateKey)) {
          addError(`${ctx} (${file}): duplicate recordSlug/plateIndex "${plateKey}"`);
        } else {
          crtPlateKeys.add(plateKey);
        }
      }
    },
    afterDateCheck: ({ entry, ctx, file }) => {
      validateOptionalHttpsUrl(entry.sourceUrl, 'sourceUrl', `${ctx} (${file})`);
      if (!entry.sourceUrl) {
        addError(`${ctx} (${file}): missing required "sourceUrl"`);
      }
    },
  });

  // Check for orphaned files on disk not in manifest
  for (const file of diskFiles) {
    if (!manifestFiles.has(file)) {
      addError(
        `Orphaned image in public/images/${file} is not listed in src/data/imageManifest.json`
      );
    }
  }

  // 2b. Validate public/images/optimized/ and src/data/imageVariants.json parity
  const optimizedDiskFiles = new Set();
  if (!fs.existsSync(OPTIMIZED_IMAGES_DIR)) {
    addError('Missing directory: public/images/optimized (run npm run optimize:images)');
  } else {
    for (const entry of fs.readdirSync(OPTIMIZED_IMAGES_DIR, { withFileTypes: true })) {
      const relPath = path.join('public', 'images', 'optimized', entry.name);
      if (!entry.isFile()) {
        addError(`Unexpected non-file entry in public/images/optimized/: ${relPath}`);
        continue;
      }
      const optExt = path.extname(entry.name).toLowerCase();
      if (!ALLOWED_OPTIMIZED_EXTENSIONS.has(optExt)) {
        addError(`Unexpected derivative format in public/images/optimized/: ${relPath}`);
        continue;
      }
      const stat = fs.statSync(path.join(OPTIMIZED_IMAGES_DIR, entry.name));
      if (stat.size === 0) {
        addError(`Empty optimized derivative (0 bytes): ${relPath}`);
      }
      optimizedDiskFiles.add(entry.name);
    }
  }

  let variantsMap = null;
  const referencedOptimizedFiles = new Set();
  try {
    const rawVariantsMap = JSON.parse(fs.readFileSync(VARIANTS_PATH, 'utf8'));
    if (!rawVariantsMap || typeof rawVariantsMap !== 'object' || Array.isArray(rawVariantsMap)) {
      addError('src/data/imageVariants.json must be a JSON object keyed by filename');
      variantsMap = null;
    } else {
      variantsMap = hydrateImageVariantsMap(rawVariantsMap);
    }
  } catch (err) {
    addError(`Failed to read/parse src/data/imageVariants.json: ${err.message}`);
  }

  if (variantsMap) {
    for (const file of manifestFiles) {
      const variant = variantsMap[file];
      if (!variant || typeof variant !== 'object') {
        addError(`src/data/imageVariants.json: missing variant entry for "${file}"`);
        continue;
      }
      if (!Number.isInteger(variant.width) || variant.width <= 0) {
        addError(`src/data/imageVariants.json["${file}"]: invalid width "${variant.width}"`);
      }
      if (!Number.isInteger(variant.height) || variant.height <= 0) {
        addError(`src/data/imageVariants.json["${file}"]: invalid height "${variant.height}"`);
      }
      if (!VALID_PROFILES.has(variant.profile)) {
        addError(`src/data/imageVariants.json["${file}"]: invalid profile "${variant.profile}"`);
      }

      validateImageVariantDerivatives({
        file,
        variant,
        optimizedDiskFiles,
        referencedOptimizedFiles,
        addError,
      });
    }

    for (const key of Object.keys(variantsMap)) {
      if (!manifestFiles.has(key)) {
        addError(
          `src/data/imageVariants.json: stale key "${key}" not present in src/data/imageManifest.json`
        );
      }
    }

    for (const optFile of optimizedDiskFiles) {
      if (RETIRED_640W_FILE_RE.test(optFile)) {
        addError(
          `Retired 640w derivative public/images/optimized/${optFile} is disallowed (use 480/800/1200/1600)`
        );
      }
      if (!referencedOptimizedFiles.has(optFile)) {
        addError(
          `Orphaned derivative public/images/optimized/${optFile} is not referenced in src/data/imageVariants.json`
        );
      }
    }

    // Validate heroVariant.json (Our House hero) and index.html Explore landing hero AVIF preload
    try {
      const heroVariant = JSON.parse(fs.readFileSync(HERO_VARIANT_PATH, 'utf8'));
      if (JSON.stringify(heroVariant) !== JSON.stringify(variantsMap[HERO_FILE])) {
        addError(
          `src/data/heroVariant.json is out of sync with src/data/imageVariants.json["${HERO_FILE}"]`
        );
      }
      if (fs.existsSync(INDEX_HTML_PATH) && fs.existsSync(LANDING_HERO_MEDIA_PATH)) {
        const html = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
        const landingHeroFile = 'commons_2011_goodwin_filling_the_ladle.jpg';
        const landingVariant = variantsMap[landingHeroFile];
        const landingAvif = landingVariant?.avif;
        if (!landingVariant || !landingAvif) {
          addError(
            `src/data/imageVariants.json: missing AVIF variants for Explore landing hero "${landingHeroFile}"`
          );
        } else {
          const preloadTagMatch = html.match(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*>/i);
          if (!preloadTagMatch) {
            addError('index.html: missing <link rel="preload" as="image"> for Explore hero');
          } else {
            const preloadTag = preloadTagMatch[0];
            if (!/type="image\/avif"/i.test(preloadTag)) {
              addError('index.html: Explore hero preload must declare type="image/avif"');
            }
            const preloadSizesMatch = preloadTag.match(/imagesizes="([^"]+)"/i);
            const exploreTabSource = fs.existsSync(EXPLORE_TAB_PATH)
              ? fs.readFileSync(EXPLORE_TAB_PATH, 'utf8')
              : '';
            const exploreHeroPictureMatch = exploreTabSource.match(
              /<ResponsivePicture\b[\s\S]*?fetchPriority="high"[\s\S]*?\/>/
            );
            const exploreHeroSizesMatch = exploreHeroPictureMatch?.[0].match(/sizes="([^"]+)"/);
            if (!preloadSizesMatch) {
              addError('index.html: Explore hero preload must declare an imagesizes attribute');
            } else if (!exploreHeroSizesMatch) {
              addError(
                'src/components/ExploreTab.tsx: could not locate split hero ResponsivePicture sizes prop'
              );
            } else if (preloadSizesMatch[1] !== exploreHeroSizesMatch[1]) {
              addError(
                `index.html: Explore hero preload imagesizes="${preloadSizesMatch[1]}" must match src/components/ExploreTab.tsx sizes="${exploreHeroSizesMatch[1]}"`
              );
            }
            if (!/fetchpriority="high"/i.test(preloadTag)) {
              addError('index.html: Explore hero preload must declare fetchpriority="high"');
            }
            if (preloadTag.includes('facade_966_964_962_leek_road')) {
              addError(
                'index.html: Explore hero preload must not preload stale facade_966_964_962_leek_road'
              );
            }
            const expectedAvifPaths = [
              landingAvif.w480,
              landingAvif.w640,
              landingAvif.w800,
              landingAvif.w1200,
              landingAvif.w1600,
              ...(landingAvif.w1600 ? [] : [landingAvif.thumbNative ?? landingAvif.full]),
            ].filter(Boolean);
            for (const expectedPath of expectedAvifPaths) {
              if (!preloadTag.includes(expectedPath)) {
                addError(`index.html: Explore hero AVIF preload is missing "${expectedPath}"`);
              }
            }
          }
        }
      }
    } catch (err) {
      addError(
        `Failed to validate src/data/heroVariant.json or index.html preload: ${err.message}`
      );
    }
  }

  // Validate GALLERY_COUNT, heroManifest.json, exploreMedia.json, and OVERVIEW_EVIDENCE_STUBS parity
  if (fs.existsSync(OVERVIEW_DATA_PATH)) {
    const overviewContent = fs.readFileSync(OVERVIEW_DATA_PATH, 'utf8');
    const literalCountMatch = overviewContent.match(/export const GALLERY_COUNT\s*=\s*(\d+)\s*;/);
    if (!literalCountMatch) {
      addError('src/data/overviewData.ts: missing static literal GALLERY_COUNT export');
    } else if (Number(literalCountMatch[1]) !== manifestFiles.size) {
      addError(
        `src/data/overviewData.ts: GALLERY_COUNT (${literalCountMatch[1]}) does not match imageManifest.json count (${manifestFiles.size})`
      );
    }
    if (/from\s+['"]\.\/imageManifest\.json['"]/.test(overviewContent)) {
      addError(
        'src/data/overviewData.ts: must not statically import ./imageManifest.json (keep Overview entry chunk decoupled from the image manifest)'
      );
    }
    if (!/from\s+['"]\.\/heroManifest\.json['"]/.test(overviewContent)) {
      addError('src/data/overviewData.ts: expected static import from ./heroManifest.json');
    }

    const canonicalHero = manifestEntries.find((entry) => entry.file === HERO_FILE);
    if (!canonicalHero) {
      addError(`src/data/imageManifest.json: missing canonical hero entry "${HERO_FILE}"`);
    } else {
      try {
        const heroManifest = JSON.parse(fs.readFileSync(HERO_MANIFEST_PATH, 'utf8'));
        if (JSON.stringify(heroManifest) !== JSON.stringify(canonicalHero)) {
          addError(
            `src/data/heroManifest.json is out of sync with src/data/imageManifest.json["${HERO_FILE}"] (run "npm run optimize:images")`
          );
        }
      } catch (err) {
        addError(`Failed to validate src/data/heroManifest.json: ${err.message}`);
      }
    }
  }

  if (fs.existsSync(LANDING_DATA_PATH)) {
    const landingContent = fs.readFileSync(LANDING_DATA_PATH, 'utf8');
    const landingGalleryMatch = landingContent.match(/export const GALLERY_COUNT\s*=\s*(\d+)\s*;/);
    if (!landingGalleryMatch) {
      addError('src/data/landingData.ts: missing static literal GALLERY_COUNT export');
    } else if (Number(landingGalleryMatch[1]) !== manifestFiles.size) {
      addError(
        `src/data/landingData.ts: GALLERY_COUNT (${landingGalleryMatch[1]}) does not match imageManifest.json count (${manifestFiles.size})`
      );
    }
  }

  if (fs.existsSync(LOCAL_STORIES_INDEX_PATH) && variantsMap) {
    const localStoriesIndexContent = fs.readFileSync(LOCAL_STORIES_INDEX_PATH, 'utf8');
    const expectedExploreFiles = [
      ...new Set(
        [...localStoriesIndexContent.matchAll(/heroImageFile:\s*['"]([^'"]+)['"]/g)].map(
          (m) => m[1]
        )
      ),
    ];
    const manifestByFile = new Map(manifestEntries.map((entry) => [entry.file, entry]));
    try {
      const exploreMedia = JSON.parse(fs.readFileSync(EXPLORE_MEDIA_PATH, 'utf8'));
      if (!exploreMedia || typeof exploreMedia !== 'object' || Array.isArray(exploreMedia)) {
        addError('src/data/exploreMedia.json must be a JSON object keyed by filename');
      } else {
        for (const file of expectedExploreFiles) {
          const expectedManifest = manifestByFile.get(file);
          const expectedVariant = variantsMap[file];
          const actual = exploreMedia[file];
          if (!expectedManifest) {
            addError(
              `src/data/localStoriesIndex.ts: heroImageFile "${file}" does not exist in src/data/imageManifest.json`
            );
          }
          if (!actual) {
            addError(
              `src/data/exploreMedia.json: missing entry for localStoriesIndex heroImageFile "${file}" (run "npm run optimize:images")`
            );
            continue;
          }
          if (
            !expectedManifest ||
            !expectedVariant ||
            actual.file !== expectedManifest.file ||
            actual.alt !== expectedManifest.alt ||
            JSON.stringify(actual.variant) !== JSON.stringify(expectedVariant)
          ) {
            addError(
              `src/data/exploreMedia.json["${file}"] is out of sync with imageManifest.json / imageVariants.json (run "npm run optimize:images")`
            );
          }
        }
        const expectedSet = new Set(expectedExploreFiles);
        for (const key of Object.keys(exploreMedia)) {
          if (!expectedSet.has(key)) {
            addError(
              `src/data/exploreMedia.json: stale key "${key}" not referenced as heroImageFile in src/data/localStoriesIndex.ts`
            );
          }
        }
      }
    } catch (err) {
      addError(`Failed to validate src/data/exploreMedia.json: ${err.message}`);
    }

    validateLandingHeroMedia({
      landingHeroMediaPath: LANDING_HERO_MEDIA_PATH,
      expectedHeroFile: 'commons_2011_goodwin_filling_the_ladle.jpg',
      manifestByFile,
      variantsMap,
      addError,
    });
  }

  if (fs.existsSync(EXPLORE_TAB_PATH)) {
    const exploreTabContent = fs.readFileSync(EXPLORE_TAB_PATH, 'utf8');
    if (/from\s+['"]\.\.\/data\/galleryData['"]/.test(exploreTabContent)) {
      addError(
        'src/components/ExploreTab.tsx: must not statically import ../data/galleryData (use ../data/exploreMedia.json to keep the entry bundle decoupled from imageManifest.json)'
      );
    }
  }

  if (fs.existsSync(OVERVIEW_EVIDENCE_PATH)) {
    const evidenceContent = fs.readFileSync(OVERVIEW_EVIDENCE_PATH, 'utf8');
    const manifestByFile = new Map(manifestEntries.map((entry) => [entry.file, entry]));
    const stubFileMatches = [...evidenceContent.matchAll(/'([a-z0-9_.-]+\.(?:png|jpg))'/gi)].map(
      (m) => m[1]
    );
    if (stubFileMatches.length === 0) {
      addError('src/data/overviewEvidence.ts: no Overview evidence stubs found');
    }
    for (const stubFile of stubFileMatches) {
      if (!manifestByFile.has(stubFile)) {
        addError(
          `src/data/overviewEvidence.ts: stub file "${stubFile}" does not exist in src/data/imageManifest.json`
        );
      }
    }
  }

  // 3. Validate docs/962_leek_road_dossier.md image references & caption parity
  const dossierFiles = new Set();
  if (!fs.existsSync(DOSSIER_PATH)) {
    addError(`Missing dossier file: docs/962_leek_road_dossier.md`);
  } else {
    const dossierContent = fs.readFileSync(DOSSIER_PATH, 'utf8');
    const lines = dossierContent.split(/\r?\n/);
    const mdImageRegex = /!\[((?:\\.|[^\]])*)\]\(([^)]+)\)/g;

    lines.forEach((line, idx) => {
      const lineNum = idx + 1;
      for (const match of line.matchAll(mdImageRegex)) {
        const currentAlt = match[1];
        const target = match[2].trim();
        if (/^https?:\/\//i.test(target)) {
          continue;
        }
        if (!target.startsWith('../public/images/')) {
          addError(
            `docs/962_leek_road_dossier.md:${lineNum}: unexpected local image path "${target}" (expected ../public/images/...)`
          );
          continue;
        }
        const filename = target.slice('../public/images/'.length);
        if (!filename || filename.includes('/')) {
          addError(
            `docs/962_leek_road_dossier.md:${lineNum}: invalid image filename in "${target}"`
          );
          continue;
        }
        dossierFiles.add(filename);
        if (!diskFiles.has(filename)) {
          addError(
            `docs/962_leek_road_dossier.md:${lineNum}: referenced image "${target}" does not exist in public/images/`
          );
        }
        if (!manifestFiles.has(filename)) {
          addError(
            `docs/962_leek_road_dossier.md:${lineNum}: referenced image "${filename}" is missing from src/data/imageManifest.json`
          );
        } else {
          const expectedCaption = manifestCaptionByFile.get(filename);
          if (expectedCaption !== undefined && currentAlt !== expectedCaption) {
            addError(
              `docs/962_leek_road_dossier.md:${lineNum}: caption mismatch for "${filename}" (run "npm run sync:dossier")\n      expected: ${expectedCaption}\n      actual:   ${currentAlt}`
            );
          }
        }
      }
    });

    // Bidirectional parity: every disk/manifest image must be referenced in dossier
    for (const file of diskFiles) {
      if (!dossierFiles.has(file)) {
        addError(`Image public/images/${file} is not referenced in docs/962_leek_road_dossier.md`);
      }
    }

    // Verify dossier total image count & Section 4D numbered credits parity
    const dossierCountMatch = dossierContent.match(/\*\*(\d+)\s+verified images total\*\*/i);
    if (!dossierCountMatch) {
      addError(
        'docs/962_leek_road_dossier.md: missing "**N verified images total**" count in Section 4D'
      );
    } else if (Number(dossierCountMatch[1]) !== manifestFiles.size) {
      addError(
        `docs/962_leek_road_dossier.md: Section 4D image count (${dossierCountMatch[1]}) does not match imageManifest.json (${manifestFiles.size}) — run "npm run sync:dossier"`
      );
    }

    const creditsBlockMatch = dossierContent.match(
      /<!-- sync:section-4d-credits:start -->([\s\S]*?)<!-- sync:section-4d-credits:end -->/
    );
    const summaryBlockMatch = dossierContent.match(
      /<!-- sync:section-4d-summary:start -->([\s\S]*?)<!-- sync:section-4d-summary:end -->/
    );
    const section4dSlides = extractSection4dSlideFiles(dossierContent);
    const manifestByFileForDossier = new Map(manifestEntries.map((entry) => [entry.file, entry]));
    if (!summaryBlockMatch) {
      addError(
        'docs/962_leek_road_dossier.md: missing sync:section-4d-summary markers in Section 4D (run "npm run sync:dossier")'
      );
    } else {
      const expectedSummary = formatSection4dSummary(
        commonsCatalogCount,
        pastTrackCatalogCount,
        crtCatalogCount,
        section4dSlides.length
      );
      if (summaryBlockMatch[1].trim() !== expectedSummary) {
        addError(
          `docs/962_leek_road_dossier.md: Section 4D summary is out of sync (run "npm run sync:dossier")\n      expected: ${expectedSummary}\n      actual:   ${summaryBlockMatch[1].trim()}`
        );
      }
    }
    if (!creditsBlockMatch) {
      addError(
        'docs/962_leek_road_dossier.md: missing sync:section-4d-credits markers in Section 4D'
      );
    } else {
      const creditEntries = creditsBlockMatch[1]
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => /^\d+\.\s+/.test(l));
      if (creditEntries.length !== section4dSlides.length) {
        addError(
          `docs/962_leek_road_dossier.md: Section 4D has ${creditEntries.length} numbered credit(s) for ${section4dSlides.length} carousel slide(s) — run "npm run sync:dossier"`
        );
      } else {
        section4dSlides.forEach((slideFile, idx) => {
          const manifestEntry = manifestByFileForDossier.get(slideFile);
          if (!manifestEntry) return;
          const expectedCredit = formatSection4dCreditLine(manifestEntry, idx);
          if (creditEntries[idx] !== expectedCredit) {
            addError(
              `docs/962_leek_road_dossier.md: Section 4D credit #${idx + 1} for "${slideFile}" is out of sync (run "npm run sync:dossier")\n      expected: ${expectedCredit}\n      actual:   ${creditEntries[idx]}`
            );
          }
        });
      }
    }
  }

  // 4. Validate static image references in src/App.tsx, src/data/overviewData.ts, src/data/evidenceLinks.ts, and non-test src/components/
  function collectNonTestComponentFiles(dir, prefix = 'src/components') {
    if (!fs.existsSync(dir)) return [];
    const results = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const label = `${prefix}/${entry.name}`;
      if (entry.isDirectory()) {
        results.push(...collectNonTestComponentFiles(full, label));
      } else if (
        entry.isFile() &&
        /\.(?:ts|tsx)$/.test(entry.name) &&
        !/\.(?:test|spec)\.(?:ts|tsx)$/.test(entry.name)
      ) {
        results.push([label, full]);
      }
    }
    return results;
  }

  const appReferencedFiles = new Set();
  const staticScanTargets = [
    ['src/App.tsx', APP_PATH],
    ['src/data/overviewData.ts', OVERVIEW_DATA_PATH],
    ['src/data/evidenceLinkFiles.ts', EVIDENCE_LINK_FILES_PATH],
    ...collectNonTestComponentFiles(COMPONENTS_DIR, 'src/components'),
    ...collectNonTestComponentFiles(UTILS_DIR, 'src/utils'),
  ];

  for (const [label, filePath] of staticScanTargets) {
    if (!fs.existsSync(filePath)) {
      addError(`Missing application file: ${label}`);
      continue;
    }
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split(/\r?\n/);
    const staticImgPathRegex = /['"`]\/images\/([^'"`${}]+)['"`]/g;
    const filePropRegex = /(?:\bfile\s*:\s*|\bHERO_FILE\s*=\s*)['"]([^'"]+\.(?:png|jpg))['"]/gi;
    const evidenceFileLiteralRegex = /['"]([a-z0-9_.-]+\.(?:png|jpg))['"]/gi;

    lines.forEach((line, idx) => {
      const lineNum = idx + 1;
      for (const match of line.matchAll(staticImgPathRegex)) {
        const filename = match[1].trim();
        if (filename.startsWith('optimized/')) {
          const optimizedName = filename.slice('optimized/'.length);
          if (optimizedName && !optimizedDiskFiles.has(optimizedName)) {
            addError(
              `${label}:${lineNum}: referenced "/images/${filename}" does not exist in public/images/optimized/`
            );
          }
          continue;
        }
        appReferencedFiles.add(filename);
        if (!diskFiles.has(filename)) {
          addError(
            `${label}:${lineNum}: referenced "/images/${filename}" does not exist in public/images/`
          );
        }
        if (!manifestFiles.has(filename)) {
          addError(
            `${label}:${lineNum}: referenced "/images/${filename}" is missing from src/data/imageManifest.json`
          );
        }
      }
      for (const match of line.matchAll(filePropRegex)) {
        const filename = match[1].trim();
        appReferencedFiles.add(filename);
        if (!diskFiles.has(filename)) {
          addError(
            `${label}:${lineNum}: referenced file "${filename}" does not exist in public/images/`
          );
        }
        if (!manifestFiles.has(filename)) {
          addError(
            `${label}:${lineNum}: referenced file "${filename}" is missing from src/data/imageManifest.json`
          );
        }
      }
      if (label === 'src/data/evidenceLinkFiles.ts' || label === 'src/utils/offlineTrails.ts') {
        for (const match of line.matchAll(evidenceFileLiteralRegex)) {
          const filename = match[1].trim();
          appReferencedFiles.add(filename);
          if (!diskFiles.has(filename)) {
            addError(
              `${label}:${lineNum}: referenced evidence file "${filename}" does not exist in public/images/`
            );
          }
          if (!manifestFiles.has(filename)) {
            addError(
              `${label}:${lineNum}: referenced evidence file "${filename}" is missing from src/data/imageManifest.json`
            );
          }
        }
      }
    });
  }

  if (!diskFiles.has(HERO_FILE) || !manifestFiles.has(HERO_FILE)) {
    addError(
      `Hero image "${HERO_FILE}" must exist in both public/images/ and src/data/imageManifest.json`
    );
  }

  if (appReferencedFiles.size === 0) {
    addError(
      `src/App.tsx / src/data/overviewData.ts: expected at least one static image reference`
    );
  }

  // 5. Verify README.md, DESIGN.md, and AGENTS.md exist and document live verified image & derivative counts
  const liveImageCount = manifestFiles.size;
  const liveOptimizedCount = optimizedDiskFiles.size;
  let liveWebpCount = 0;
  let liveAvifCount = 0;
  for (const f of optimizedDiskFiles) {
    if (f.endsWith('.webp')) liveWebpCount += 1;
    else if (f.endsWith('.avif')) liveAvifCount += 1;
  }
  const liveImageCountPattern = new RegExp(
    `\\b(?:${liveImageCount}|${liveImageCount.toLocaleString('en-GB')})\\b`
  );
  const liveOptimizedCountPattern = new RegExp(
    `\\b(?:${liveOptimizedCount}|${liveOptimizedCount.toLocaleString('en-GB')})\\b`
  );
  for (const [docLabel, docPath] of [
    ['README.md', README_PATH],
    ['DESIGN.md', DESIGN_PATH],
    ['AGENTS.md', AGENTS_PATH],
  ]) {
    if (!fs.existsSync(docPath)) {
      addError(`Missing documentation file: ${docLabel}`);
      continue;
    }
    const docContent = fs.readFileSync(docPath, 'utf8');
    if (
      !/imageManifest\.json|verified\s+(?:local\s+)?(?:images|plates|historic\s+photographs)/i.test(
        docContent
      )
    ) {
      addError(`${docLabel}: expected documentation of the verified image archive`);
    }
    if (!liveImageCountPattern.test(docContent)) {
      addError(
        `${docLabel}: missing live verified image count (${liveImageCount} from src/data/imageManifest.json)`
      );
    }
    if (
      (docLabel === 'README.md' || docLabel === 'AGENTS.md') &&
      !liveOptimizedCountPattern.test(docContent)
    ) {
      addError(
        `${docLabel}: missing live optimized derivative count (${liveOptimizedCount} from public/images/optimized/)`
      );
    }
    // Check ALL numeric mentions of derivatives and verified images (prevent stale duplicates)
    for (const m of docContent.matchAll(
      /\b(\d[\d,]*)\s+(?:optimized\s+WebP\s+and\s+AVIF\s+derivatives|WebP\s+and\s+AVIF\s+files|files:\s*\d[\d,]*\s+WebP)/gi
    )) {
      const mentioned = Number(m[1].replace(/,/g, ''));
      if (mentioned !== liveOptimizedCount) {
        addError(
          `${docLabel}: stale optimized derivative count "${m[0]}" (expected ${liveOptimizedCount})`
        );
      }
    }
    validateDocImageCountMentions(docContent, docLabel, liveImageCount, addError);
    if (docLabel === 'README.md' || docLabel === 'AGENTS.md') {
      validateDocDerivativeSubCounts(docContent, docLabel, liveWebpCount, liveAvifCount, addError);
    }
  }

  // 5a-ii. Reject any verified ../public/images/ embed inside the dossier unverified appendix
  if (fs.existsSync(DOSSIER_PATH)) {
    const dossierText = fs.readFileSync(DOSSIER_PATH, 'utf8');
    const appendixHeading = '## Appendix: Open Verification Questions & Unverified Hypotheses';
    const appendixIdx = dossierText.indexOf(appendixHeading);
    if (appendixIdx !== -1) {
      const appendixBody = dossierText.slice(appendixIdx);
      const strayEmbeds = [
        ...appendixBody.matchAll(/!\[[^\]]*\]\(\.\.\/public\/images\/([^)\s]+)\)/g),
      ];
      if (strayEmbeds.length > 0) {
        addError(
          `docs/962_leek_road_dossier.md: found ${strayEmbeds.length} verified image embed(s) inside the unverified Appendix (first: ${strayEmbeds[0][1]})`
        );
      }
    }
  }

  // 5a-iii. Validate src/data/audioManifest.json parity against public/audio/, LOCAL_STORIES, and GUIDED_TOURS
  const AUDIO_MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'audioManifest.json');
  const PUBLIC_AUDIO_DIR = path.join(ROOT, 'public', 'audio');
  const expectedAudioTrackKeys = new Set();
  try {
    const [storiesMod, mapDataMod] = await loadTsModules([
      LOCAL_STORIES_PATH,
      path.join(ROOT, 'src', 'data', 'mapData.ts'),
    ]);
    for (const story of storiesMod.LOCAL_STORIES ?? []) {
      if (story?.id) expectedAudioTrackKeys.add(`story:${story.id}`);
    }
    for (const tour of mapDataMod.GUIDED_TOURS ?? []) {
      for (const stop of tour?.stops ?? []) {
        if (tour?.id && stop?.id) {
          expectedAudioTrackKeys.add(`guided:${tour.id}:${stop.id}`);
        }
      }
    }
  } catch (err) {
    addError(`Failed to load LOCAL_STORIES/GUIDED_TOURS for audio parity check: ${err.message}`);
  }
  validateAudioManifest({
    audioManifestPath: AUDIO_MANIFEST_PATH,
    publicAudioDir: PUBLIC_AUDIO_DIR,
    audioNarrationScriptsPath: path.join(ROOT, 'src', 'data', 'audioNarrationScripts.json'),
    expectedTrackKeys: expectedAudioTrackKeys.size > 0 ? expectedAudioTrackKeys : null,
    generateAudioScriptPath: path.join(ROOT, 'scripts', 'generate-audio-tours.py'),
    swPath: path.join(ROOT, 'public', 'sw.js'),
    addError,
  });

  // 5a-iii-b. Live documentation audio-engine parity (Chatterbox-Turbo v5; reject stale edge-tts/v3 claims)
  for (const docRel of ['README.md', 'DESIGN.md', 'AGENTS.md']) {
    const docFull = path.join(ROOT, docRel);
    if (!fs.existsSync(docFull)) continue;
    const docText = fs.readFileSync(docFull, 'utf8');
    if (/\bedge-tts\b/i.test(docText)) {
      addError(
        `${docRel}: stale reference to retired "edge-tts" audio engine (live engine is Chatterbox-Turbo v5)`
      );
    }
    if (!/Chatterbox-Turbo/i.test(docText)) {
      addError(`${docRel}: missing live "Chatterbox-Turbo" audio engine reference`);
    }
  }

  // 5a-iv. Gallery metadata hygiene checks
  for (const entry of manifestEntries) {
    validateGalleryMetadataHygiene(entry, addError);
  }

  // 5b. Canonical attribution label & retired upload-year filename guardrails
  const NON_CANONICAL_LABELS = [
    ['Ordnance Survey (via ThePotteries.org)', 'Ordnance Survey / ThePotteries.org'],
    [
      'Staffordshire Past Track / Stoke-on-Trent City Archives',
      'Stoke-on-Trent City Archives / Staffordshire Past Track',
    ],
    ['Steve Birks', 'Steven Birks'],
    ['1872-1943', '1872–1943'],
  ];
  const RETIRED_UPLOAD_YEAR_FILES = new Set([
    'commons_2011_goodwin_transferring_molten_metal.jpg',
    'commons_2017_across_trent_valley_5579837.jpg',
    'commons_2021_ivy_house_lift_bridge_6868887.jpg',
    'commons_2019_caldon_canal_old_milemarker_6077232.jpg',
  ]);
  for (const entry of manifestEntries) {
    if (RETIRED_UPLOAD_YEAR_FILES.has(entry.file)) {
      addError(
        `src/data/imageManifest.json (${entry.file}): retired upload-year Commons filename must use verified capture year`
      );
    }
    for (const field of ['source', 'creator']) {
      const val = typeof entry[field] === 'string' ? entry[field] : '';
      for (const [bad, canonical] of NON_CANONICAL_LABELS) {
        if (val.includes(bad)) {
          addError(
            `src/data/imageManifest.json (${entry.file}): non-canonical ${field} label "${bad}" — use "${canonical}"`
          );
        }
      }
    }
  }

  // 6. Verify every Guided Tour stop opens with a verified photograph and validate declarative linkageScope
  const MAP_DATA_PATH = path.join(ROOT, 'src', 'data', 'mapData.ts');
  const LANDMARK_INDEX_PATH = path.join(ROOT, 'src', 'data', 'landmarkIndex.ts');
  const manifestByFileForCoverage = new Map(manifestEntries.map((entry) => [entry.file, entry]));

  if (fs.existsSync(MAP_DATA_PATH) && fs.existsSync(LOCAL_STORIES_PATH)) {
    const mapDataSrc = fs.readFileSync(MAP_DATA_PATH, 'utf8');
    const landmarkIndexSrc = fs.existsSync(LANDMARK_INDEX_PATH)
      ? fs.readFileSync(LANDMARK_INDEX_PATH, 'utf8')
      : '';
    const localStoriesSrc = fs.readFileSync(LOCAL_STORIES_PATH, 'utf8');
    const localStoriesIndexSrc = fs.existsSync(LOCAL_STORIES_INDEX_PATH)
      ? fs.readFileSync(LOCAL_STORIES_INDEX_PATH, 'utf8')
      : '';

    // 6a. Check GUIDED_TOURS stops in mapData.ts have a verified photograph at imageFiles[0]
    const mapDataMod = await loadTsModule(MAP_DATA_PATH);
    const guidedTours = Array.isArray(mapDataMod.GUIDED_TOURS) ? mapDataMod.GUIDED_TOURS : [];
    let verifiedTourStops = 0;
    for (const tour of guidedTours) {
      for (const stop of tour.stops ?? []) {
        const leadFile = stop.imageFiles?.[0];
        if (!leadFile) {
          addError(
            `src/data/mapData.ts (${tour.id} / ${stop.id}): guided tour stop is missing a lead photograph in imageFiles[0]`
          );
          continue;
        }
        verifiedTourStops += 1;
        const entry = manifestByFileForCoverage.get(leadFile);
        if (!entry) {
          addError(
            `src/data/mapData.ts (${tour.id} / ${stop.id}): lead image "${leadFile}" is missing from imageManifest.json`
          );
          continue;
        }
        const isAerialPhoto =
          (leadFile.startsWith('bfa_') && !leadFile.startsWith('bfa_map_')) ||
          leadFile.startsWith('commons_2024_aerial_');
        const isNonPhotoLead =
          entry.category === 'Geology & Mining' ||
          entry.category === 'Archive Records' ||
          (entry.category === 'Maps & Aerials' && !isAerialPhoto) ||
          /(?:^os_|_map_|tithe_|mra_|corridor_overview|plan_)/.test(leadFile);
        if (isNonPhotoLead) {
          addError(
            `src/data/mapData.ts (${tour.id} / ${stop.id}): guided tour lead image "${leadFile}" (${entry.category}) must be a verified photograph`
          );
        }
      }
    }
    if (verifiedTourStops < 12) {
      addError(
        `src/data/mapData.ts: expected at least 12 guided tour stops with photo leads (found ${verifiedTourStops})`
      );
    }

    // 6b. Validate declarative linkageScope & flag any unlinked Historic Photograph or Britain from Above aerial
    const mappedFiles = new Set();
    const linkedFiles = new Set();
    const storyFiles = new Set();
    const fileLiteralRegex = /['"]([a-z0-9_.-]+\.(?:jpg|png))['"]/gi;
    for (const match of landmarkIndexSrc.matchAll(fileLiteralRegex)) {
      mappedFiles.add(match[1]);
    }
    const storyNarrativePolishSrc = fs.existsSync(
      path.join(ROOT, 'src', 'data', 'storyNarrativePolish.ts')
    )
      ? fs.readFileSync(path.join(ROOT, 'src', 'data', 'storyNarrativePolish.ts'), 'utf8')
      : '';
    for (const src of [localStoriesSrc, localStoriesIndexSrc, storyNarrativePolishSrc]) {
      for (const match of src.matchAll(fileLiteralRegex)) {
        storyFiles.add(match[1]);
      }
    }
    for (const src of [
      mapDataSrc,
      landmarkIndexSrc,
      localStoriesSrc,
      localStoriesIndexSrc,
      storyNarrativePolishSrc,
    ]) {
      for (const match of src.matchAll(fileLiteralRegex)) {
        linkedFiles.add(match[1]);
      }
    }
    validateImageLinkageScope({ manifestEntries, mappedFiles, linkedFiles, storyFiles, addError });
    validateImageManifestHomonyms({ manifestEntries, addError });
  }

  // 7. Validate PWA assets (public/manifest.webmanifest, public/sw.js) and theme_color parity across manifest, index.html, and DESIGN.md
  let manifestThemeColor = '';
  if (!fs.existsSync(PUBLIC_MANIFEST_PATH)) {
    addError('Missing PWA manifest: public/manifest.webmanifest');
  } else {
    try {
      const pwaManifest = JSON.parse(fs.readFileSync(PUBLIC_MANIFEST_PATH, 'utf8'));
      manifestThemeColor =
        typeof pwaManifest?.theme_color === 'string' ? pwaManifest.theme_color.trim() : '';
      if (!/^#[0-9A-Fa-f]{6}$/.test(manifestThemeColor)) {
        addError(
          `public/manifest.webmanifest: invalid or missing hex theme_color ("${manifestThemeColor}")`
        );
      }
      if (!Array.isArray(pwaManifest?.icons) || pwaManifest.icons.length === 0) {
        addError('public/manifest.webmanifest: must declare at least one icon');
      } else {
        for (const icon of pwaManifest.icons) {
          const src = typeof icon?.src === 'string' ? icon.src.trim() : '';
          if (!src.startsWith('/')) {
            addError(`public/manifest.webmanifest: invalid icon src "${src}"`);
            continue;
          }
          const iconDiskPath = path.join(PUBLIC_DIR, src.replace(/^\/+/, ''));
          if (!fs.existsSync(iconDiskPath) || fs.statSync(iconDiskPath).size === 0) {
            addError(
              `public/manifest.webmanifest: icon "${src}" is missing or empty under public/`
            );
          }
        }
      }
    } catch (err) {
      addError(`public/manifest.webmanifest: invalid JSON (${err.message})`);
    }
  }

  if (!fs.existsSync(PUBLIC_SW_PATH)) {
    addError('Missing service worker: public/sw.js');
  } else {
    const swContent = fs.readFileSync(PUBLIC_SW_PATH, 'utf8');
    if (!swContent.trim()) {
      addError('public/sw.js: service worker is empty');
    } else {
      const shellUrlsMatch = swContent.match(/\bSHELL_URLS\s*=\s*\[([\s\S]*?)\]/);
      if (!shellUrlsMatch) {
        addError('public/sw.js: missing SHELL_URLS array');
      } else {
        for (const urlMatch of shellUrlsMatch[1].matchAll(/['"]([^'"]+)['"]/g)) {
          const entry = urlMatch[1].trim();
          if (entry === '/' || entry === '/index.html') continue;
          if (!entry.startsWith('/')) {
            addError(`public/sw.js: SHELL_URLS entry "${entry}" must be root-relative`);
            continue;
          }
          const assetDiskPath = path.join(PUBLIC_DIR, entry.replace(/^\/+/, ''));
          if (!fs.existsSync(assetDiskPath) || fs.statSync(assetDiskPath).size === 0) {
            addError(`public/sw.js: SHELL_URLS asset "${entry}" is missing or empty under public/`);
          }
        }
      }
    }
  }

  if (manifestThemeColor) {
    if (fs.existsSync(INDEX_HTML_PATH)) {
      const htmlContent = fs.readFileSync(INDEX_HTML_PATH, 'utf8');
      const htmlThemeMatch = htmlContent.match(
        /<meta\s+name="theme-color"\s+content="(#[0-9A-Fa-f]{6})"/i
      );
      if (!htmlThemeMatch) {
        addError('index.html: missing <meta name="theme-color" content="#...">');
      } else if (htmlThemeMatch[1].toUpperCase() !== manifestThemeColor.toUpperCase()) {
        addError(
          `index.html: theme-color "${htmlThemeMatch[1]}" does not match public/manifest.webmanifest theme_color "${manifestThemeColor}"`
        );
      }
    }
    if (fs.existsSync(DESIGN_PATH)) {
      const designText = fs.readFileSync(DESIGN_PATH, 'utf8');
      const brickMatch = designText.match(
        /\|\s*`potteries-brick`\s*\|\s*`(#[0-9A-Fa-f]{6})`\s*\|/i
      );
      if (!brickMatch) {
        addError('DESIGN.md: missing `potteries-brick` hex token in Colour Palette table');
      } else if (brickMatch[1].toUpperCase() !== manifestThemeColor.toUpperCase()) {
        addError(
          `DESIGN.md: potteries-brick (${brickMatch[1]}) does not match public/manifest.webmanifest theme_color (${manifestThemeColor})`
        );
      }
    }
  }

  if (errors.length > 0) {
    console.error(`Asset verification failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Asset verification passed: ${diskFiles.size} unique images (0 SHA-256 duplicates, ${seenArchiveRefs.size} unique archiveRefs, ${commonsCatalogCount} Commons / ${pastTrackCatalogCount} Past Track / ${crtCatalogCount} CRT catalog entries) + ${optimizedDiskFiles.size} optimized WebP/AVIF derivatives verified across public/images/, src/data/imageManifest.json, src/data/imageVariants.json, src/data/heroManifest.json, src/data/exploreMedia.json, docs/962_leek_road_dossier.md, and app sources (${appReferencedFiles.size} static app reference(s)).`
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  runCheckAssets().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
