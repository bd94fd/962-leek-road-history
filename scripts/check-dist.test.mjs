// @vitest-environment node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { verifyDistDirectory } from './check-dist.mjs';

const tempDirs = [];

function createFixtureDist() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'check-dist-test-'));
  tempDirs.push(root);
  const distDir = path.join(root, 'dist');
  const assetsDir = path.join(distDir, 'assets');
  const optimizedDir = path.join(distDir, 'images', 'optimized');
  fs.mkdirSync(assetsDir, { recursive: true });
  fs.mkdirSync(optimizedDir, { recursive: true });

  fs.writeFileSync(
    path.join(distDir, 'index.html'),
    '<!doctype html><html><head><link rel="stylesheet" href="/assets/index.css"></head><body><script type="module" src="/assets/index.js"></script></body></html>'
  );
  fs.writeFileSync(path.join(assetsDir, 'index.js'), 'console.log("ok");');
  fs.writeFileSync(path.join(assetsDir, 'index.css'), 'body { margin: 0; }');
  fs.writeFileSync(path.join(distDir, '_headers'), '/*\n  X-Frame-Options: DENY\n');
  fs.writeFileSync(path.join(optimizedDir, 'sample-full.webp'), Buffer.from('RIFF....WEBP'));
  fs.writeFileSync(path.join(optimizedDir, 'sample-full.avif'), Buffer.from('....ftypavif'));

  const variantsPath = path.join(root, 'imageVariants.json');
  fs.writeFileSync(
    variantsPath,
    JSON.stringify({
      'sample.jpg': {
        width: 100,
        height: 100,
        profile: 'photo',
        full: '/images/optimized/sample-full.webp',
        avif: { full: '/images/optimized/sample-full.avif' },
      },
    })
  );

  return { root, distDir, assetsDir, optimizedDir, variantsPath };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe('check-dist verifyDistDirectory', () => {
  it('passes on a clean fixture dist directory with exact variant parity', () => {
    const { distDir, variantsPath } = createFixtureDist();
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(result.errors).toEqual([]);
    expect(result.optimizedCount).toBe(2);
  });

  it('detects missing derivatives against imageVariants.json', () => {
    const { distDir, optimizedDir, variantsPath } = createFixtureDist();
    fs.unlinkSync(path.join(optimizedDir, 'sample-full.avif'));
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(result.errors.some((e) => e.includes('Missing expected optimized derivative'))).toBe(
      true
    );
  });

  it('detects unexpected extra derivatives in dist/images/optimized/', () => {
    const { distDir, optimizedDir, variantsPath } = createFixtureDist();
    fs.writeFileSync(path.join(optimizedDir, 'orphan.webp'), Buffer.from('RIFF....WEBP'));
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(result.errors.some((e) => e.includes('Unexpected extra optimized derivative'))).toBe(
      true
    );
  });

  it('detects nested raw .png/.jpg files inside dist/images/', () => {
    const { distDir, variantsPath } = createFixtureDist();
    const nestedDir = path.join(distDir, 'images', 'nested');
    fs.mkdirSync(nestedDir, { recursive: true });
    fs.writeFileSync(path.join(nestedDir, 'leaked.jpg'), Buffer.from([0xff, 0xd8, 0xff]));
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(result.errors.some((e) => e.includes('Leaked raw image in dist/images/'))).toBe(true);
  });

  it('detects missing local script/link bundles referenced by dist/index.html', () => {
    const { distDir, assetsDir, variantsPath } = createFixtureDist();
    fs.unlinkSync(path.join(assetsDir, 'index.css'));
    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(
      result.errors.some((e) => e.includes('references missing local asset: /assets/index.css'))
    ).toBe(true);
  });

  it('passes when valid PWA assets (sw.js, manifest.webmanifest, icons) and preload imagesrcset are present', () => {
    const { root, distDir, variantsPath } = createFixtureDist();
    const iconsDir = path.join(distDir, 'icons');
    fs.mkdirSync(iconsDir, { recursive: true });
    fs.writeFileSync(path.join(iconsDir, 'icon-192.png'), Buffer.from('PNG192'));
    fs.writeFileSync(path.join(iconsDir, 'icon-512.png'), Buffer.from('PNG512'));
    const swContent =
      "const SHELL_URLS = ['/', '/index.html', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png'];\n";
    const publicSwPath = path.join(root, 'public-sw.js');
    fs.writeFileSync(publicSwPath, swContent);
    fs.writeFileSync(path.join(distDir, 'sw.js'), swContent);
    fs.writeFileSync(
      path.join(distDir, 'manifest.webmanifest'),
      JSON.stringify({
        name: 'Test',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
        ],
      })
    );
    fs.writeFileSync(
      path.join(distDir, 'index.html'),
      '<!doctype html><html><head><link rel="preload" as="image" imagesrcset="/images/optimized/sample-full.avif 480w, /images/optimized/sample-full.webp 640w" /><link rel="stylesheet" href="/assets/index.css"></head><body><script type="module" src="/assets/index.js"></script></body></html>'
    );

    const result = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      publicSwPath,
      imageVariantsPath: variantsPath,
      requirePwaAssets: true,
    });
    expect(result.errors).toEqual([]);
  });

  it('detects missing or mismatched dist/sw.js and missing SHELL_URLS targets', () => {
    const { root, distDir, variantsPath } = createFixtureDist();
    const missingResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
      requirePwaAssets: true,
    });
    expect(missingResult.errors.some((e) => e.includes('Missing PWA service worker'))).toBe(true);
    expect(missingResult.errors.some((e) => e.includes('Missing PWA web app manifest'))).toBe(true);

    const publicSwPath = path.join(root, 'public-sw.js');
    fs.writeFileSync(publicSwPath, "const SHELL_URLS = ['/'];\n");
    fs.writeFileSync(
      path.join(distDir, 'sw.js'),
      "const SHELL_URLS = ['/', '/icons/missing-icon.png'];\n"
    );
    const mismatchResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      publicSwPath,
      imageVariantsPath: variantsPath,
      requirePwaAssets: false,
    });
    expect(mismatchResult.errors.some((e) => e.includes('dist/sw.js does not match'))).toBe(true);
    expect(
      mismatchResult.errors.some((e) =>
        e.includes('SHELL_URLS references missing asset: /icons/missing-icon.png')
      )
    ).toBe(true);
  });

  it('detects invalid dist/manifest.webmanifest JSON, missing icons[].src, and broken imagesrcset preload targets', () => {
    const { distDir, variantsPath } = createFixtureDist();
    fs.writeFileSync(path.join(distDir, 'manifest.webmanifest'), '{ bad json');
    const badJsonResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(
      badJsonResult.errors.some((e) => e.includes('dist/manifest.webmanifest: invalid JSON'))
    ).toBe(true);

    fs.writeFileSync(
      path.join(distDir, 'manifest.webmanifest'),
      JSON.stringify({
        name: 'Test',
        icons: [{ src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' }],
      })
    );
    fs.writeFileSync(
      path.join(distDir, 'index.html'),
      '<!doctype html><html><head><link rel="preload" as="image" imagesrcset="/images/optimized/missing.480w.avif 480w" /><link rel="stylesheet" href="/assets/index.css"></head><body><script type="module" src="/assets/index.js"></script></body></html>'
    );
    const brokenTargetsResult = verifyDistDirectory({
      distDir,
      publicHeadersPath: null,
      imageVariantsPath: variantsPath,
    });
    expect(
      brokenTargetsResult.errors.some((e) =>
        e.includes('dist/manifest.webmanifest references missing icon: /icons/icon-512.png')
      )
    ).toBe(true);
    expect(
      brokenTargetsResult.errors.some((e) =>
        e.includes('references missing local asset: /images/optimized/missing.480w.avif')
      )
    ).toBe(true);
  });
});
