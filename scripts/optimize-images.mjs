import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const PUBLIC_IMAGES_DIR = path.join(ROOT, 'public', 'images');
const OPTIMIZED_DIR = path.join(PUBLIC_IMAGES_DIR, 'optimized');
const MANIFEST_PATH = path.join(ROOT, 'src', 'data', 'imageManifest.json');
const VARIANTS_PATH = path.join(ROOT, 'src', 'data', 'imageVariants.json');
const HERO_VARIANT_PATH = path.join(ROOT, 'src', 'data', 'heroVariant.json');
const HERO_FILE = 'facade_966_964_962_leek_road.png';

const LOSSLESS_DOCUMENTS = new Set([
  'epc_962_leek_road.png',
  'os_plan_964_962.png',
  'floorplan_956_cellar.png',
  'floorplan_1018.png',
  'ia_1913_john_bull_16_trent_terrace.png',
  'ia_1914_john_bull_41_trent_terrace.png',
  'ia_1925_ceramic_society_38_trent_terrace.png',
  'ia_1930_builder_trent_terrace_repairs.png',
  'michelin_1938_mayor_timmis.png',
  'tithe_1840s_finney_plots.png',
  'tna_ir132_6_bucknall.png',
]);

const THUMB_WIDTHS = [480, 800, 1600];
const THUMB_QUALITY = 78;
const PHOTO_FULL_QUALITY = 82;
const WEBP_EFFORT = 6;

function shortHash(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 8);
}

async function run() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  if (!Array.isArray(manifest) || manifest.length === 0) {
    throw new Error('src/data/imageManifest.json must be a non-empty array');
  }

  fs.mkdirSync(OPTIMIZED_DIR, { recursive: true });

  const variants = {};
  const generatedFiles = new Set();
  let totalOriginalBytes = 0;
  let totalFullWebpBytes = 0;
  let total480Bytes = 0;
  let total800Bytes = 0;
  let total1600Bytes = 0;

  for (const entry of manifest) {
    const file = entry.file;
    const inputPath = path.join(PUBLIC_IMAGES_DIR, file);
    if (!fs.existsSync(inputPath)) {
      throw new Error(`Missing source image: public/images/${file}`);
    }

    const inputStat = fs.statSync(inputPath);
    totalOriginalBytes += inputStat.size;

    const baseName = path.parse(file).name;
    const isLossless = LOSSLESS_DOCUMENTS.has(file);
    const profile = isLossless ? 'document-lossless' : 'photo';

    const image = sharp(inputPath);
    const metadata = await image.metadata();
    if (!metadata.width || !metadata.height) {
      throw new Error(`Could not determine dimensions for public/images/${file}`);
    }

    const { width, height } = metadata;

    // Full-resolution WebP derivative
    const fullBuffer = await sharp(inputPath)
      .webp(
        isLossless
          ? { lossless: true, effort: WEBP_EFFORT }
          : { quality: PHOTO_FULL_QUALITY, effort: WEBP_EFFORT }
      )
      .toBuffer();

    const fullFilename = `${baseName}.full.${shortHash(fullBuffer)}.webp`;
    fs.writeFileSync(path.join(OPTIMIZED_DIR, fullFilename), fullBuffer);
    generatedFiles.add(fullFilename);
    totalFullWebpBytes += fullBuffer.length;

    const record = {
      width,
      height,
      profile,
      full: `/images/optimized/${fullFilename}`,
    };

    // Responsive thumbnail derivatives without upscaling
    for (const targetWidth of THUMB_WIDTHS) {
      if (width > targetWidth) {
        const thumbBuffer = await sharp(inputPath)
          .resize({ width: targetWidth, withoutEnlargement: true })
          .webp({ quality: THUMB_QUALITY, effort: WEBP_EFFORT })
          .toBuffer();

        const thumbFilename = `${baseName}.${targetWidth}w.${shortHash(thumbBuffer)}.webp`;
        fs.writeFileSync(path.join(OPTIMIZED_DIR, thumbFilename), thumbBuffer);
        generatedFiles.add(thumbFilename);

        if (targetWidth === 480) {
          record.w480 = `/images/optimized/${thumbFilename}`;
          total480Bytes += thumbBuffer.length;
        } else if (targetWidth === 800) {
          record.w800 = `/images/optimized/${thumbFilename}`;
          total800Bytes += thumbBuffer.length;
        } else if (targetWidth === 1600) {
          record.w1600 = `/images/optimized/${thumbFilename}`;
          total1600Bytes += thumbBuffer.length;
        }
      } else if (targetWidth === 480) {
        total480Bytes += fullBuffer.length;
      } else if (targetWidth === 800) {
        total800Bytes += fullBuffer.length;
      } else if (targetWidth === 1600) {
        total1600Bytes += fullBuffer.length;
      }
    }

    variants[file] = record;
  }

  // Prune stale files in public/images/optimized/
  let prunedCount = 0;
  for (const existing of fs.readdirSync(OPTIMIZED_DIR)) {
    if (!generatedFiles.has(existing)) {
      fs.unlinkSync(path.join(OPTIMIZED_DIR, existing));
      prunedCount += 1;
    }
  }

  // Deterministic sorted output for src/data/imageVariants.json
  const sortedVariants = Object.fromEntries(
    Object.entries(variants).sort(([a], [b]) => a.localeCompare(b))
  );
  fs.writeFileSync(VARIANTS_PATH, `${JSON.stringify(sortedVariants, null, 2)}\n`, 'utf8');

  if (!sortedVariants[HERO_FILE]) {
    throw new Error(`Hero image "${HERO_FILE}" not found in manifest`);
  }
  fs.writeFileSync(
    HERO_VARIANT_PATH,
    `${JSON.stringify(sortedVariants[HERO_FILE], null, 2)}\n`,
    'utf8'
  );

  const mb = (bytes) => (bytes / (1024 * 1024)).toFixed(2);
  console.log(
    `Optimized ${manifest.length} images -> ${generatedFiles.size} WebP derivatives in public/images/optimized/ (pruned ${prunedCount} stale).`
  );
  console.log(
    `Size summary: originals ${mb(totalOriginalBytes)} MiB | full WebP ${mb(totalFullWebpBytes)} MiB | 1600w set ${mb(total1600Bytes)} MiB | 800w set ${mb(total800Bytes)} MiB | 480w set ${mb(total480Bytes)} MiB`
  );
  console.log(`Hero variant: ${JSON.stringify(sortedVariants[HERO_FILE])}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
