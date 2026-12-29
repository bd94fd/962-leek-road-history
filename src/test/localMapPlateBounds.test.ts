// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { LOCAL_MAP_PLATES } from '../data/mapData';

function tile2lon(x: number, z: number): number {
  return (x / 2 ** z) * 360 - 180;
}

function tile2lat(y: number, z: number): number {
  const n = Math.PI - (2 * Math.PI * y) / 2 ** z;
  return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

function expectedGridBounds(
  z: number,
  xStart: number,
  xCount: number,
  yStart: number,
  yCount: number
): [[number, number], [number, number]] {
  const south = tile2lat(yStart + yCount, z);
  const north = tile2lat(yStart, z);
  const west = tile2lon(xStart, z);
  const east = tile2lon(xStart + xCount, z);
  return [
    [south, west],
    [north, east],
  ];
}

describe('LOCAL_MAP_PLATES Web Mercator bounds regression', () => {
  const stitchedNlsGrids: ReadonlyArray<{
    layerId: keyof typeof LOCAL_MAP_PLATES;
    z: number;
    xStart: number;
    yStart: number;
  }> = [
    { layerId: 'nls-6inch', z: 16, xStart: 32374, yStart: 21338 },
    { layerId: 'nls-6inch-1st', z: 16, xStart: 32374, yStart: 21338 },
    { layerId: 'nls-25inch', z: 17, xStart: 64750, yStart: 42678 },
    { layerId: 'nls-1inch', z: 16, xStart: 32374, yStart: 21338 },
    { layerId: 'nls-popular-1919', z: 15, xStart: 16186, yStart: 10668 },
    { layerId: 'nls-land-use-1930s', z: 16, xStart: 32374, yStart: 21338 },
    { layerId: 'nls-25k', z: 16, xStart: 32374, yStart: 21338 },
    { layerId: 'nls-newpopular-1945', z: 16, xStart: 32374, yStart: 21338 },
    { layerId: 'nls-natgrid-10k', z: 16, xStart: 32374, yStart: 21338 },
    { layerId: 'nls-natgrid-1250', z: 17, xStart: 64750, yStart: 42678 },
    { layerId: 'nls-bartholomew-halfinch', z: 15, xStart: 16186, yStart: 10668 },
    { layerId: 'nls-1inch-revised-colour', z: 16, xStart: 32374, yStart: 21338 },
    { layerId: 'nls-bgs-sheet123', z: 16, xStart: 32374, yStart: 21338 },
  ];

  const wideMosaicLayerIds = new Set<keyof typeof LOCAL_MAP_PLATES>([
    'nls-6inch',
    'nls-6inch-1st',
    'nls-popular-1919',
    'nls-land-use-1930s',
    'nls-newpopular-1945',
    'nls-natgrid-10k',
  ]);

  it.each(stitchedNlsGrids)(
    '$layerId matches exact EPSG:3857 5x4 tile-edge bounds within 1e-5 degrees',
    ({ layerId, z, xStart, yStart }) => {
      const plate = LOCAL_MAP_PLATES[layerId];
      expect(plate.imageFile).toMatch(/^nls_.*\.png$/);

      const [[expS, expW], [expN, expE]] = expectedGridBounds(z, xStart, 5, yStart, 4);

      if (wideMosaicLayerIds.has(layerId)) {
        expect(plate.sheetMode).toBe('mosaic');
        expect(plate.sheets && plate.sheets.length >= 2).toBe(true);
        const detailSheet = plate.sheets?.find((s) => s.imageFile === plate.imageFile);
        expect(detailSheet).toBeDefined();
        if (!detailSheet) return;
        const [[actS, actW], [actN, actE]] = detailSheet.bounds;
        expect(Math.abs(actS - expS)).toBeLessThan(1e-5);
        expect(Math.abs(actW - expW)).toBeLessThan(1e-5);
        expect(Math.abs(actN - expN)).toBeLessThan(1e-5);
        expect(Math.abs(actE - expE)).toBeLessThan(1e-5);
        const [[outerS, outerW], [outerN, outerE]] = plate.bounds;
        expect(outerS).toBeLessThanOrEqual(actS);
        expect(outerW).toBeLessThanOrEqual(actW);
        expect(outerN).toBeGreaterThanOrEqual(actN);
        expect(outerE).toBeGreaterThanOrEqual(actE);
      } else {
        expect(plate.sheets).toBeUndefined();
        const [[actS, actW], [actN, actE]] = plate.bounds;
        expect(Math.abs(actS - expS)).toBeLessThan(1e-5);
        expect(Math.abs(actW - expW)).toBeLessThan(1e-5);
        expect(Math.abs(actN - expN)).toBeLessThan(1e-5);
        expect(Math.abs(actE - expE)).toBeLessThan(1e-5);
      }
    }
  );

  it('esri-aerial uses orthographic stitched corridor plate matching exact EPSG:3857 z16 5x4 bounds', () => {
    const plate = LOCAL_MAP_PLATES['esri-aerial'];
    expect(plate.imageFile).toBe('esri_2026_world_imagery_corridor.png');
    expect(plate.sheets).toBeUndefined();

    const [[expS, expW], [expN, expE]] = expectedGridBounds(16, 32374, 5, 21338, 4);
    const [[actS, actW], [actN, actE]] = plate.bounds;

    expect(Math.abs(actS - expS)).toBeLessThan(1e-5);
    expect(Math.abs(actW - expW)).toBeLessThan(1e-5);
    expect(Math.abs(actN - expN)).toBeLessThan(1e-5);
    expect(Math.abs(actE - expE)).toBeLessThan(1e-5);
  });

  it('multi-sheet archival canal and park plan groups define valid sheet bounds inside the Staffordshire corridor', () => {
    const multiSheetKeys: ReadonlyArray<keyof typeof LOCAL_MAP_PLATES> = [
      'crt-caldon-strip-1890',
      'crt-fowler-caldon-1932',
      'hanley-park-plans-1897',
    ];
    for (const key of multiSheetKeys) {
      const plate = LOCAL_MAP_PLATES[key];
      expect(plate.sheets && plate.sheets.length >= 2).toBe(true);
      for (const sheet of plate.sheets ?? []) {
        const [[s, w], [n, e]] = sheet.bounds;
        expect(n).toBeGreaterThan(s);
        expect(e).toBeGreaterThan(w);
        expect(s).toBeGreaterThan(52.95);
        expect(n).toBeLessThan(53.15);
        expect(w).toBeGreaterThan(-2.3);
        expect(e).toBeLessThan(-2.0);
      }
    }
  });

  it('bucknall-hospital-1902 spans the Eaves Lane hospital campus footprint centered near (53.0284, -2.1344)', () => {
    const [[south, west], [north, east]] = LOCAL_MAP_PLATES['bucknall-hospital-1902'].bounds;
    const midLat = (south + north) / 2;
    const midLon = (west + east) / 2;

    // Centered on the Eaves Lane hospital site (53.0284, -2.1344)
    expect(Math.abs(midLat - 53.0284)).toBeLessThan(0.0005);
    expect(Math.abs(midLon - -2.1344)).toBeLessThan(0.0005);

    const heightMetres = (north - south) * 111_320;
    const widthMetres = (east - west) * 111_320 * Math.cos((midLat * Math.PI) / 180);

    expect(widthMetres).toBeGreaterThan(280);
    expect(widthMetres).toBeLessThan(420);
    expect(heightMetres).toBeGreaterThan(280);
    expect(heightMetres).toBeLessThan(350);
  });
});
