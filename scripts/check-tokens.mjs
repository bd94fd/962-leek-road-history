#!/usr/bin/env node
/**
 * Zero-dependency Tailwind v4 design-token guard for the 962 Leek Road archive.
 *
 * Enforces:
 * 1. No unapproved arbitrary hex colour utilities (e.g. bg-[#...], text-[#...], border-[#...])
 *    outside the small documented domain/data-viz allowlist below.
 * 2. No off-scale Tailwind shadow utilities (shadow, shadow-xs, shadow-sm, shadow-md,
 *    shadow-lg, shadow-xl, shadow-2xl, shadow-inner) — use the 3-tier @theme elevation
 *    tokens: shadow-card, shadow-floating, or shadow-modal.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_DIR = path.join(ROOT, 'src');
const INDEX_HTML = path.join(ROOT, 'index.html');

/**
 * Documented allowlist of intentional domain, status, map, geology, and dark photo-well
 * hex colours that are outside the 10-token archival UI palette in DESIGN.md.
 */
const ALLOWED_DOMAIN_HEX = new Set([
  // Canal, map & wayfinding teal accents
  '#1F4E5F',
  '#163B49',
  '#183E4C',
  '#1F5E5B',
  '#174846',
  '#4A6378',
  // Verified / spotted / completion forest greens
  '#3E5C45',
  '#2B593F',
  '#2F4635',
  '#1F3A26',
  '#1E2E24',
  '#273E2C',
  '#EEF4F0',
  '#C8E6C9',
  // Heritage brass / amber callouts & badges ("Did you know?", alerts, highlights)
  '#FDF6E7',
  '#FDF3E7',
  '#E7D09D',
  '#F4D39E',
  '#7A5311',
  '#7A5714',
  '#755318',
  '#9A6E1C',
  '#5C3A14',
  '#3A2B12',
  '#D4A373',
  // Archival dark photo wells, lightbox & dark hero scrims
  '#1E242B',
  '#141210',
  '#2B2723',
  '#2A2724',
  '#1A1816',
  // Geological strata, colliery/mining & map legend markers
  '#6F4E37',
  '#7C5A3B',
  '#6D28D9',
  '#E07A5F',
  '#E6B8AF',
]);

const INDEX_CSS = path.join(SRC_DIR, 'index.css');

/**
 * Extract canonical @theme hex colours from src/index.css so inline SVG fill/stroke
 * attributes using canonical palette values or domain allowlist values are permitted,
 * while off-palette hex literals are caught.
 */
function loadThemeHexes(cssPath) {
  const themeHexes = new Set();
  if (!fs.existsSync(cssPath)) return themeHexes;
  const css = fs.readFileSync(cssPath, 'utf8');
  const themeMatch = css.match(/@theme\s*\{([\s\S]*?)\}/);
  if (!themeMatch) return themeHexes;
  for (const m of themeMatch[1].matchAll(/#([0-9a-fA-F]{3,8})\b/g)) {
    themeHexes.add(`#${m[1].toUpperCase()}`);
  }
  return themeHexes;
}

const ALLOWED_THEME_HEX = loadThemeHexes(INDEX_CSS);
const ALLOWED_SVG_HEX = new Set([...ALLOWED_THEME_HEX, ...ALLOWED_DOMAIN_HEX]);

const HEX_UTILITY_RE =
  /(?:^|[\s"'`:])(?:[a-z0-9-]+:)*(?:bg|text|border|border-[trblxy]|ring|ring-offset|outline|accent|fill|stroke|from|via|to|decoration|divide|placeholder|caret|shadow)-\[#([0-9a-fA-F]{3,8})\](?:\/[0-9]{1,3})?/g;

const SVG_HEX_ATTR_RE = /(?:^|[\s<])(?:fill|stroke)=["']#([0-9a-fA-F]{3,8})["']/g;

const OFF_SCALE_SHADOW_RE =
  /(?:^|[\s"'`:])(?:[a-z0-9-]+:)*shadow(?:-(?:xs|sm|md|lg|xl|2xl|inner))?(?=[\s"'`]|$)/g;

/**
 * Collect non-test source files under src/ plus index.html.
 */
function collectFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'test' || entry.name === '__tests__') continue;
      collectFiles(full, out);
    } else if (
      /\.(tsx?|css)$/.test(entry.name) &&
      !entry.name.endsWith('.test.ts') &&
      !entry.name.endsWith('.test.tsx')
    ) {
      out.push(full);
    }
  }
  return out;
}

const files = [...collectFiles(SRC_DIR), INDEX_HTML];
const violations = [];

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split(/\r?\n/);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
      continue;
    }

    HEX_UTILITY_RE.lastIndex = 0;
    for (let m = HEX_UTILITY_RE.exec(line); m !== null; m = HEX_UTILITY_RE.exec(line)) {
      const hex = `#${m[1].toUpperCase()}`;
      if (!ALLOWED_DOMAIN_HEX.has(hex)) {
        violations.push({
          file: rel,
          line: i + 1,
          kind: 'hex',
          token: m[0].trim(),
          detail: `Unapproved arbitrary hex utility ${hex} — use a semantic @theme token from src/index.css`,
        });
      }
    }

    // Check inline JSX SVG fill="#..." / stroke="#..." attributes (skip Leaflet template HTML strings)
    if (file.endsWith('.tsx') && !line.includes('`')) {
      SVG_HEX_ATTR_RE.lastIndex = 0;
      for (let m = SVG_HEX_ATTR_RE.exec(line); m !== null; m = SVG_HEX_ATTR_RE.exec(line)) {
        const hex = `#${m[1].toUpperCase()}`;
        if (!ALLOWED_SVG_HEX.has(hex)) {
          violations.push({
            file: rel,
            line: i + 1,
            kind: 'svg-hex',
            token: m[0].trim(),
            detail: `Unapproved inline SVG hex ${hex} — use a CSS variable (var(--color-...)) or canonical @theme token`,
          });
        }
      }
    }

    // Check off-scale shadow classes only in JSX/HTML class strings (skip CSS property names like box-shadow)
    if (!file.endsWith('.css')) {
      OFF_SCALE_SHADOW_RE.lastIndex = 0;
      for (let m = OFF_SCALE_SHADOW_RE.exec(line); m !== null; m = OFF_SCALE_SHADOW_RE.exec(line)) {
        const raw = m[0].trim();
        // Skip CSS property/identifier hits like boxShadow or shadow:
        const matchStart = m.index + (m[0].length - raw.length);
        const prevChar = matchStart > 0 ? line[matchStart - 1] : '';
        if (prevChar === '-' || prevChar === '.' || prevChar === '_') continue;
        // Skip plain English words in prose/comments by requiring class-like context or shadow-<size>
        if (
          raw === 'shadow' &&
          !/className|class=/.test(line) &&
          !/["'`][^"'`]*\bshadow\b/.test(line)
        ) {
          continue;
        }
        violations.push({
          file: rel,
          line: i + 1,
          kind: 'shadow',
          token: raw,
          detail: `Off-scale shadow utility "${raw}" — use shadow-card, shadow-floating, or shadow-modal`,
        });
      }
    }
  }

  // 3. Enforce WCAG 2.2 SC 1.4.11 non-text contrast: interactive <button> elements must not use border-border-hairline
  if (file.endsWith('.tsx')) {
    let idx = 0;
    while (idx < content.length) {
      const start = content.indexOf('<button', idx);
      if (start === -1) break;
      const nextChar = content[start + 7] ?? '';
      if (!/[\s/>]/.test(nextChar)) {
        idx = start + 7;
        continue;
      }
      // Scan to closing '>' of opening <button ...> tag, skipping JSX {...} expressions and quoted strings
      let pos = start + 7;
      let braceDepth = 0;
      let quote = null;
      while (pos < content.length) {
        const ch = content[pos];
        if (quote) {
          if (ch === '\\') {
            pos += 2;
            continue;
          }
          if (ch === quote) quote = null;
        } else if (ch === '"' || ch === "'" || ch === '`') {
          quote = ch;
        } else if (ch === '{') {
          braceDepth += 1;
        } else if (ch === '}' && braceDepth > 0) {
          braceDepth -= 1;
        } else if (ch === '>' && braceDepth === 0) {
          break;
        }
        pos += 1;
      }
      const openTag = content.slice(start, pos + 1);
      if (/\bborder-border-hairline\b/.test(openTag)) {
        const lineNum = content.slice(0, start).split(/\r?\n/).length;
        violations.push({
          file: rel,
          line: lineNum,
          kind: 'button-border-contrast',
          token: 'border-border-hairline',
          detail:
            'Interactive <button> uses low-contrast "border-border-hairline" (fails WCAG 2.2 SC 1.4.11) — use "border-control-border" instead',
        });
      }
      idx = pos + 1;
    }
  }
}

if (violations.length > 0) {
  console.error(`Design token check failed with ${violations.length} violation(s):`);
  for (const v of violations.slice(0, 60)) {
    console.error(`  ${v.file}:${v.line} [${v.kind}] ${v.token} — ${v.detail}`);
  }
  if (violations.length > 60) {
    console.error(`  ... and ${violations.length - 60} more violation(s).`);
  }
  process.exit(1);
}

console.log(`Design token check passed across ${files.length} files.`);
