/**
 * Canonical archival colour palette constants synced 1:1 with `@theme` in `src/index.css`.
 * Verified automatically by `scripts/check-tokens.mjs`.
 */
export const ARCHIVAL_PALETTE = {
  paperBg: '#171614',
  cardSurface: '#22201D',
  surfaceMuted: '#262420',
  inkPrimary: '#F5F0E6',
  inkSecondary: '#B8B0A2',
  potteriesBrick: '#E09F3E',
  potteriesBrickHover: '#D9932E',
  blueBrick: '#8BA4B8',
  blueBrickHover: '#A5BCD0',
  brassGold: '#E09F3E',
  borderHairline: '#35312B',
  controlBorder: '#7A7266',
  scrimEspresso: '#141311',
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
