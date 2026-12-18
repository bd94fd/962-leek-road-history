/**
 * Canonical archival colour palette constants synced 1:1 with `@theme` in `src/index.css`.
 * Verified automatically by `scripts/check-tokens.mjs`.
 */
export const ARCHIVAL_PALETTE = {
  paperBg: '#F7F4EE',
  cardSurface: '#FFFFFF',
  surfaceMuted: '#EFEAE0',
  inkPrimary: '#1E1C1A',
  inkSecondary: '#57524C',
  potteriesBrick: '#9B3D26',
  potteriesBrickHover: '#7F301D',
  blueBrick: '#2B3A4A',
  blueBrickHover: '#1E2A36',
  brassGold: '#B08434',
  borderHairline: '#DFD8CC',
  borderInteractive: '#8C8377',
  controlBorder: '#8C8377',
  surfaceDivider: '#DFD8CC',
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
