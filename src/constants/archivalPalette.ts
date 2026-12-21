/**
 * Canonical archival colour palette constants synced 1:1 with `@theme` in `src/index.css`.
 * Verified automatically by `scripts/check-tokens.mjs`.
 */
export const ARCHIVAL_PALETTE = {
  paperBg: '#F8F5EE',
  cardSurface: '#FFFDF9',
  surfaceMuted: '#F0EBE1',
  inkPrimary: '#221D18',
  inkSecondary: '#595149',
  potteriesBrick: '#9E3B24',
  potteriesBrickHover: '#7E240F',
  blueBrick: '#2B3A4A',
  blueBrickHover: '#1E2A36',
  brassGold: '#B08434',
  borderHairline: '#E2DAD0',
  controlBorder: '#8B8175',
  scrimEspresso: '#181411',
} as const;

/**
 * Documented map and wayfinding domain accents permitted outside the 10-token UI palette.
 */
export const MAP_DOMAIN_ACCENTS = {
  canalTeal: '#1F4E5F',
  canalTealDark: '#163B49',
  forestGreen: '#3E5C45',
  miningEarth: '#6F4E37',
  heritagePurple: '#6D28D9',
} as const;
