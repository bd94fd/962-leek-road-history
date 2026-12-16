#!/usr/bin/env node
/**
 * Post-build production dist/ output verification script.
 *
 * Ensures Vite's production build and stripRawDistImages() plugin leave:
 * - dist/index.html present and non-empty
 * - dist/_headers present and matching public/_headers (when publicHeadersPath is provided)
 * - dist/images/optimized/ present and containing WebP/AVIF derivatives
 * - Zero raw .png/.jpg/.jpeg files remaining directly inside dist/images/
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DEFAULT_DIST_DIR = path.join(ROOT, 'dist');
const DEFAULT_PUBLIC_HEADERS_PATH = path.join(ROOT, 'public', '_headers');
const RAW_IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg']);
const OPTIMIZED_EXTENSIONS = new Set(['.webp', '.avif']);
const FORBIDDEN_EAGER_COMPARISON_MARKERS = [
  'Bert Bentley’s October 1964 documentary view along the east-side frontage',
  'Bucknall & Leek Road Cartography (1883 vs 2026)',
  'trent-terrace-facade',
];

export function verifyDistDirectory({
  distDir = DEFAULT_DIST_DIR,
  publicHeadersPath = DEFAULT_PUBLIC_HEADERS_PATH,
} = {}) {
  const errors = [];
  let optimizedCount = 0;

  if (!fs.existsSync(distDir) || !fs.statSync(distDir).isDirectory()) {
    errors.push(`Missing production dist directory: ${distDir} (run "npm run build:bundle")`);
    return { errors, optimizedCount };
  }

  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath) || !fs.statSync(indexHtmlPath).isFile()) {
    errors.push(`Missing required production entrypoint: ${indexHtmlPath}`);
  } else if (fs.statSync(indexHtmlPath).size === 0) {
    errors.push(`Empty production entrypoint (0 bytes): ${indexHtmlPath}`);
  } else {
    const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
    const entryMatch = indexHtml.match(
      /<script[^>]+type=["']module["'][^>]+src=["']([^"']+\.js)["'][^>]*>/i
    );
    if (entryMatch) {
      const entryRelPath = entryMatch[1].replace(/^\/+/, '');
      const entryFilePath = path.join(distDir, entryRelPath);
      if (fs.existsSync(entryFilePath) && fs.statSync(entryFilePath).isFile()) {
        const entryContent = fs.readFileSync(entryFilePath, 'utf8');
        const leakedMarkers = FORBIDDEN_EAGER_COMPARISON_MARKERS.filter((marker) =>
          entryContent.includes(marker)
        );
        // `trent-terrace-facade` alone is allowed in the lightweight index; fail if full COMPARISON_PAIRS payload strings leak
        if (
          entryContent.includes(FORBIDDEN_EAGER_COMPARISON_MARKERS[0]) ||
          entryContent.includes(FORBIDDEN_EAGER_COMPARISON_MARKERS[1])
        ) {
          errors.push(
            `Eager entry chunk ${entryRelPath} contains full COMPARISON_PAIRS payload (${leakedMarkers.join(', ')}); import from src/data/comparisonPairsIndex.ts instead.`
          );
        }
      }
    }
  }

  const distHeadersPath = path.join(distDir, '_headers');
  if (!fs.existsSync(distHeadersPath) || !fs.statSync(distHeadersPath).isFile()) {
    errors.push(`Missing Cloudflare Pages headers file: ${distHeadersPath}`);
  } else {
    const distHeadersContent = fs.readFileSync(distHeadersPath, 'utf8');
    if (distHeadersContent.trim().length === 0) {
      errors.push(`Empty Cloudflare Pages headers file: ${distHeadersPath}`);
    } else if (publicHeadersPath && fs.existsSync(publicHeadersPath)) {
      const publicHeadersContent = fs.readFileSync(publicHeadersPath, 'utf8');
      if (distHeadersContent !== publicHeadersContent) {
        errors.push(`dist/_headers does not match ${publicHeadersPath}`);
      }
    }
  }

  const distImagesDir = path.join(distDir, 'images');
  if (fs.existsSync(distImagesDir) && fs.statSync(distImagesDir).isDirectory()) {
    for (const entry of fs.readdirSync(distImagesDir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (RAW_IMAGE_EXTENSIONS.has(ext)) {
        errors.push(
          `Leaked raw image in dist/images/: ${entry.name} (stripRawDistImages() should remove raw PNG/JPG files)`
        );
      }
    }
  }

  const optimizedDir = path.join(distImagesDir, 'optimized');
  if (!fs.existsSync(optimizedDir) || !fs.statSync(optimizedDir).isDirectory()) {
    errors.push(`Missing optimized derivatives directory: ${optimizedDir}`);
  } else {
    for (const entry of fs.readdirSync(optimizedDir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (OPTIMIZED_EXTENSIONS.has(ext)) {
        const stat = fs.statSync(path.join(optimizedDir, entry.name));
        if (stat.size === 0) {
          errors.push(
            `Empty optimized derivative (0 bytes): ${path.join(optimizedDir, entry.name)}`
          );
        } else {
          optimizedCount += 1;
        }
      }
    }
    if (optimizedCount === 0) {
      errors.push(`No WebP/AVIF derivatives found in ${optimizedDir}`);
    }
  }

  return { errors, optimizedCount };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const targetDir = process.argv[2]
    ? path.resolve(process.cwd(), process.argv[2])
    : DEFAULT_DIST_DIR;
  const { errors, optimizedCount } = verifyDistDirectory({
    distDir: targetDir,
    publicHeadersPath:
      path.resolve(targetDir) === path.resolve(DEFAULT_DIST_DIR)
        ? DEFAULT_PUBLIC_HEADERS_PATH
        : null,
  });

  if (errors.length > 0) {
    console.error(`Dist verification failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `Dist check passed: dist/index.html, dist/_headers, ${optimizedCount} optimized WebP/AVIF derivatives, and 0 leaked raw images.`
  );
}
