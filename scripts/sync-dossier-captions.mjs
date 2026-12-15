import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

export const DEFAULT_MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
export const DEFAULT_DOSSIER_PATH = path.join(ROOT, 'docs', '962_leek_road_dossier.md');

export function escapeMarkdownAlt(caption) {
  return String(caption).replace(/\[/g, '\\[').replace(/\]/g, '\\]');
}

export function syncDossierCaptions({
  manifestPath = DEFAULT_MANIFEST_PATH,
  dossierPath = DEFAULT_DOSSIER_PATH,
} = {}) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  if (!Array.isArray(manifest)) {
    throw new Error('src/data/imageManifest.json must be a JSON array');
  }

  const captionByFile = new Map();
  for (const entry of manifest) {
    if (entry && typeof entry.file === 'string' && typeof entry.caption === 'string') {
      captionByFile.set(entry.file.trim(), escapeMarkdownAlt(entry.caption.trim()));
    }
  }

  const original = fs.readFileSync(dossierPath, 'utf8');
  let totalEmbeds = 0;
  let updatedCount = 0;
  const missingFiles = [];

  const updated = original.replace(
    /!\[((?:\\.|[^\]])*)\]\((\.\.\/public\/images\/([^)\s]+))\)/g,
    (fullMatch, currentAlt, targetPath, filename) => {
      totalEmbeds += 1;
      const expectedAlt = captionByFile.get(filename);
      if (expectedAlt === undefined) {
        missingFiles.push(filename);
        return fullMatch;
      }
      if (currentAlt !== expectedAlt) {
        updatedCount += 1;
        return `![${expectedAlt}](${targetPath})`;
      }
      return fullMatch;
    }
  );

  if (missingFiles.length > 0) {
    throw new Error(
      `Found ${missingFiles.length} dossier image embed(s) missing from imageManifest.json: ${missingFiles.join(', ')}`
    );
  }

  if (updated !== original) {
    fs.writeFileSync(dossierPath, updated, 'utf8');
  }

  return { totalEmbeds, updatedCount };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const { totalEmbeds, updatedCount } = syncDossierCaptions();
  console.log(
    `Dossier caption sync complete: ${updatedCount} updated across ${totalEmbeds} local image embed(s) in docs/962_leek_road_dossier.md.`
  );
}
