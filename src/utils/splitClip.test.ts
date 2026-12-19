import type L from 'leaflet';
import { describe, expect, it, vi } from 'vitest';
import {
  applySplitClipToLayer,
  clearHistoricLayerClip,
  type HistoricOverlayInstance,
  setHistoricLayerOpacity,
} from './splitClip';

function createMockMap(opts: {
  width: number;
  height: number;
  panOffsetX: number;
  panOffsetY: number;
  nwLayerPoints?: Map<string, { x: number; y: number }>;
}) {
  return {
    getSize: vi.fn(() => ({ x: opts.width, y: opts.height })),
    containerPointToLayerPoint: vi.fn((pt: [number, number] | { x: number; y: number }) => {
      const x = Array.isArray(pt) ? pt[0] : pt.x;
      const y = Array.isArray(pt) ? pt[1] : pt.y;
      return { x: x - opts.panOffsetX, y: y - opts.panOffsetY };
    }),
    latLngToLayerPoint: vi.fn((latlng: { lat: number; lng: number }) => {
      const key = `${latlng.lat},${latlng.lng}`;
      return opts.nwLayerPoints?.get(key) ?? { x: 0, y: 0 };
    }),
  } as unknown as L.Map;
}

function createMockImageOverlay(nw: { lat: number; lng: number }) {
  const el = document.createElement('img');
  const setOpacity = vi.fn();
  const layer = {
    getElement: vi.fn(() => el),
    getBounds: vi.fn(() => ({
      getNorthWest: () => nw,
    })),
    setOpacity,
  } as unknown as L.ImageOverlay;
  return { layer, el, setOpacity };
}

function createMockTileLayer() {
  const container = document.createElement('div');
  const setOpacity = vi.fn();
  const layer = {
    getContainer: vi.fn(() => container),
    setOpacity,
  } as unknown as L.TileLayer;
  return { layer, container, setOpacity };
}

function createMockLayerGroup(children: HistoricOverlayInstance[]) {
  return {
    eachLayer: vi.fn((cb: (child: HistoricOverlayInstance) => void) => {
      for (const child of children) {
        cb(child);
      }
    }),
  } as unknown as L.LayerGroup;
}

describe('splitClip utilities', () => {
  it('clips an L.TileLayer in map-pane coordinates and clears clip-path in fade mode', () => {
    const { layer, container, setOpacity } = createMockTileLayer();
    const map = createMockMap({ width: 800, height: 600, panOffsetX: 100, panOffsetY: 50 });

    applySplitClipToLayer(layer, map, 'split', 50);
    // viewNW = (-100, -50), viewSE = (700, 550), curtainX = -100 + 800 * 0.5 = 300
    expect(container.style.clipPath).toBe(
      'polygon(-100px -50px, 300px -50px, 300px 550px, -100px 550px)'
    );

    setHistoricLayerOpacity(layer, 0.75);
    expect(setOpacity).toHaveBeenCalledWith(0.75);

    applySplitClipToLayer(layer, map, 'fade', 50);
    expect(container.style.clipPath).toBe('');
  });

  it('clips a single L.ImageOverlay in element-local coordinates by subtracting NW overlay origin across pan/zoom', () => {
    const nw = { lat: 53.035, lng: -2.165 };
    const { layer, el } = createMockImageOverlay(nw);

    // Suppose the image overlay's NW corner sits at layerPoint (-240, -180)
    // and the viewport is 1000x600 panned by (+120, +60):
    // viewNW = (-120, -60), viewSE = (880, 540), curtainLayerX at 50% = 380
    // local coords relative to overlayOrigin (-240, -180):
    // localLeft = -120 - (-240) = 120
    // localTop = -60 - (-180) = 120
    // localRight = 380 - (-240) = 620
    // localBottom = 540 - (-180) = 720
    const map = createMockMap({
      width: 1000,
      height: 600,
      panOffsetX: 120,
      panOffsetY: 60,
      nwLayerPoints: new Map([['53.035,-2.165', { x: -240, y: -180 }]]),
    });

    applySplitClipToLayer(layer, map, 'split', 50);
    expect(el.style.clipPath).toBe('polygon(120px 120px, 620px 120px, 620px 720px, 120px 720px)');

    // After dragging the curtain to 25%: curtainLayerX = -120 + 250 = 130 -> localRight = 370
    applySplitClipToLayer(layer, map, 'split', 25);
    expect(el.style.clipPath).toBe('polygon(120px 120px, 370px 120px, 370px 720px, 120px 720px)');

    clearHistoricLayerClip(layer);
    expect(el.style.clipPath).toBe('');
  });

  it('recursively clips, updates opacity, and clears clip-path for every sheet in a multi-sheet L.LayerGroup', () => {
    const sheetA = createMockImageOverlay({ lat: 53.04, lng: -2.18 });
    const sheetB = createMockImageOverlay({ lat: 53.04, lng: -2.14 });
    const sheetC = createMockImageOverlay({ lat: 53.02, lng: -2.18 });
    const sheetD = createMockImageOverlay({ lat: 53.02, lng: -2.14 });
    const group = createMockLayerGroup([sheetA.layer, sheetB.layer, sheetC.layer, sheetD.layer]);

    const map = createMockMap({
      width: 800,
      height: 600,
      panOffsetX: 0,
      panOffsetY: 0,
      nwLayerPoints: new Map([
        ['53.04,-2.18', { x: -100, y: -100 }],
        ['53.04,-2.14', { x: 400, y: -100 }],
        ['53.02,-2.18', { x: -100, y: 300 }],
        ['53.02,-2.14', { x: 400, y: 300 }],
      ]),
    });

    // At 50% split: viewNW = (0,0), viewSE = (800,600), curtainLayerX = 400
    applySplitClipToLayer(group, map, 'split', 50);

    // Sheet A (origin -100,-100): localLeft = 100, localRight = 500
    expect(sheetA.el.style.clipPath).toBe(
      'polygon(100px 100px, 500px 100px, 500px 700px, 100px 700px)'
    );
    // Sheet B (origin 400,-100): starts exactly at curtain -> localLeft = -400, localRight = 0
    expect(sheetB.el.style.clipPath).toBe(
      'polygon(-400px 100px, 0px 100px, 0px 700px, -400px 700px)'
    );
    // Sheet C (origin -100,300): localTop = -300, localBottom = 300
    expect(sheetC.el.style.clipPath).toBe(
      'polygon(100px -300px, 500px -300px, 500px 300px, 100px 300px)'
    );
    // Sheet D (origin 400,300)
    expect(sheetD.el.style.clipPath).toBe(
      'polygon(-400px -300px, 0px -300px, 0px 300px, -400px 300px)'
    );

    setHistoricLayerOpacity(group, 0.65);
    expect(sheetA.setOpacity).toHaveBeenCalledWith(0.65);
    expect(sheetB.setOpacity).toHaveBeenCalledWith(0.65);
    expect(sheetC.setOpacity).toHaveBeenCalledWith(0.65);
    expect(sheetD.setOpacity).toHaveBeenCalledWith(0.65);

    applySplitClipToLayer(group, map, 'fade', 50);
    expect(sheetA.el.style.clipPath).toBe('');
    expect(sheetB.el.style.clipPath).toBe('');
    expect(sheetC.el.style.clipPath).toBe('');
    expect(sheetD.el.style.clipPath).toBe('');
  });

  it('falls back to percentage inset when map geometry helpers are unavailable', () => {
    const { layer, el } = createMockImageOverlay({ lat: 53.03, lng: -2.15 });
    applySplitClipToLayer(layer, null, 'split', 65);
    expect(el.style.clipPath).toBe('inset(0 35% 0 0)');
  });

  it('applies circular spyglass clip-path across TileLayer, ImageOverlay, and multi-sheet LayerGroup and clears in fade mode', () => {
    const { layer: tileLayer, container } = createMockTileLayer();
    const sheetA = createMockImageOverlay({ lat: 53.04, lng: -2.18 });
    const sheetB = createMockImageOverlay({ lat: 53.04, lng: -2.14 });
    const group = createMockLayerGroup([sheetA.layer, sheetB.layer]);

    const map = createMockMap({
      width: 800,
      height: 600,
      panOffsetX: 100,
      panOffsetY: 50,
      nwLayerPoints: new Map([
        ['53.04,-2.18', { x: -100, y: -100 }],
        ['53.04,-2.14', { x: 400, y: -100 }],
      ]),
    });

    // Lens at container (400, 300), radius 120:
    // layerPoint = (400 - 100, 300 - 50) = (300, 250)
    const lens = { x: 400, y: 300, radius: 120 };

    applySplitClipToLayer(tileLayer, map, 'spyglass', 50, lens);
    expect(container.style.clipPath).toBe('circle(120px at 300px 250px)');

    // Sheet A (origin -100, -100): local center = (400, 350)
    // Sheet B (origin 400, -100): local center = (-100, 350)
    applySplitClipToLayer(group, map, 'spyglass', 50, lens);
    expect(sheetA.el.style.clipPath).toBe('circle(120px at 400px 350px)');
    expect(sheetB.el.style.clipPath).toBe('circle(120px at -100px 350px)');

    // Returning to fade clears circular clip-path cleanly
    applySplitClipToLayer(tileLayer, map, 'fade', 50, lens);
    applySplitClipToLayer(group, map, 'fade', 50, lens);
    expect(container.style.clipPath).toBe('');
    expect(sheetA.el.style.clipPath).toBe('');
    expect(sheetB.el.style.clipPath).toBe('');
  });

  it('preserves split-mode rounding differences for fractional coordinates on image overlays vs tile layers', () => {
    const { layer: tileLayer, container } = createMockTileLayer();
    const { layer: imageLayer, el } = createMockImageOverlay({ lat: 53.035, lng: -2.165 });
    const map = createMockMap({
      width: 801,
      height: 601,
      panOffsetX: 10.4,
      panOffsetY: 20.6,
      nwLayerPoints: new Map([['53.035,-2.165', { x: -100.3, y: -50.2 }]]),
    });

    // Tile layer: viewNW = (-10.4, -20.6), viewSE = (790.6, 580.4)
    // curtainLayerX at 33% = -10.4 + 801 * 0.33 = 253.93 -> clipX = Math.round(253.93) = 254
    // nw.x, nw.y, and se.y remain unrounded for tile layers
    applySplitClipToLayer(tileLayer, map, 'split', 33);
    expect(container.style.clipPath).toBe(
      'polygon(-10.4px -20.6px, 254px -20.6px, 254px 580.4px, -10.4px 580.4px)'
    );

    // Image overlay: all four local coordinates are rounded
    // localLeft = round(-10.4 - -100.3) = 90
    // localTop = round(-20.6 - -50.2) = 30
    // localRight = round(253.93 - -100.3) = 354
    // localBottom = round(580.4 - -50.2) = 631
    applySplitClipToLayer(imageLayer, map, 'split', 33);
    expect(el.style.clipPath).toBe('polygon(90px 30px, 354px 30px, 354px 631px, 90px 631px)');
  });

  it('falls back cleanly when map is null for tile layers and spyglass mode', () => {
    const { layer: tileLayer, container } = createMockTileLayer();
    const { layer: imageLayer, el } = createMockImageOverlay({ lat: 53.03, lng: -2.15 });

    applySplitClipToLayer(tileLayer, null, 'split', 40);
    expect(container.style.clipPath).toBe('inset(0 60% 0 0)');

    applySplitClipToLayer(tileLayer, null, 'spyglass', 50, null);
    expect(container.style.clipPath).toBe('circle(120px at 160px 160px)');

    applySplitClipToLayer(imageLayer, null, 'spyglass', 50, { x: 222.6, y: 144.2, radius: 16 });
    expect(el.style.clipPath).toBe('circle(24px at 223px 144px)');
  });

  it('clears clip-path in side-by-side mode directly and when switching from split or spyglass across all layer types', () => {
    const { layer: tileLayer, container } = createMockTileLayer();
    const { layer: imageLayer, el } = createMockImageOverlay({ lat: 53.035, lng: -2.165 });
    const sheetA = createMockImageOverlay({ lat: 53.04, lng: -2.18 });
    const sheetB = createMockImageOverlay({ lat: 53.04, lng: -2.14 });
    const group = createMockLayerGroup([sheetA.layer, sheetB.layer]);
    const map = createMockMap({
      width: 800,
      height: 600,
      panOffsetX: 40,
      panOffsetY: 20,
      nwLayerPoints: new Map([
        ['53.035,-2.165', { x: -100, y: -100 }],
        ['53.04,-2.18', { x: -100, y: -100 }],
        ['53.04,-2.14', { x: 400, y: -100 }],
      ]),
    });

    // Direct side-by-side call keeps clip-path empty
    applySplitClipToLayer(tileLayer, map, 'side-by-side', 50);
    applySplitClipToLayer(imageLayer, map, 'side-by-side', 50);
    applySplitClipToLayer(group, map, 'side-by-side', 50);
    expect(container.style.clipPath).toBe('');
    expect(el.style.clipPath).toBe('');
    expect(sheetA.el.style.clipPath).toBe('');
    expect(sheetB.el.style.clipPath).toBe('');

    // Transition from split -> side-by-side clears polygon clips
    applySplitClipToLayer(tileLayer, map, 'split', 50);
    applySplitClipToLayer(imageLayer, map, 'split', 50);
    applySplitClipToLayer(group, map, 'split', 50);
    expect(container.style.clipPath).toContain('polygon(');
    expect(el.style.clipPath).toContain('polygon(');
    expect(sheetA.el.style.clipPath).toContain('polygon(');
    expect(sheetB.el.style.clipPath).toContain('polygon(');

    applySplitClipToLayer(tileLayer, map, 'side-by-side', 50);
    applySplitClipToLayer(imageLayer, map, 'side-by-side', 50);
    applySplitClipToLayer(group, map, 'side-by-side', 50);
    expect(container.style.clipPath).toBe('');
    expect(el.style.clipPath).toBe('');
    expect(sheetA.el.style.clipPath).toBe('');
    expect(sheetB.el.style.clipPath).toBe('');

    // Transition from spyglass -> side-by-side clears circular clips
    const lens = { x: 300, y: 240, radius: 110 };
    applySplitClipToLayer(tileLayer, map, 'spyglass', 50, lens);
    applySplitClipToLayer(imageLayer, map, 'spyglass', 50, lens);
    applySplitClipToLayer(group, map, 'spyglass', 50, lens);
    expect(container.style.clipPath).toContain('circle(');
    expect(el.style.clipPath).toContain('circle(');
    expect(sheetA.el.style.clipPath).toContain('circle(');
    expect(sheetB.el.style.clipPath).toContain('circle(');

    applySplitClipToLayer(tileLayer, map, 'side-by-side', 50, lens);
    applySplitClipToLayer(imageLayer, map, 'side-by-side', 50, lens);
    applySplitClipToLayer(group, map, 'side-by-side', 50, lens);
    expect(container.style.clipPath).toBe('');
    expect(el.style.clipPath).toBe('');
    expect(sheetA.el.style.clipPath).toBe('');
    expect(sheetB.el.style.clipPath).toBe('');
  });
});
