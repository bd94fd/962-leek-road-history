#!/usr/bin/env node
/**
 * Build-time static React prerender for the default Explore landing view.
 *
 * Renders <App /> via Vite's SSR module loader and injects the resulting static
 * HTML directly into <div id="root"></div> in dist/index.html so first paint
 * includes the full header, Explore hero <picture>, and story grid before JS
 * executes, while preserving strict CSP (zero inline <script> tags).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { createServer } from 'vite';

const ROOT = path.resolve(import.meta.dirname, '..');
const DEFAULT_DIST_DIR = path.join(ROOT, 'dist');
const ROOT_PLACEHOLDER = '<div id="root"></div>';

export async function prerenderLanding({ distDir = DEFAULT_DIST_DIR } = {}) {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error(`Missing built index.html at ${indexHtmlPath} — run "vite build" first.`);
  }

  const templateHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  if (!templateHtml.includes(ROOT_PLACEHOLDER)) {
    throw new Error(`Expected ${ROOT_PLACEHOLDER} placeholder in ${indexHtmlPath}.`);
  }

  const server = await createServer({
    root: ROOT,
    appType: 'custom',
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false },
  });

  let renderedHtml = '';
  try {
    const mod = await server.ssrLoadModule('/src/App.tsx');
    const App = mod.default;
    if (typeof App !== 'function') {
      throw new Error('Failed to load default export App component from /src/App.tsx');
    }
    renderedHtml = renderToString(createElement(App));
  } finally {
    await server.close();
  }

  if (!renderedHtml?.includes('<picture')) {
    throw new Error(
      'Prerendered HTML is empty or missing expected Explore hero <picture> element.'
    );
  }

  const finalHtml = templateHtml.replace(ROOT_PLACEHOLDER, `<div id="root">${renderedHtml}</div>`);
  fs.writeFileSync(indexHtmlPath, finalHtml, 'utf8');
  return {
    indexHtmlPath,
    bytes: Buffer.byteLength(finalHtml, 'utf8'),
    renderedBytes: Buffer.byteLength(renderedHtml, 'utf8'),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const { renderedBytes } = await prerenderLanding();
  console.log(
    `Prerendered default Explore landing view into dist/index.html (${(renderedBytes / 1024).toFixed(1)} kB HTML).`
  );
}
