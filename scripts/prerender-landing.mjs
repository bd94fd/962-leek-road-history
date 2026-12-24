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
import * as esbuild from 'esbuild';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { stampServiceWorkerAppCache } from './lib/sw-precache.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DEFAULT_DIST_DIR = path.join(ROOT, 'dist');
const ROOT_PLACEHOLDER = '<div id="root"></div>';

const cssStubAndReactExternalPlugin = {
  name: 'prerender-ssr-stubs',
  setup(build) {
    build.onResolve({ filter: /\.css(?:\?.*)?$/ }, (args) => ({
      path: args.path,
      namespace: 'css-stub',
    }));
    build.onLoad({ filter: /.*/, namespace: 'css-stub' }, () => ({
      contents: '',
      loader: 'js',
    }));
    build.onResolve({ filter: /^(?:react(?:-dom)?(?:\/.*)?|lucide-react)$/ }, (args) => ({
      path: import.meta.resolve(args.path),
      external: true,
    }));
    build.onResolve({ filter: /.*/ }, (args) => {
      if (args.kind === 'dynamic-import') {
        return { path: args.path, namespace: 'dynamic-import-stub' };
      }
      return null;
    });
    build.onLoad({ filter: /.*/, namespace: 'dynamic-import-stub' }, () => ({
      contents: 'export default function DynamicImportStub() { return null; }',
      loader: 'js',
    }));
  },
};

export async function prerenderLanding({ distDir = DEFAULT_DIST_DIR } = {}) {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error(`Missing built index.html at ${indexHtmlPath} — run "vite build" first.`);
  }

  const templateHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  if (!templateHtml.includes(ROOT_PLACEHOLDER)) {
    throw new Error(`Expected ${ROOT_PLACEHOLDER} placeholder in ${indexHtmlPath}.`);
  }

  const buildResult = await esbuild.build({
    entryPoints: [path.join(ROOT, 'src', 'App.tsx')],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'esm',
    jsx: 'automatic',
    logLevel: 'silent',
    plugins: [cssStubAndReactExternalPlugin],
  });

  const bundledCode = buildResult.outputFiles[0]?.text;
  if (!bundledCode) {
    throw new Error('esbuild produced empty SSR output for src/App.tsx');
  }

  const dataUrl = `data:text/javascript;base64,${Buffer.from(bundledCode, 'utf8').toString('base64')}`;
  const mod = await import(dataUrl);
  const App = mod.default;
  if (typeof App !== 'function') {
    throw new Error('Failed to load default export App component from /src/App.tsx');
  }
  const renderedHtml = renderToString(createElement(App));

  if (!renderedHtml?.includes('<picture')) {
    throw new Error(
      'Prerendered HTML is empty or missing expected Explore hero <picture> element.'
    );
  }

  const finalHtml = templateHtml.replace(
    ROOT_PLACEHOLDER,
    () => `<div id="root">${renderedHtml}</div>`
  );
  fs.writeFileSync(indexHtmlPath, finalHtml, 'utf8');
  const swStamp = stampServiceWorkerAppCache(distDir);
  return {
    indexHtmlPath,
    bytes: Buffer.byteLength(finalHtml, 'utf8'),
    renderedBytes: Buffer.byteLength(renderedHtml, 'utf8'),
    appCacheHash: swStamp?.hash ?? null,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const { renderedBytes } = await prerenderLanding();
  console.log(
    `Prerendered default Explore landing view into dist/index.html (${(renderedBytes / 1024).toFixed(1)} kB HTML).`
  );
}
