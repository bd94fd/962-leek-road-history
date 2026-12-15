import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
const APP_PATH = path.join(ROOT, 'src', 'App.tsx');
const DOSSIER_PATH = path.join(ROOT, 'docs', '962_leek_road_dossier.md');

const ALLOWED_EXTENSIONS = new Set(['.png', '.jpg']);
const VALID_CATEGORIES = new Set([
  'Architecture & 962',
  'Historic Photographs',
  'Maps & Aerials',
  'Archive Records',
  'Geology & Mining',
]);
const REQUIRED_PROVENANCE_FIELDS = ['caption', 'category', 'source', 'date', 'license'];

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

// 1. Validate public/images/ directory + duplicate SHA-256 detection
if (!fs.existsSync(PUBLIC_IMAGES_DIR)) {
  addError(`Missing directory: ${path.relative(ROOT, PUBLIC_IMAGES_DIR)}`);
}

const diskFiles = new Set();
const sha256Map = new Map();
if (fs.existsSync(PUBLIC_IMAGES_DIR)) {
  const entries = fs.readdirSync(PUBLIC_IMAGES_DIR, { withFileTypes: true });
  for (const entry of entries) {
    const relPath = path.join('public', 'images', entry.name);
    if (!entry.isFile()) {
      addError(`Unexpected non-file entry in public/images/: ${relPath}`);
      continue;
    }
    const ext = path.extname(entry.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      addError(`Disallowed image extension (${ext || 'none'}) in ${relPath}; allowed: .png, .jpg`);
    }
    const fullPath = path.join(PUBLIC_IMAGES_DIR, entry.name);
    const stat = fs.statSync(fullPath);
    if (stat.size === 0) {
      addError(`Empty image file (0 bytes): ${relPath}`);
    } else {
      const hash = crypto.createHash('sha256').update(fs.readFileSync(fullPath)).digest('hex');
      if (sha256Map.has(hash)) {
        addError(
          `Duplicate image binary (SHA-256 ${hash.slice(0, 12)}): "${entry.name}" duplicates "${sha256Map.get(hash)}"`
        );
      } else {
        sha256Map.set(hash, entry.name);
      }
    }
    diskFiles.add(entry.name);
  }
}

// 2. Validate src/data/imageManifest.json + structured provenance
const manifestFiles = new Set();
const seenArchiveRefs = new Map();
let manifestEntries = [];
try {
  const raw = fs.readFileSync(MANIFEST_PATH, 'utf8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    addError(`src/data/imageManifest.json must be a JSON array`);
  } else {
    manifestEntries = parsed;
  }
} catch (err) {
  addError(`Failed to read/parse src/data/imageManifest.json: ${err.message}`);
}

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
    if (!diskFiles.has(file)) {
      addError(`${ctx}: file "${file}" not found in public/images/`);
    }
  }

  for (const field of REQUIRED_PROVENANCE_FIELDS) {
    const val = typeof entry[field] === 'string' ? entry[field].trim() : '';
    if (!val) {
      addError(`${ctx} (${file || 'unknown'}): missing or empty required provenance field "${field}"`);
    }
  }

  if (typeof entry.category === 'string' && entry.category.trim() && !VALID_CATEGORIES.has(entry.category.trim())) {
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
});

// Check for orphaned files on disk not in manifest
for (const file of diskFiles) {
  if (!manifestFiles.has(file)) {
    addError(`Orphaned image in public/images/${file} is not listed in src/data/imageManifest.json`);
  }
}

// 3. Validate docs/962_leek_road_dossier.md image references
const dossierFiles = new Set();
if (!fs.existsSync(DOSSIER_PATH)) {
  addError(`Missing dossier file: docs/962_leek_road_dossier.md`);
} else {
  const dossierContent = fs.readFileSync(DOSSIER_PATH, 'utf8');
  const lines = dossierContent.split(/\r?\n/);
  const mdImageRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    let match;
    while ((match = mdImageRegex.exec(line)) !== null) {
      const target = match[2].trim();
      if (/^https?:\/\//i.test(target)) {
        continue;
      }
      if (!target.startsWith('../public/images/')) {
        addError(`docs/962_leek_road_dossier.md:${lineNum}: unexpected local image path "${target}" (expected ../public/images/...)`);
        continue;
      }
      const filename = target.slice('../public/images/'.length);
      if (!filename || filename.includes('/')) {
        addError(`docs/962_leek_road_dossier.md:${lineNum}: invalid image filename in "${target}"`);
        continue;
      }
      dossierFiles.add(filename);
      if (!diskFiles.has(filename)) {
        addError(`docs/962_leek_road_dossier.md:${lineNum}: referenced image "${target}" does not exist in public/images/`);
      }
      if (!manifestFiles.has(filename)) {
        addError(`docs/962_leek_road_dossier.md:${lineNum}: referenced image "${filename}" is missing from src/data/imageManifest.json`);
      }
    }
  });

  // Bidirectional parity: every disk/manifest image must be referenced in dossier
  for (const file of diskFiles) {
    if (!dossierFiles.has(file)) {
      addError(`Image public/images/${file} is not referenced in docs/962_leek_road_dossier.md`);
    }
  }
}

// 4. Validate src/App.tsx static image references
const appReferencedFiles = new Set();
if (!fs.existsSync(APP_PATH)) {
  addError(`Missing application file: src/App.tsx`);
} else {
  const appContent = fs.readFileSync(APP_PATH, 'utf8');
  const lines = appContent.split(/\r?\n/);
  const staticImgPathRegex = /['"`]\/images\/([^'"`${}]+)['"`]/g;
  const filePropRegex = /\bfile\s*:\s*['"]([^'"]+\.(?:png|jpg))['"]/gi;

  lines.forEach((line, idx) => {
    const lineNum = idx + 1;
    let match;
    while ((match = staticImgPathRegex.exec(line)) !== null) {
      const filename = match[1].trim();
      appReferencedFiles.add(filename);
      if (!diskFiles.has(filename)) {
        addError(`src/App.tsx:${lineNum}: referenced "/images/${filename}" does not exist in public/images/`);
      }
      if (!manifestFiles.has(filename)) {
        addError(`src/App.tsx:${lineNum}: referenced "/images/${filename}" is missing from src/data/imageManifest.json`);
      }
    }
    while ((match = filePropRegex.exec(line)) !== null) {
      const filename = match[1].trim();
      appReferencedFiles.add(filename);
      if (!diskFiles.has(filename)) {
        addError(`src/App.tsx:${lineNum}: referenced file "${filename}" does not exist in public/images/`);
      }
      if (!manifestFiles.has(filename)) {
        addError(`src/App.tsx:${lineNum}: referenced file "${filename}" is missing from src/data/imageManifest.json`);
      }
    }
  });

  if (appReferencedFiles.size === 0) {
    addError(`src/App.tsx: expected at least one static /images/ reference`);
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
  `Asset verification passed: ${diskFiles.size} unique images (0 SHA-256 duplicates, ${seenArchiveRefs.size} unique archiveRefs) verified across public/images/, src/data/imageManifest.json, docs/962_leek_road_dossier.md, and src/App.tsx (${appReferencedFiles.size} static app reference(s)).`
);
