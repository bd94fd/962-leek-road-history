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
});
