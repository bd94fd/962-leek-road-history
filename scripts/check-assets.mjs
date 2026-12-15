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
const errors = [];

function addError(message) {
  errors.push(message);
}

// 1. Validate public/images/ directory
if (!fs.existsSync(PUBLIC_IMAGES_DIR)) {
  addError(`Missing directory: ${path.relative(ROOT, PUBLIC_IMAGES_DIR)}`);
}

const diskFiles = new Set();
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
    const stat = fs.statSync(path.join(PUBLIC_IMAGES_DIR, entry.name));
    if (stat.size === 0) {
      addError(`Empty image file (0 bytes): ${relPath}`);
    }
    diskFiles.add(entry.name);
  }
}

// 2. Validate src/data/imageManifest.json
const manifestFiles = new Set();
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
  if (!entry || typeof entry !== 'object') {
    addError(`src/data/imageManifest.json[${index}]: entry must be an object`);
    return;
  }
  const file = typeof entry.file === 'string' ? entry.file.trim() : '';
  const caption = typeof entry.caption === 'string' ? entry.caption.trim() : '';

  if (!file) {
    addError(`src/data/imageManifest.json[${index}]: missing or empty "file"`);
  } else {
    if (manifestFiles.has(file)) {
      addError(`src/data/imageManifest.json[${index}]: duplicate file entry "${file}"`);
    }
    manifestFiles.add(file);
    if (!diskFiles.has(file)) {
      addError(`src/data/imageManifest.json[${index}]: file "${file}" not found in public/images/`);
    }
  }

  if (!caption) {
    addError(`src/data/imageManifest.json[${index}]: missing or empty "caption" for "${file || '(unknown)'}"`);
  }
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
  // Match static "/images/<file>" paths (excluding template literals with ${...})
  const staticImgPathRegex = /['"`]\/images\/([^'"`${}]+)['"`]/g;
  // Match object literal file: '<file>.(png|jpg)'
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
  `Asset verification passed: ${diskFiles.size} images verified across public/images/, src/data/imageManifest.json, docs/962_leek_road_dossier.md, and src/App.tsx (${appReferencedFiles.size} static app reference(s)).`
);
