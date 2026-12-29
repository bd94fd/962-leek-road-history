// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  contrastRatio,
  findCssLiteralHexViolations,
  findDarkThemeContrastViolations,
  findPureBlackAndArbitraryShadowViolations,
  findSub12PxFontViolations,
  runTokenChecks,
} from './check-tokens.mjs';

describe('check-tokens 12px typography floor', () => {
  it('flags all five newly hardened sub-12px font-size syntaxes', () => {
    const cases = [
      '<span className="text-[0.625rem]">tiny rem</span>',
      '<span className="text-[8pt]">tiny pt</span>',
      '<span style={{ fontSize: 10 }}>numeric</span>',
      '<span style={{ fontSize: "0.65rem" }}>inline rem</span>',
      '<span style={{ fontSize: "8pt" }}>inline pt</span>',
      '.label { font-size: .65rem; }',
      '.label { font-size: 8pt; }',
    ];

    for (const line of cases) {
      const violations = findSub12PxFontViolations(line, 'src/Example.tsx', 1);
      expect(violations.length, `expected sub-12px violation for: ${line}`).toBeGreaterThan(0);
      expect(violations[0].kind).toBe('sub-12px-font');
    }
  });

  it('allows valid >= 12px equivalents across px, rem, pt, and numeric fontSize', () => {
    const validCases = [
      '<span className="text-[12px]">ok px</span>',
      '<span className="text-[0.75rem]">ok rem</span>',
      '<span className="text-[9pt]">ok pt</span>',
      '<span style={{ fontSize: 12 }}>ok num</span>',
      '<span style={{ fontSize: "0.75rem" }}>ok inline rem</span>',
      '<span style={{ fontSize: "9pt" }}>ok inline pt</span>',
      '.label { font-size: .75rem; }',
      '.label { font-size: 9pt; }',
    ];

    for (const line of validCases) {
      const violations = findSub12PxFontViolations(line, 'src/Example.tsx', 1);
      expect(violations, `expected zero violations for: ${line}`).toEqual([]);
    }
  });
});

describe('check-tokens Wave 72 palette consolidation', () => {
  it('passes runTokenChecks() across the repository with zero violations and excludes pruned duplicate hexes', () => {
    const { violations } = runTokenChecks();
    expect(violations).toEqual([]);

    const scriptSrc = fs.readFileSync(
      path.resolve(import.meta.dirname, 'check-tokens.mjs'),
      'utf8'
    );
    const prunedDuplicates = [
      '#183E4C',
      '#2F4635',
      '#1E2E24',
      '#273E2C',
      '#FDF6E7',
      '#7A5311',
      '#755318',
      '#D4A373',
      '#1E242B',
      '#2A2724',
    ];
    for (const hex of prunedDuplicates) {
      expect(scriptSrc).not.toContain(`'${hex}'`);
    }
  });
});

describe('check-tokens warm archival espresso scrims and elevation tokens', () => {
  it('flags pure-black utilities, raw rgba(0, 0, 0, ...), and arbitrary shadow-[...] classes', () => {
    const blackUtilities = [
      '<span className="bg-black/75 text-white">badge</span>',
      '<div className="bg-linear-to-t from-black/70 to-transparent" />',
      '<dialog className="backdrop:bg-black/75" />',
    ];
    for (const line of blackUtilities) {
      const violations = findPureBlackAndArbitraryShadowViolations(line, 'src/Example.tsx', 1);
      expect(violations.some((v) => v.kind === 'pure-black-utility')).toBe(true);
    }

    const rawBlackRgba = [
      'dialog.lightbox-dialog::backdrop { background-color: rgba(0, 0, 0, 0.85); }',
      '.archive-input-dark { background-color: rgb(0 0 0 / 0.4); }',
    ];
    for (const line of rawBlackRgba) {
      const violations = findPureBlackAndArbitraryShadowViolations(line, 'src/index.css', 1);
      expect(violations.some((v) => v.kind === 'pure-black-rgba')).toBe(true);
    }

    const arbitraryShadows = [
      '<nav className="shadow-[0_-2px_10px_rgba(30,28,26,0.06)]" />',
      '<div className="shadow-[0_0_6px_rgba(0,0,0,0.7)]" />',
    ];
    for (const line of arbitraryShadows) {
      const violations = findPureBlackAndArbitraryShadowViolations(line, 'src/Example.tsx', 1);
      expect(violations.some((v) => v.kind === 'arbitrary-shadow')).toBe(true);
    }
  });

  it('allows warm scrim-espresso, ink-primary, and semantic shadow tokens', () => {
    const validCases = [
      {
        line: '<span className="bg-scrim-espresso/75 text-white">badge</span>',
        file: 'src/Example.tsx',
      },
      {
        line: '<div className="from-scrim-espresso/70 to-transparent text-ink-primary" />',
        file: 'src/Example.tsx',
      },
      { line: '<nav className="shadow-bottom-nav" />', file: 'src/Example.tsx' },
      { line: '<div className="shadow-divider-glow" />', file: 'src/Example.tsx' },
      { line: '/* warm espresso replaces black */', file: 'src/index.css' },
      { line: 'background-color: rgba(20, 18, 16, 0.85);', file: 'src/index.css' },
    ];

    for (const { line, file } of validCases) {
      const violations = findPureBlackAndArbitraryShadowViolations(line, file, 1);
      expect(violations, `expected zero violations for: ${line}`).toEqual([]);
    }
  });
});

describe('check-tokens CSS literal hex guard outside @theme', () => {
  it('flags off-palette hex literals in .css files outside @theme while ignoring @theme blocks and comments', () => {
    const css = [
      '@theme {',
      '  --color-paper-bg: #1c1917;',
      '  --color-ink-primary: #f5f2eb;',
      '}',
      '/* comment with #f7f4ee should be ignored */',
      '.good { color: var(--color-ink-primary); background: #ffffff; }',
      '.bad-legacy { background-color: #f7f4ee; color: #1e1c1a; }',
      '.bad-pruned { border-color: #3A2B12; outline-color: #E6B8AF; }',
    ].join('\n');

    const violations = findCssLiteralHexViolations(css, 'src/index.css');
    const flagged = violations.map((v) => v.token);
    expect(flagged).toContain('#F7F4EE');
    expect(flagged).toContain('#1E1C1A');
    expect(flagged).toContain('#3A2B12');
    expect(flagged).toContain('#E6B8AF');
    expect(flagged).not.toContain('#1C1917');
    expect(flagged).not.toContain('#FFFFFF');
  });
});

describe('check-tokens dark-theme WCAG AA contrast guard', () => {
  it('computes WCAG 2.1 contrast ratios accurately and rejects dark-on-dark text-[#...] and pale alert banners', () => {
    expect(contrastRatio('#FFFFFF', '#171614')).toBeGreaterThan(15);
    expect(contrastRatio('#1F4E5F', '#22201D')).toBeLessThan(2.5);

    const badDarkText = findDarkThemeContrastViolations(
      '<span className="text-[#1F4E5F]">Map link</span>',
      'src/components/GalleryView.tsx',
      451
    );
    expect(badDarkText.some((v) => v.kind === 'dark-theme-text-contrast')).toBe(true);

    const badPaleAlert = findDarkThemeContrastViolations(
      '<div role="alert" className="bg-[#FDF3E7] text-ink-primary">Alert</div>',
      'src/components/OverviewTab.tsx',
      216
    );
    expect(badPaleAlert.some((v) => v.kind === 'dark-theme-surface-contrast')).toBe(true);

    const badPaleGreen = findDarkThemeContrastViolations(
      '<div className="bg-[#EEF4F0] text-potteries-brick">Notice</div>',
      'src/components/ExportMenu.tsx',
      206
    );
    expect(badPaleGreen.some((v) => v.kind === 'dark-theme-surface-contrast')).toBe(true);
  });

  it('allows intentional light-on-dark filled badges, dark-safe light accents, print sheets, and explicit light banners', () => {
    const validCases = [
      {
        line: '<span className="bg-[#1F4E5F] text-white">Filled teal badge</span>',
        file: 'src/components/TimelineTab.tsx',
      },
      {
        line: '<span className="bg-[#2B593F] text-white">Filled green badge</span>',
        file: 'src/components/ChecklistTab.tsx',
      },
      {
        line: '<Check className="w-4 h-4 text-[#C8E6C9]" />',
        file: 'src/components/StoryReaderModal.tsx',
      },
      {
        line: '<span className="text-[#F4D39E]">Warm amber accent</span>',
        file: 'src/components/ExploreBelowFold.tsx',
      },
      {
        line: '<div className="bg-[#EEF4F0] text-[#1F3A26]">Print sheet</div>',
        file: 'src/components/TrailPrintSheet.tsx',
      },
      {
        line: '<div className="bg-[#FDF3E7] text-[#5C3A14]">Offline banner</div>',
        file: 'src/components/OfflineStatusBanner.tsx',
      },
      {
        line: '<div className="bg-[#EEF4F0] text-[#1F3A26]">Map status banner</div>',
        file: 'src/components/MapStatusBanner.tsx',
      },
    ];

    for (const { line, file } of validCases) {
      expect(
        findDarkThemeContrastViolations(line, file, 1),
        `expected zero contrast violations for: ${line}`
      ).toEqual([]);
    }
  });
});
