/// <reference types="vitest/config" />

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const RAW_PUBLIC_IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg']);

export function shouldCopyPublicFile(srcPath: string, publicDir: string): boolean {
  const relPath = path.relative(publicDir, srcPath);
  if (!relPath || relPath.startsWith('..')) return true;
  const segments = relPath.split(path.sep);
  if (segments[0] === 'images' && segments.length >= 2) {
    const ext = path.extname(srcPath).toLowerCase();
    if (RAW_PUBLIC_IMAGE_EXTENSIONS.has(ext)) {
      return false;
    }
  }
  return true;
}

const PUBLIC_COPY_CONCURRENCY = 32;

export async function copyFilteredPublicAssets(
  publicDir: string,
  outDir: string,
  concurrency = PUBLIC_COPY_CONCURRENCY
): Promise<void> {
  if (!publicDir || !fs.existsSync(publicDir)) return;

  const targetDirs = new Set<string>([outDir]);
  const filesToCopy: Array<{ src: string; dest: string }> = [];

  async function walk(currentSrcDir: string, currentDestDir: string): Promise<void> {
    const entries = await fs.promises.readdir(currentSrcDir, { withFileTypes: true });
    for (const entry of entries) {
      const srcPath = path.join(currentSrcDir, entry.name);
      if (!shouldCopyPublicFile(srcPath, publicDir)) continue;
      const destPath = path.join(currentDestDir, entry.name);
      if (entry.isDirectory()) {
        targetDirs.add(destPath);
        await walk(srcPath, destPath);
      } else if (entry.isFile()) {
        filesToCopy.push({ src: srcPath, dest: destPath });
      }
    }
  }

  await walk(publicDir, outDir);

  await Promise.all(Array.from(targetDirs, (dir) => fs.promises.mkdir(dir, { recursive: true })));

  if (filesToCopy.length === 0) return;

  const workerCount = Math.max(1, Math.min(concurrency, filesToCopy.length));
  let nextIndex = 0;

  async function worker(): Promise<void> {
    while (nextIndex < filesToCopy.length) {
      const idx = nextIndex++;
      const item = filesToCopy[idx];
      if (!item) break;
      await fs.promises.copyFile(item.src, item.dest, fs.constants.COPYFILE_FICLONE);
    }
  }

  await Promise.all(Array.from({ length: workerCount }, () => worker()));
}

function copyFilteredPublicDir(): Plugin {
  let resolvedPublicDir = path.resolve(import.meta.dirname, 'public');
  let resolvedOutDir = path.resolve(import.meta.dirname, 'dist');

  return {
    name: 'copy-filtered-public-dir',
    apply: 'build',
    configResolved(config) {
      resolvedPublicDir = config.publicDir;
      resolvedOutDir = path.resolve(config.root, config.build.outDir);
    },
    async writeBundle() {
      await copyFilteredPublicAssets(resolvedPublicDir, resolvedOutDir);
    },
  };
}

export const TRAIL_CODE_CHUNK_PREFIXES = [
  'HistoricMapTab',
  'ExploreBelowFold',
  'LookAroundYouPanel',
  'AppModals',
  'LightboxModal',
  'StoryReaderModal',
  'InlineThenNowCompare',
  'TrailPrintSheet',
  'AudioTourMiniPlayer',
  'AudioTourContext',
  'leaflet-vendor',
  'offlineTrails',
] as const;

const STATIC_ES_FROM_REGEX =
  /(?:^|[;{}()\s])(?:import|export)\s*[\w$*,\s{}]+?from\s*["'](\.\/[^"']+\.(?:js|css))["']/g;
const STATIC_ES_SIDE_EFFECT_REGEX = /(?:^|[;{}()\s])import\s*["'](\.\/[^"']+\.(?:js|css))["']/g;
const CSS_ASSET_IMPORT_REGEX = /@import\s+(?:url\()?["'](\.\/[^"']+\.css)["']\)?/g;

function extractStaticAssetDependencies(filePath: string): string[] {
  const ext = path.extname(filePath).toLowerCase();
  const content = fs.readFileSync(filePath, 'utf8');
  const deps: string[] = [];
  const regexes =
    ext === '.css' ? [CSS_ASSET_IMPORT_REGEX] : [STATIC_ES_FROM_REGEX, STATIC_ES_SIDE_EFFECT_REGEX];
  for (const regex of regexes) {
    regex.lastIndex = 0;
    for (const match of content.matchAll(regex)) {
      const rawRel = match[1];
      if (rawRel) {
        deps.push(path.posix.normalize(rawRel.replace(/^\.\//, '')));
      }
    }
  }
  return deps;
}

export function collectAppShellPrecacheAssets(distDir: string): string[] {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath) || !fs.statSync(indexHtmlPath).isFile()) {
    return [];
  }
  const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const urls = new Set<string>();
  const regexes = [
    /<script\b[^>]*\btype=["']module["'][^>]*\bsrc=["']([^"']+\.js)["'][^>]*>/gi,
    /<script\b[^>]*\bsrc=["']([^"']+\.js)["'][^>]*\btype=["']module["'][^>]*>/gi,
    /<link\b[^>]*\brel=["']modulepreload["'][^>]*\bhref=["']([^"']+\.js)["'][^>]*>/gi,
    /<link\b[^>]*\bhref=["']([^"']+\.js)["'][^>]*\brel=["']modulepreload["'][^>]*>/gi,
    /<link\b[^>]*\brel=["']stylesheet["'][^>]*\bhref=["']([^"']+\.css)["'][^>]*>/gi,
    /<link\b[^>]*\bhref=["']([^"']+\.css)["'][^>]*\brel=["']stylesheet["'][^>]*>/gi,
  ];
  for (const regex of regexes) {
    for (const match of indexHtml.matchAll(regex)) {
      const rawUrl = match[1]?.trim().split(/[?#]/)[0];
      if (!rawUrl || /^(?:https?:|data:|\/\/)/i.test(rawUrl)) continue;
      const normalized = rawUrl.startsWith('/') ? rawUrl : `/${rawUrl.replace(/^\.\//, '')}`;
      const diskPath = path.join(distDir, normalized.replace(/^\/+/, ''));
      if (fs.existsSync(diskPath) && fs.statSync(diskPath).isFile()) {
        urls.add(normalized);
      }
    }
  }
  return Array.from(urls).sort();
}

export function collectTrailCodePrecacheChunks(distDir: string): string[] {
  const assetsDir = path.join(distDir, 'assets');
  if (!fs.existsSync(assetsDir) || !fs.statSync(assetsDir).isDirectory()) {
    return [];
  }
  const files = fs.readdirSync(assetsDir).sort();
  const assetFileSet = new Set(files);
  const queue: string[] = [];
  const visited = new Set<string>();

  for (const file of files) {
    if (!/\.(?:js|css)$/.test(file)) continue;
    const isTrailChunk = TRAIL_CODE_CHUNK_PREFIXES.some(
      (prefix) => file.startsWith(`${prefix}-`) || file.startsWith(`${prefix}.`)
    );
    if (isTrailChunk && !visited.has(file)) {
      visited.add(file);
      queue.push(file);
    }
  }

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    const fullPath = path.join(assetsDir, current);
    if (!fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) continue;
    for (const dep of extractStaticAssetDependencies(fullPath)) {
      if (assetFileSet.has(dep) && !visited.has(dep)) {
        visited.add(dep);
        queue.push(dep);
      }
    }
  }

  return Array.from(visited)
    .sort()
    .map((file) => `/assets/${file}`);
}

function injectPrimaryFontPreloads(): Plugin {
  let resolvedOutDir = path.resolve(import.meta.dirname, 'dist');

  return {
    name: 'inject-primary-font-preloads',
    apply: 'build',
    configResolved(config) {
      resolvedOutDir = path.resolve(config.root, config.build.outDir);
    },
    writeBundle() {
      const indexHtmlPath = path.join(resolvedOutDir, 'index.html');
      const assetsDir = path.join(resolvedOutDir, 'assets');
      if (!fs.existsSync(indexHtmlPath) || !fs.existsSync(assetsDir)) return;

      const assetFiles = fs.readdirSync(assetsDir).sort();
      const interFont = assetFiles.find((file) => /^inter-latin-wght-normal-.*\.woff2$/.test(file));
      const newsreaderFont = assetFiles.find((file) =>
        /^newsreader-latin-wght-normal-.*\.woff2$/.test(file)
      );
      const preloadFiles = [interFont, newsreaderFont].filter((file): file is string =>
        Boolean(file)
      );
      if (preloadFiles.length === 0) return;

      const indexHtml = fs.readFileSync(indexHtmlPath, 'utf8');
      const preloadTags = preloadFiles
        .filter((file) => !indexHtml.includes(`/assets/${file}`))
        .map(
          (file) =>
            `    <link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${file}" />`
        );
      if (preloadTags.length === 0) return;

      const injection = `\n${preloadTags.join('\n')}`;
      const heroPreloadRegex = /<link\b[^>]*\bfetchpriority=["']high["'][^>]*\/?>/i;
      let updatedHtml: string;
      if (heroPreloadRegex.test(indexHtml)) {
        updatedHtml = indexHtml.replace(heroPreloadRegex, (match) => `${match}${injection}`);
      } else {
        updatedHtml = indexHtml.replace(/<\/head>/i, `${preloadTags.join('\n')}\n  </head>`);
      }

      if (updatedHtml !== indexHtml) {
        fs.writeFileSync(indexHtmlPath, updatedHtml, 'utf8');
      }
    },
  };
}

function stampServiceWorkerCacheVersion(): Plugin {
  return {
    name: 'stamp-sw-cache-version',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(import.meta.dirname, 'dist');
      const indexHtmlPath = path.join(distDir, 'index.html');
      const distSwPath = path.join(distDir, 'sw.js');
      if (!fs.existsSync(indexHtmlPath) || !fs.existsSync(distSwPath)) return;
      const hash = crypto
        .createHash('sha256')
        .update(fs.readFileSync(indexHtmlPath))
        .digest('hex')
        .slice(0, 12);
      const coreChunks = collectAppShellPrecacheAssets(distDir);
      const trailCodeChunks = collectTrailCodePrecacheChunks(distDir);
      const audioManifestPath = path.resolve(
        import.meta.dirname,
        'src',
        'data',
        'audioManifest.json'
      );
      const audioManifestHash = fs.existsSync(audioManifestPath)
        ? crypto
            .createHash('sha256')
            .update(fs.readFileSync(audioManifestPath))
            .digest('hex')
            .slice(0, 8)
        : '';
      const swContent = fs.readFileSync(distSwPath, 'utf8');
      let stamped = swContent
        .replaceAll('__BUILD_CACHE_VERSION__', hash)
        .replaceAll('/* __PRECACHE_CORE_CHUNKS__ */ []', JSON.stringify(coreChunks))
        .replaceAll('/* __PRECACHE_TRAIL_CHUNKS__ */ []', JSON.stringify(trailCodeChunks));
      if (audioManifestHash) {
        stamped = stamped.replace(
          /const\s+AUDIO_CACHE\s*=\s*['"](bucknall-archive-audio-v\d+)['"];/,
          `const AUDIO_CACHE = '$1-${audioManifestHash}';`
        );
      }
      if (stamped !== swContent) {
        fs.writeFileSync(distSwPath, stamped, 'utf8');
      }
    },
  };
}

const ENTRY_LUCIDE_ICON_NAMES = new Set([
  'alert-triangle',
  'book-open',
  'bookmark',
  'compass',
  'footprints',
  'house',
  'map',
  'refresh-cw',
  'search',
  'triangle-exclamation-point',
  'wifi-off',
  'x',
]);

const SHARED_UI_TINY_MODULES = [
  '/src/components/CopyActionButton.tsx',
  '/src/components/PlateTriggerButton.tsx',
  '/src/hooks/useRecordFocusHandoff.ts',
  '/src/hooks/useTabSearchQuerySync.ts',
  '/src/utils/localPlateUrl.ts',
  '/src/utils/mediaFraming.ts',
  '/src/data/storyManifestVersion.ts',
];

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    copyFilteredPublicDir(),
    injectPrimaryFontPreloads(),
    stampServiceWorkerCacheVersion(),
  ],
  build: {
    copyPublicDir: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              priority: 30,
              test: (id: string) =>
                id.includes('node_modules/react/') ||
                id.includes('node_modules/react-dom/') ||
                id.includes('node_modules/scheduler/') ||
                (id.includes('node_modules/lucide-react/') &&
                  !id.includes('node_modules/lucide-react/dist/esm/icons/')),
            },
            {
              name: 'leaflet-vendor',
              priority: 25,
              test: /node_modules\/leaflet\//,
            },
            {
              name: 'lucide-icons',
              priority: 15,
              test: (id: string) => {
                if (!id.includes('node_modules/lucide-react/dist/esm/icons/')) return false;
                const iconName = path.basename(id).replace(/\.(?:m?js)$/, '');
                return !ENTRY_LUCIDE_ICON_NAMES.has(iconName);
              },
            },
            {
              name: 'ui-shared',
              priority: 10,
              test: (id: string) => {
                const normalizedId = id.replaceAll('\\', '/');
                return SHARED_UI_TINY_MODULES.some((suffix) => normalizedId.endsWith(suffix));
              },
            },
          ],
        },
      },
    },
  },
  test: {
    environment: 'happy-dom',
    setupFiles: ['./src/test/setup.ts'],
    testTimeout: 45000,
  },
});
