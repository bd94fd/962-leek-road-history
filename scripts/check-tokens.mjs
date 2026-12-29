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

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC_DIR = path.join(ROOT, 'src');
const INDEX_HTML = path.join(ROOT, 'index.html');

/**
 * Documented allowlist of intentional dark-safe surface, filled-badge, map, geology,
 * and dark photo-well hex colours outside the 10-token archival UI palette in DESIGN.md.
 */
export const DARK_SAFE_DOMAIN_HEX = new Set([
  // Pure white text, strokes, and badge interiors on dark or terracotta accents
  '#FFFFFF',
  // Canal, map & wayfinding teal accents (filled badges with text-white & map markers)
  '#1F4E5F',
  '#163B49',
  '#1F5E5B',
  '#174846',
  '#4A6378',
  // Verified / spotted / completion forest greens (filled badges with text-white & high-contrast mint)
  '#3E5C45',
  '#2B593F',
  '#1F3A26',
  '#C8E6C9',
  // Heritage brass / amber accents & dark-safe highlights
  '#E7D09D',
  '#F4D39E',
  '#7A5714',
  '#9A6E1C',
  '#5C3A14',
  // Archival dark photo wells, lightbox & dark hero scrims
  '#141210',
  '#2B2723',
  '#1A1816',
  // Geological strata, colliery/mining & map legend markers
  '#6F4E37',
  '#7C5A3B',
  '#5C4738',
  '#8A6220',
  '#4A7C8C',
  '#6B4E71',
  '#3B6E8C',
  '#6D28D9',
  '#E07A5F',
]);

/**
 * Legacy light-mode pale surfaces restricted to print-only sheets or explicit
 * dark-ink light-surface containers (never paired with dark-theme @theme light inks).
 */
export const RESTRICTED_LEGACY_HEX = new Set(['#FDF3E7', '#EEF4F0']);

const ALLOWED_DOMAIN_HEX = new Set([...DARK_SAFE_DOMAIN_HEX, ...RESTRICTED_LEGACY_HEX]);

const DARK_PAPER_BG = '#171614';
const DARK_CARD_SURFACE = '#22201D';
const MIN_WCAG_AA_TEXT_CONTRAST = 4.5;

const PRINT_ONLY_FILES = new Set(['src/components/TrailPrintSheet.tsx']);
const EXPLICIT_LIGHT_BANNER_FILES = new Set([
  'src/components/OfflineStatusBanner.tsx',
  'src/components/MapStatusBanner.tsx',
]);

const TEXT_HEX_UTILITY_RE =
  /(?:^|[\s"'`:])(?:[a-z0-9-]+:)*text-\[#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\](?:\/[0-9]{1,3})?/g;
const RESTRICTED_PALE_BG_RE =
  /(?:^|[\s"'`:])(?:[a-z0-9-]+:)*bg-\[#(FDF3E7|EEF4F0)\](?:\/[0-9]{1,3})?/gi;
const DARK_THEME_LIGHT_INK_RE =
  /(?:^|[\s"'`:])(?:[a-z0-9-]+:)*text-(?:ink-primary|ink-secondary|potteries-brick|blue-brick|brass-gold|white)(?:\/[0-9]{1,3})?(?=[\s"'`]|$)/;
const EXPLICIT_LIGHT_BG_RE =
  /(?:^|[\s"'`:])(?:[a-z0-9-]+:)*bg-(?:white|\[#(?:FFFFFF|FFF|FDF3E7|EEF4F0)\])(?:\/[0-9]{1,3})?(?=[\s"'`]|$)/i;

function normalizeHex6(hex) {
  const clean = String(hex).replace(/^#/, '').toUpperCase();
  if (clean.length === 3) {
    return `#${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`;
  }
  return `#${clean.slice(0, 6)}`;
}

export function relativeLuminance(hex) {
  const full = normalizeHex6(hex);
  const r = Number.parseInt(full.slice(1, 3), 16) / 255;
  const g = Number.parseInt(full.slice(3, 5), 16) / 255;
  const b = Number.parseInt(full.slice(5, 7), 16) / 255;
  const linearize = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

export function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function findDarkThemeContrastViolations(line, file, lineNum) {
  const found = [];
  const normalizedFile = file.replaceAll('\\', '/');
  if (PRINT_ONLY_FILES.has(normalizedFile) || file.endsWith('.css')) {
    return found;
  }

  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
    return found;
  }

  const hasDarkThemeLightInk = DARK_THEME_LIGHT_INK_RE.test(line);
  const hasExplicitLightBg = EXPLICIT_LIGHT_BG_RE.test(line);
  const isExplicitLightBanner = EXPLICIT_LIGHT_BANNER_FILES.has(normalizedFile);

  RESTRICTED_PALE_BG_RE.lastIndex = 0;
  for (let m = RESTRICTED_PALE_BG_RE.exec(line); m !== null; m = RESTRICTED_PALE_BG_RE.exec(line)) {
    const bgHex = `#${m[1].toUpperCase()}`;
    if (hasDarkThemeLightInk || !isExplicitLightBanner) {
      found.push({
        file: normalizedFile,
        line: lineNum,
        kind: 'dark-theme-surface-contrast',
        token: m[0].trim(),
        detail: `Legacy pale surface ${bgHex} in dark-theme component${hasDarkThemeLightInk ? ' paired with light @theme ink' : ''} — use bg-surface-muted or bg-card-surface instead`,
      });
    }
  }

  if (isExplicitLightBanner) {
    return found;
  }

  TEXT_HEX_UTILITY_RE.lastIndex = 0;
  for (let m = TEXT_HEX_UTILITY_RE.exec(line); m !== null; m = TEXT_HEX_UTILITY_RE.exec(line)) {
    const fullHex = normalizeHex6(`#${m[1]}`);
    // Allow explicit dark-ink text when paired with an explicit light surface on the same element
    if (hasExplicitLightBg && !hasDarkThemeLightInk) {
      continue;
    }
    const paperContrast = contrastRatio(fullHex, DARK_PAPER_BG);
    const cardContrast = contrastRatio(fullHex, DARK_CARD_SURFACE);
    const worstContrast = Math.min(paperContrast, cardContrast);
    if (worstContrast < MIN_WCAG_AA_TEXT_CONTRAST) {
      found.push({
        file: normalizedFile,
        line: lineNum,
        kind: 'dark-theme-text-contrast',
        token: m[0].trim(),
        detail: `Low-contrast text colour ${fullHex} on dark theme (${cardContrast.toFixed(2)}:1 on card-surface, ${paperContrast.toFixed(2)}:1 on paper-bg; requires >= 4.5:1 WCAG AA) — use a compliant @theme token`,
      });
    }
  }

  return found;
}

const INDEX_CSS = path.join(SRC_DIR, 'index.css');
const ARCHIVAL_PALETTE_FILE = path.join(SRC_DIR, 'constants', 'archivalPalette.ts');

/**
 * Extract canonical @theme hex colours from src/index.css so inline SVG fill/stroke
 * attributes and TS/TSX string/template literals using canonical palette values or
 * domain allowlist values are permitted, while off-palette hex literals are caught.
 */
function loadThemePalette(cssPath) {
  const themeHexes = new Set();
  const byToken = new Map();
  if (!fs.existsSync(cssPath)) return { themeHexes, byToken };
  const css = fs.readFileSync(cssPath, 'utf8');
  const themeMatch = css.match(/@theme\s*\{([\s\S]*?)\}/);
  if (!themeMatch) return { themeHexes, byToken };
  for (const m of themeMatch[1].matchAll(/--color-([a-z0-9-]+)\s*:\s*#([0-9a-fA-F]{3,8})\b/g)) {
    const hex = `#${m[2].toUpperCase()}`;
    themeHexes.add(hex);
    byToken.set(m[1], hex);
  }
  return { themeHexes, byToken };
}

const { themeHexes: ALLOWED_THEME_HEX, byToken: THEME_COLOR_BY_TOKEN } =
  loadThemePalette(INDEX_CSS);
const ALLOWED_SVG_HEX = new Set([...ALLOWED_THEME_HEX, ...ALLOWED_DOMAIN_HEX]);

const HEX_UTILITY_RE =
  /(?:^|[\s"'`:])(?:[a-z0-9-]+:)*(?:bg|text|border|border-[trblxy]|ring|ring-offset|outline|accent|fill|stroke|from|via|to|decoration|divide|placeholder|caret|shadow)-\[#([0-9a-fA-F]{3,8})\](?:\/[0-9]{1,3})?/g;

const SVG_HEX_ATTR_RE = /(?:^|[\s<])(?:fill|stroke)=["']#([0-9a-fA-F]{3,8})["']/g;

const LITERAL_HEX_RE = /#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})(?![0-9a-fA-F_-])/g;

const OFF_SCALE_SHADOW_RE =
  /(?:^|[\s"'`:])(?:[a-z0-9-]+:)*shadow(?:-(?:xs|sm|md|lg|xl|2xl|inner))?(?=[\s"'`]|$)/g;

const ARBITRARY_SHADOW_RE = /(?:^|[\s"'`:])(?:[a-z0-9-]+:)*shadow-\[[^\]]+\]/g;

const PURE_BLACK_UTILITY_RE =
  /(?:^|[\s"'`:])(?:[a-z0-9-]+:)*(?:bg|from|via|to|text|border|border-[trblxy]|ring|ring-offset|outline|accent|fill|stroke|decoration|divide|placeholder|caret)-black(?:\/[0-9]{1,3})?(?=[\s"'`]|$)/g;

const PURE_BLACK_RGBA_RE = /rgba?\(\s*0\s*(?:,\s*0\s*,\s*0|\s+0\s+0)\b[^)]*\)/gi;

export function findPureBlackAndArbitraryShadowViolations(line, file, lineNum) {
  const found = [];
  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) {
    return found;
  }

  if (!file.endsWith('.css')) {
    PURE_BLACK_UTILITY_RE.lastIndex = 0;
    for (
      let m = PURE_BLACK_UTILITY_RE.exec(line);
      m !== null;
      m = PURE_BLACK_UTILITY_RE.exec(line)
    ) {
      found.push({
        file,
        line: lineNum,
        kind: 'pure-black-utility',
        token: m[0].trim(),
        detail: `Pure-black Tailwind utility "${m[0].trim()}" — use warm archival scrim-espresso or ink-primary tokens instead`,
      });
    }

    ARBITRARY_SHADOW_RE.lastIndex = 0;
    for (let m = ARBITRARY_SHADOW_RE.exec(line); m !== null; m = ARBITRARY_SHADOW_RE.exec(line)) {
      found.push({
        file,
        line: lineNum,
        kind: 'arbitrary-shadow',
        token: m[0].trim(),
        detail: `Arbitrary shadow utility "${m[0].trim()}" — use @theme elevation tokens (shadow-card, shadow-floating, shadow-modal, shadow-bottom-nav, shadow-divider-glow)`,
      });
    }
  }

  PURE_BLACK_RGBA_RE.lastIndex = 0;
  for (let m = PURE_BLACK_RGBA_RE.exec(line); m !== null; m = PURE_BLACK_RGBA_RE.exec(line)) {
    found.push({
      file,
      line: lineNum,
      kind: 'pure-black-rgba',
      token: m[0].trim(),
      detail: `Raw pure-black "${m[0].trim()}" — use warm espresso rgba(20, 18, 16, ...) or warm ink rgba(30, 28, 26, ...)`,
    });
  }

  return found;
}

const SUB_12PX_TAILWIND_RE = /(?:^|[\s"'`:])(?:[a-z0-9-]+:)*text-\[(\d*\.\d+|\d+)(px|rem|pt)\]/gi;
const SUB_12PX_CSS_RE = /font-size\s*:\s*(\d*\.\d+|\d+)(px|rem|pt)\b/gi;
const SUB_12PX_INLINE_STYLE_STR_RE = /fontSize\s*:\s*['"](\d*\.\d+|\d+)(px|rem|pt)['"]/gi;
const SUB_12PX_INLINE_STYLE_NUM_RE = /fontSize\s*:\s*(\d*\.\d+|\d+)(?=\s*(?:[,}\r\n]|$))/g;

function toPixels(value, unit) {
  const num = Number.parseFloat(value);
  if (!Number.isFinite(num)) return Number.NaN;
  const normalizedUnit = String(unit || 'px').toLowerCase();
  if (normalizedUnit === 'rem') return num * 16;
  if (normalizedUnit === 'pt') return (num * 4) / 3;
  return num;
}

export function findSub12PxFontViolations(line, file, lineNum) {
  const found = [];

  SUB_12PX_TAILWIND_RE.lastIndex = 0;
  for (let m = SUB_12PX_TAILWIND_RE.exec(line); m !== null; m = SUB_12PX_TAILWIND_RE.exec(line)) {
    const px = toPixels(m[1], m[2]);
    if (Number.isFinite(px) && px < 12) {
      found.push({
        file,
        line: lineNum,
        kind: 'sub-12px-font',
        token: m[0].trim(),
        detail: `Sub-12px Tailwind font size (${m[1]}${m[2]} = ${Number(px.toFixed(2))}px) violates the 12px typography floor — use text-xs or .text-micro-label`,
      });
    }
  }

  SUB_12PX_CSS_RE.lastIndex = 0;
  for (let m = SUB_12PX_CSS_RE.exec(line); m !== null; m = SUB_12PX_CSS_RE.exec(line)) {
    const px = toPixels(m[1], m[2]);
    if (Number.isFinite(px) && px < 12) {
      found.push({
        file,
        line: lineNum,
        kind: 'sub-12px-font',
        token: m[0].trim(),
        detail: `Sub-12px CSS font-size (${m[1]}${m[2]} = ${Number(px.toFixed(2))}px) violates the 12px typography floor — use >= 12px`,
      });
    }
  }

  SUB_12PX_INLINE_STYLE_STR_RE.lastIndex = 0;
  for (
    let m = SUB_12PX_INLINE_STYLE_STR_RE.exec(line);
    m !== null;
    m = SUB_12PX_INLINE_STYLE_STR_RE.exec(line)
  ) {
    const px = toPixels(m[1], m[2]);
    if (Number.isFinite(px) && px < 12) {
      found.push({
        file,
        line: lineNum,
        kind: 'sub-12px-font',
        token: m[0].trim(),
        detail: `Sub-12px inline fontSize (${m[1]}${m[2]} = ${Number(px.toFixed(2))}px) violates the 12px typography floor — use >= 12px`,
      });
    }
  }

  SUB_12PX_INLINE_STYLE_NUM_RE.lastIndex = 0;
  for (
    let m = SUB_12PX_INLINE_STYLE_NUM_RE.exec(line);
    m !== null;
    m = SUB_12PX_INLINE_STYLE_NUM_RE.exec(line)
  ) {
    const px = toPixels(m[1], 'px');
    if (Number.isFinite(px) && px < 12) {
      found.push({
        file,
        line: lineNum,
        kind: 'sub-12px-font',
        token: m[0].trim(),
        detail: `Sub-12px inline numeric fontSize (${px}px) violates the 12px typography floor — use >= 12px`,
      });
    }
  }

  return found;
}

/**
 * Convert camelCase key in archivalPalette.ts (e.g. potteriesBrick) to kebab-case @theme token (potteries-brick).
 */
function camelToKebab(name) {
  return name.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`);
}

/**
 * Verify that ARCHIVAL_PALETTE in src/constants/archivalPalette.ts stays synced with @theme in src/index.css.
 */
function checkArchivalPaletteSync(outViolations) {
  if (!fs.existsSync(ARCHIVAL_PALETTE_FILE)) {
    outViolations.push({
      file: path.relative(ROOT, ARCHIVAL_PALETTE_FILE),
      line: 1,
      kind: 'palette-sync',
      token: 'ARCHIVAL_PALETTE',
      detail: 'Missing src/constants/archivalPalette.ts — canonical palette constants are required',
    });
    return;
  }
  const rel = path.relative(ROOT, ARCHIVAL_PALETTE_FILE);
  const src = fs.readFileSync(ARCHIVAL_PALETTE_FILE, 'utf8');
  const blockMatch = src.match(
    /export\s+const\s+ARCHIVAL_PALETTE\s*=\s*\{([\s\S]*?)\}\s*as\s+const/
  );
  if (!blockMatch) {
    outViolations.push({
      file: rel,
      line: 1,
      kind: 'palette-sync',
      token: 'ARCHIVAL_PALETTE',
      detail:
        'Could not locate exported ARCHIVAL_PALETTE object in src/constants/archivalPalette.ts',
    });
    return;
  }
  const blockStartLine = src.slice(0, blockMatch.index).split(/\r?\n/).length;
  const blockLines = blockMatch[1].split(/\r?\n/);
  const seenTokens = new Set();
  for (let i = 0; i < blockLines.length; i++) {
    const m = blockLines[i].match(/^\s*([a-zA-Z0-9_]+)\s*:\s*['"]#([0-9a-fA-F]{3,8})['"]/);
    if (!m) continue;
    const key = m[1];
    const hex = `#${m[2].toUpperCase()}`;
    const tokenName = camelToKebab(key);
    seenTokens.add(tokenName);
    const expected = THEME_COLOR_BY_TOKEN.get(tokenName);
    if (!expected) {
      outViolations.push({
        file: rel,
        line: blockStartLine + i,
        kind: 'palette-sync',
        token: `${key}: ${hex}`,
        detail: `No matching --color-${tokenName} token found in src/index.css @theme`,
      });
    } else if (expected !== hex) {
      outViolations.push({
        file: rel,
        line: blockStartLine + i,
        kind: 'palette-sync',
        token: `${key}: ${hex}`,
        detail: `ARCHIVAL_PALETTE.${key} (${hex}) does not match @theme --color-${tokenName} (${expected})`,
      });
    }
  }
  for (const [tokenName, expectedHex] of THEME_COLOR_BY_TOKEN.entries()) {
    if (!seenTokens.has(tokenName)) {
      outViolations.push({
        file: rel,
        line: blockStartLine,
        kind: 'palette-sync',
        token: `--color-${tokenName}`,
        detail: `@theme --color-${tokenName} (${expectedHex}) is missing from ARCHIVAL_PALETTE`,
      });
    }
  }
}

/**
 * Extract string and template literal segments from a TS/TSX source file (skipping comments)
 * so raw hex literals in Leaflet HTML templates, data modules, and inline styles can be checked.
 */
function extractStringAndTemplateSegments(content) {
  const segments = [];
  let i = 0;
  let line = 1;
  const len = content.length;

  while (i < len) {
    const ch = content[i];
    if (ch === '\n') {
      line += 1;
      i += 1;
      continue;
    }
    // Line comment
    if (ch === '/' && content[i + 1] === '/') {
      while (i < len && content[i] !== '\n') i += 1;
      continue;
    }
    // Block comment
    if (ch === '/' && content[i + 1] === '*') {
      i += 2;
      while (i < len && !(content[i] === '*' && content[i + 1] === '/')) {
        if (content[i] === '\n') line += 1;
        i += 1;
      }
      i += 2;
      continue;
    }
    // Single or double quoted string literal
    if (ch === "'" || ch === '"') {
      const quote = ch;
      const startLine = line;
      i += 1;
      let buf = '';
      while (i < len && content[i] !== quote) {
        if (content[i] === '\\') {
          buf += content[i] + (content[i + 1] ?? '');
          if (content[i + 1] === '\n') line += 1;
          i += 2;
          continue;
        }
        if (content[i] === '\n') {
          line += 1;
          break;
        }
        buf += content[i];
        i += 1;
      }
      i += 1;
      if (buf.includes('#')) {
        segments.push({ text: buf, startLine });
      }
      continue;
    }
    // Template literal
    if (ch === '`') {
      const startLine = line;
      i += 1;
      let buf = '';
      let segLine = startLine;
      while (i < len && content[i] !== '`') {
        if (content[i] === '\\') {
          buf += content[i] + (content[i + 1] ?? '');
          if (content[i + 1] === '\n') line += 1;
          i += 2;
          continue;
        }
        if (content[i] === '\n') {
          if (buf.includes('#')) {
            segments.push({ text: buf, startLine: segLine });
          }
          buf = '';
          line += 1;
          segLine = line;
          i += 1;
          continue;
        }
        buf += content[i];
        i += 1;
      }
      if (buf.includes('#')) {
        segments.push({ text: buf, startLine: segLine });
      }
      i += 1;
      continue;
    }
    i += 1;
  }
  return segments;
}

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

export function findCssLiteralHexViolations(content, relFile) {
  const found = [];
  // Strip CSS block comments and @theme { ... } declarations while preserving line numbers
  const masked = content
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ' '))
    .replace(/@theme\s*\{[\s\S]*?\}/g, (block) => block.replace(/[^\n]/g, ' '));
  const lines = masked.split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    LITERAL_HEX_RE.lastIndex = 0;
    for (let m = LITERAL_HEX_RE.exec(line); m !== null; m = LITERAL_HEX_RE.exec(line)) {
      const normalizedHex = `#${m[1].toUpperCase()}`;
      if (!ALLOWED_SVG_HEX.has(normalizedHex)) {
        found.push({
          file: relFile,
          line: i + 1,
          kind: 'literal-hex',
          token: normalizedHex,
          detail: `Off-palette raw hex literal ${normalizedHex} in CSS — use a canonical @theme var(--color-*) token`,
        });
      }
    }
  }
  return found;
}

export function runTokenChecks() {
  const files = [...collectFiles(SRC_DIR), INDEX_HTML];
  const violations = [];

  checkArchivalPaletteSync(violations);

  for (const file of files) {
    const rel = path.relative(ROOT, file);
    const content = fs.readFileSync(file, 'utf8');
    const lines = content.split(/\r?\n/);

    if (file.endsWith('.css')) {
      violations.push(...findCssLiteralHexViolations(content, rel));
    }

    // Check raw hex colours inside TS/TSX string & template literals (excluding archivalPalette.ts)
    if (/\.(?:ts|tsx)$/.test(file) && path.resolve(file) !== path.resolve(ARCHIVAL_PALETTE_FILE)) {
      const segments = extractStringAndTemplateSegments(content);
      for (const seg of segments) {
        // Skip URLs/hash fragments like "#tab=map", "#123" (non-colour), or Tailwind arbitrary utilities already checked below
        LITERAL_HEX_RE.lastIndex = 0;
        for (let m = LITERAL_HEX_RE.exec(seg.text); m !== null; m = LITERAL_HEX_RE.exec(seg.text)) {
          const idx = m.index;
          const before = idx > 0 ? seg.text[idx - 1] : '';
          // Skip Tailwind arbitrary class syntax like bg-[#1F4E5F] (covered by HEX_UTILITY_RE)
          if (before === '[') continue;
          // Skip URLs with hash anchors like https://...#abc or #123 in prose/route refs (require 6 or 8 hex digits, or CSS colour context for 3-digit hex)
          const digits = m[1];
          if (digits.length === 3) {
            const contextBefore = seg.text.slice(Math.max(0, idx - 16), idx);
            if (!/(?:color|background|border|fill|stroke|shadow|:\s*)\s*$/i.test(contextBefore)) {
              continue;
            }
          }
          const normalizedHex = `#${digits.toUpperCase()}`;
          if (!ALLOWED_SVG_HEX.has(normalizedHex)) {
            violations.push({
              file: rel,
              line: seg.startLine,
              kind: 'literal-hex',
              token: normalizedHex,
              detail: `Off-palette raw hex literal ${normalizedHex} in TS/TSX string/template — import from src/constants/archivalPalette.ts or use a canonical @theme token`,
            });
          }
        }
      }
    }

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
        for (
          let m = OFF_SCALE_SHADOW_RE.exec(line);
          m !== null;
          m = OFF_SCALE_SHADOW_RE.exec(line)
        ) {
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

      // 4. Enforce 12px minimum typography floor across all non-test source files
      violations.push(...findSub12PxFontViolations(line, rel, i + 1));

      // 5. Enforce warm archival espresso scrims and @theme elevation tokens
      violations.push(...findPureBlackAndArbitraryShadowViolations(line, rel, i + 1));

      // 6. Enforce WCAG AA >= 4.5:1 dark-theme text contrast and reject pale alert surfaces paired with light inks
      violations.push(...findDarkThemeContrastViolations(line, rel, i + 1));
    }

    // 3. Enforce WCAG 2.2 SC 1.4.11 non-text contrast and SC 2.4.7 focus visibility on interactive controls
    if (file.endsWith('.tsx')) {
      const controlTags = ['button', 'input', 'select', 'textarea'];
      for (const tagName of controlTags) {
        const needle = `<${tagName}`;
        let idx = 0;
        while (idx < content.length) {
          const start = content.indexOf(needle, idx);
          if (start === -1) break;
          const nextChar = content[start + needle.length] ?? '';
          if (!/[\s/>]/.test(nextChar)) {
            idx = start + needle.length;
            continue;
          }
          // Scan to closing '>' of opening tag, skipping JSX {...} expressions and quoted strings
          let pos = start + needle.length;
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
          const lineNum = content.slice(0, start).split(/\r?\n/).length;
          if (/\bborder-border-hairline\b/.test(openTag)) {
            violations.push({
              file: rel,
              line: lineNum,
              kind:
                tagName === 'button' ? 'button-border-contrast' : 'form-control-border-contrast',
              token: 'border-border-hairline',
              detail: `Interactive <${tagName}> uses low-contrast "border-border-hairline" (fails WCAG 2.2 SC 1.4.11) — use "border-control-border" or ".archive-input-light" instead`,
            });
          }
          if (
            tagName !== 'button' &&
            /\bfocus:outline-hidden\b/.test(openTag) &&
            !/\bfocus-visible:(?:outline-|ring-)/.test(openTag)
          ) {
            violations.push({
              file: rel,
              line: lineNum,
              kind: 'form-control-focus-visible',
              token: 'focus:outline-hidden',
              detail: `Form control <${tagName}> strips focus outline with "focus:outline-hidden" without a "focus-visible:outline-" or "focus-visible:ring-" replacement (fails WCAG 2.2 SC 2.4.7)`,
            });
          }
          idx = pos + 1;
        }
      }
    }
  }

  return { files, violations };
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  const { files, violations } = runTokenChecks();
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
}
