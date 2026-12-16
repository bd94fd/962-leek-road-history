/// <reference types="vitest/config" />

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

export default defineConfig({
  plugins: [react(), tailwindcss(), stripRawDistImages()],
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
