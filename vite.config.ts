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
      const swContent = fs.readFileSync(distSwPath, 'utf8');
      const stamped = swContent.replaceAll('__BUILD_CACHE_VERSION__', hash);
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
    testTimeout: 10000,
  },
});
