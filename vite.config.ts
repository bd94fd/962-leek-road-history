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
    writeBundle() {
      if (!resolvedPublicDir || !fs.existsSync(resolvedPublicDir)) return;
      fs.cpSync(resolvedPublicDir, resolvedOutDir, {
        recursive: true,
        filter: (src) => shouldCopyPublicFile(src, resolvedPublicDir),
      });
    },
  };
}

export const CORE_PRECACHE_CHUNK_PREFIXES = [
  'HistoricMapTab',
  'StoryReaderModal',
  'TrailPrintSheet',
  'leaflet-vendor',
  'localStories',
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

export function collectCorePrecacheChunks(distDir: string): string[] {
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
    const isCoreChunk = CORE_PRECACHE_CHUNK_PREFIXES.some(
      (prefix) => file.startsWith(`${prefix}-`) || file.startsWith(`${prefix}.`)
    );
    if (isCoreChunk && !visited.has(file)) {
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
      const coreChunks = collectCorePrecacheChunks(distDir);
      const swContent = fs.readFileSync(distSwPath, 'utf8');
      const stamped = swContent
        .replaceAll('__BUILD_CACHE_VERSION__', hash)
        .replaceAll('/* __PRECACHE_CORE_CHUNKS__ */ []', JSON.stringify(coreChunks));
      if (stamped !== swContent) {
        fs.writeFileSync(distSwPath, stamped, 'utf8');
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), copyFilteredPublicDir(), stampServiceWorkerCacheVersion()],
  build: {
    copyPublicDir: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/')
          ) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/leaflet/')) {
            return 'leaflet-vendor';
          }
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
