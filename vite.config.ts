/// <reference types="vitest/config" />

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

function stripRawDistImages(): Plugin {
  return {
    name: 'strip-raw-dist-images',
    apply: 'build',
    closeBundle() {
      const distImagesDir = path.resolve(import.meta.dirname, 'dist', 'images');
      if (!fs.existsSync(distImagesDir)) return;
      for (const entry of fs.readdirSync(distImagesDir, { withFileTypes: true })) {
        if (!entry.isFile()) continue;
        const ext = path.extname(entry.name).toLowerCase();
        if (ext === '.png' || ext === '.jpg' || ext === '.jpeg') {
          fs.unlinkSync(path.join(distImagesDir, entry.name));
        }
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
      const swContent = fs.readFileSync(distSwPath, 'utf8');
      const stamped = swContent.replaceAll('__BUILD_CACHE_VERSION__', hash);
      if (stamped !== swContent) {
        fs.writeFileSync(distSwPath, stamped, 'utf8');
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), stripRawDistImages(), stampServiceWorkerCacheVersion()],
  build: {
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
