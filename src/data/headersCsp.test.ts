// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ARCGIS_GEOJSON_OVERLAYS,
  BASE_LAYERS,
  GEOLOGY_WMS_OVERLAYS,
  HISTORIC_OVERLAYS,
} from './mapData';

function extractGlobalHeadersBlock(content: string): Map<string, string> {
  const lines = content.split(/\r?\n/);
  const headers = new Map<string, string>();
  let inGlobalBlock = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    if (!line.startsWith(' ') && !line.startsWith('\t')) {
      inGlobalBlock = trimmed === '/*';
      continue;
    }
    if (inGlobalBlock) {
      const colonIndex = trimmed.indexOf(':');
      if (colonIndex > 0) {
        const name = trimmed.slice(0, colonIndex).trim();
        const value = trimmed.slice(colonIndex + 1).trim();
        headers.set(name, value);
      }
    }
  }

  return headers;
}

function parseCspDirectives(csp: string): Map<string, string[]> {
  const directives = new Map<string, string[]>();
  for (const part of csp.split(';')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const tokens = trimmed.split(/\s+/);
    const [name, ...values] = tokens;
    directives.set(name, values);
  }
  return directives;
}

function getExpectedMapOrigins(): string[] {
  const urls = [
    ...BASE_LAYERS.map((layer) => layer.url),
    ...HISTORIC_OVERLAYS.map((layer) => layer.url).filter((url): url is string => Boolean(url)),
    ...GEOLOGY_WMS_OVERLAYS.map((layer) => layer.wmsUrl),
  ];
  return [...new Set(urls.map((rawUrl) => new URL(rawUrl).origin))].sort();
}

function assertValidHeadersFile(filePath: string): void {
  const content = fs.readFileSync(filePath, 'utf8');
  const headers = extractGlobalHeadersBlock(content);

  expect(headers.get('X-Content-Type-Options')).toBe('nosniff');
  expect(headers.get('Referrer-Policy')).toBe('strict-origin-when-cross-origin');
  expect(headers.get('X-Frame-Options')).toBe('DENY');
  expect(headers.get('Permissions-Policy')).toBe('camera=(), microphone=(), geolocation=(self)');

  const csp = headers.get('Content-Security-Policy');
  expect(csp, `${filePath} must define Content-Security-Policy under /*`).toBeTruthy();

  const directives = parseCspDirectives(csp ?? '');
  expect(directives.get('default-src')).toEqual(["'self'"]);
  expect(directives.get('script-src')).toEqual(["'self'"]);
  expect(directives.get('style-src')).toEqual(["'self'", "'unsafe-inline'"]);
  expect(directives.get('font-src')).toEqual(["'self'"]);
  const expectedConnectOrigins = [
    ...new Set(
      ARCGIS_GEOJSON_OVERLAYS.flatMap((overlay) =>
        overlay.sublayers.map((sub) => new URL(sub.featureServerUrl).origin)
      )
    ),
  ].sort();
  expect(directives.get('connect-src')).toEqual(["'self'", ...expectedConnectOrigins]);
  expect(directives.get('frame-src')).toEqual(['https://www.youtube-nocookie.com']);
  expect(directives.get('object-src')).toEqual(["'none'"]);
  expect(directives.get('base-uri')).toEqual(["'self'"]);
  expect(directives.get('form-action')).toEqual(["'self'"]);
  expect(directives.get('frame-ancestors')).toEqual(["'none'"]);
  expect(directives.has('upgrade-insecure-requests')).toBe(true);

  const imgSrc = directives.get('img-src') ?? [];
  expect(imgSrc).toContain("'self'");
  expect(imgSrc).toContain('data:');

  const expectedMapOrigins = getExpectedMapOrigins();
  expect(expectedMapOrigins).toHaveLength(6);
  expect(imgSrc).not.toContain('https://nls.tileserver.com');
  for (const origin of expectedMapOrigins) {
    expect(imgSrc, `img-src must allow map tile/WMS origin ${origin}`).toContain(origin);
  }
}

describe('Cloudflare Pages _headers Content-Security-Policy', () => {
  it('defines a strict CSP in public/_headers covering all Leaflet map tile and WMS origins', () => {
    const publicHeadersPath = path.resolve(process.cwd(), 'public', '_headers');
    assertValidHeadersFile(publicHeadersPath);
  });
});
