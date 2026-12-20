import fs from 'node:fs';
import path from 'node:path';
import {
  formatSection4dSummaryFromCounts,
  MEDIA_CATALOGS,
  resolveCatalogPath,
} from './lib/media-catalogs.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');

export const DEFAULT_MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
export const DEFAULT_DOSSIER_PATH = path.join(ROOT, 'docs', '962_leek_road_dossier.md');
export const DEFAULT_COMMONS_SOURCES_PATH = resolveCatalogPath(MEDIA_CATALOGS[0], ROOT);
export const DEFAULT_PASTTRACK_SOURCES_PATH = resolveCatalogPath(MEDIA_CATALOGS[1], ROOT);
export const DEFAULT_CRT_SOURCES_PATH = resolveCatalogPath(MEDIA_CATALOGS[2], ROOT);

export function escapeMarkdownAlt(caption) {
  return String(caption).replace(/\[/g, '\\[').replace(/\]/g, '\\]');
}

export function extractSection4dSlideFiles(dossierContent) {
  const markerEnd = dossierContent.indexOf('<!-- sync:section-4d-credits:end -->');
  const searchArea = markerEnd !== -1 ? dossierContent.slice(markerEnd) : dossierContent;
  const carouselMatch = searchArea.match(/````carousel\r?\n([\s\S]*?)````/);
  if (!carouselMatch) return [];
  const files = [];
  const imgRegex = /!\[(?:\\.|[^\]])*\]\(\.\.\/public\/images\/([^)\s]+)\)/g;
  for (const match of carouselMatch[1].matchAll(imgRegex)) {
    files.push(match[1]);
  }
  return files;
}

export function formatSection4dSummary(commonsCount, pastTrackCount, crtCount, slideCount) {
  if (typeof slideCount === 'undefined') {
    // Backward-compatible 3-arg signature (commonsCount, pastTrackCount, slideCount)
    return formatSection4dSummaryFromCounts(
      { commons: commonsCount, pasttrack: pastTrackCount, crt: 0 },
      crtCount
    );
  }
  return formatSection4dSummaryFromCounts(
    { commons: commonsCount, pasttrack: pastTrackCount, crt: crtCount },
    slideCount
  );
}

export function formatSection4dCreditLine(entry, index) {
  const caption = String(entry.caption ?? '').trim();
  const creator = String(entry.creator ?? '').trim();
  const license = String(entry.license ?? '').trim();
  const sourceUrl = String(entry.sourceUrl ?? '').trim();
  const licenseUrl = typeof entry.licenseUrl === 'string' ? entry.licenseUrl.trim() : '';

  const linkLabel = sourceUrl.includes('commons.wikimedia.org')
    ? 'Wikimedia Commons'
    : entry.source;
  let links = `[${linkLabel}](${sourceUrl})`;
  if (licenseUrl && license !== 'CC BY-SA 2.0' && license !== 'Public domain') {
    const licenseLinkLabel = license === 'No restrictions' ? 'Flickr Commons usage' : license;
    links += ` | [${licenseLinkLabel}](${licenseUrl})`;
  }
  return `${index + 1}. **${caption}** — ${creator}, ${license} (${links}).`;
}

export function syncDossierCaptions({
  manifestPath = DEFAULT_MANIFEST_PATH,
  dossierPath = DEFAULT_DOSSIER_PATH,
  commonsSourcesPath = DEFAULT_COMMONS_SOURCES_PATH,
  pastTrackSourcesPath = DEFAULT_PASTTRACK_SOURCES_PATH,
  crtSourcesPath = DEFAULT_CRT_SOURCES_PATH,
} = {}) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest)) {
    throw new Error('src/data/imageManifest.json must be a JSON array');
  }
  const commonsCount = fs.existsSync(commonsSourcesPath)
    ? JSON.parse(fs.readFileSync(commonsSourcesPath, 'utf8')).length
    : 0;
  const pastTrackCount = fs.existsSync(pastTrackSourcesPath)
    ? JSON.parse(fs.readFileSync(pastTrackSourcesPath, 'utf8')).length
    : 0;
  const crtCount = fs.existsSync(crtSourcesPath)
    ? JSON.parse(fs.readFileSync(crtSourcesPath, 'utf8')).length
    : 0;

  const captionByFile = new Map();
  const entryByFile = new Map();
  for (const entry of manifest) {
    if (entry && typeof entry.file === 'string' && typeof entry.caption === 'string') {
      const file = entry.file.trim();
      captionByFile.set(file, escapeMarkdownAlt(entry.caption.trim()));
      entryByFile.set(file, entry);
    }
  }

  const original = fs.readFileSync(dossierPath, 'utf8');
  let totalEmbeds = 0;
  let updatedCount = 0;
  let italicUpdatedCount = 0;
  const missingFiles = [];

  let updated = original.replace(
    /!\[((?:\\.|[^\]])*)\]\((\.\.\/public\/images\/([^)\s]+))\)(\n\*(?!\(Note:)[^\n*]+\*)?/g,
    (fullMatch, currentAlt, targetPath, filename, trailingItalic = '') => {
      totalEmbeds += 1;
      const expectedAlt = captionByFile.get(filename);
      const entry = entryByFile.get(filename);
      if (expectedAlt === undefined) {
        missingFiles.push(filename);
        return fullMatch;
      }
      const nextAlt = currentAlt !== expectedAlt ? expectedAlt : currentAlt;
      if (currentAlt !== expectedAlt) {
        updatedCount += 1;
      }
      let nextItalic = trailingItalic;
      if (trailingItalic && entry?.caption) {
        const expectedItalic = `\n*${entry.caption.trim()}*`;
        if (trailingItalic !== expectedItalic) {
          italicUpdatedCount += 1;
          nextItalic = expectedItalic;
        }
      }
      return `![${nextAlt}](${targetPath})${nextItalic}`;
    }
  );

  if (missingFiles.length > 0) {
    throw new Error(
      `Found ${missingFiles.length} dossier image embed(s) missing from imageManifest.json: ${missingFiles.join(', ')}`
    );
  }

  // Sync <!-- sync:image-count:start -->...<!-- sync:image-count:end -->
  let countSynced = false;
  updated = updated.replace(
    /<!-- sync:image-count:start -->[\s\S]*?<!-- sync:image-count:end -->/,
    (fullMatch) => {
      const replacement = `<!-- sync:image-count:start -->**${manifest.length} verified images total**<!-- sync:image-count:end -->`;
      if (fullMatch !== replacement) countSynced = true;
      return replacement;
    }
  );

  // Sync <!-- sync:section-4d-credits:start -->...<!-- sync:section-4d-credits:end -->
  // and <!-- sync:section-4d-summary:start -->...<!-- sync:section-4d-summary:end -->
  let creditsSynced = 0;
  let summarySynced = false;
  const slideFiles = extractSection4dSlideFiles(updated);
  if (slideFiles.length > 0) {
    const creditLines = slideFiles.map((file, idx) => {
      const entry = entryByFile.get(file);
      if (!entry) {
        throw new Error(`Section 4D slide "${file}" is missing from imageManifest.json`);
      }
      return formatSection4dCreditLine(entry, idx);
    });
    const replacementBlock = `<!-- sync:section-4d-credits:start -->\n${creditLines.join('\n')}\n<!-- sync:section-4d-credits:end -->`;
    updated = updated.replace(
      /<!-- sync:section-4d-credits:start -->[\s\S]*?<!-- sync:section-4d-credits:end -->/,
      (fullMatch) => {
        if (fullMatch !== replacementBlock) creditsSynced = creditLines.length;
        return replacementBlock;
      }
    );
    updated = updated.replace(
      /<!-- sync:section-4d-summary:start -->[\s\S]*?<!-- sync:section-4d-summary:end -->/,
      (fullMatch) => {
        const replacement = `<!-- sync:section-4d-summary:start -->${formatSection4dSummary(commonsCount, pastTrackCount, crtCount, slideFiles.length)}<!-- sync:section-4d-summary:end -->`;
        if (fullMatch !== replacement) summarySynced = true;
        return replacement;
      }
    );
  }

  if (updated !== original) {
    fs.writeFileSync(dossierPath, updated, 'utf8');
  }

  return {
    totalEmbeds,
    updatedCount,
    italicUpdatedCount,
    countSynced,
    creditsSynced,
    summarySynced,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const {
    totalEmbeds,
    updatedCount,
    italicUpdatedCount,
    countSynced,
    creditsSynced,
    summarySynced,
  } = syncDossierCaptions();
  console.log(
    `Dossier caption sync complete: ${updatedCount} alt caption(s) and ${italicUpdatedCount} italic caption(s) updated across ${totalEmbeds} local image embed(s), image-count ${countSynced ? 'updated' : 'unchanged'}, Section 4D summary ${summarySynced ? 'updated' : 'unchanged'}, Section 4D credits ${creditsSynced ? `regenerated (${creditsSynced})` : 'unchanged'} in docs/962_leek_road_dossier.md.`
  );
}
