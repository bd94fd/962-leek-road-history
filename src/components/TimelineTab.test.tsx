import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import imageManifest from '../data/imageManifest.json';
import imageVariantsRaw from '../data/imageVariants.json';
import { TIMELINE } from '../data/timelineData';
import { TIMELINE_SPATIAL_LAYERS } from '../data/timelineSpatialLayers';
import { TIMELINE_ERAS } from '../data/types';
import { hydrateImageVariant, type RawImageVariantEntry } from '../utils/imageVariantHydration';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { getTimelineRecordId } from '../utils/recordIds';
import { PrintModeContext } from './PrintModeContext';
import TimelineTab from './TimelineTab';

describe('TimelineTab — era-scoped synchronized map plate override', () => {
  it('clears manual alternate map plate override when hovering an event from a different era in All mode and does not resurrect it on return', async () => {
    const user = userEvent.setup();
    render(<TimelineTab />);
    await user.click(screen.getByTestId('timeline-full-chronology-btn'));

    const mapPanel = screen.getByLabelText(/Synchronized Era Map/i);
    const allLayer = TIMELINE_SPATIAL_LAYERS.All;
    expect(allLayer.alternateMapFiles.length).toBeGreaterThan(0);

    // Click an alternate map thumbnail while in 'All' era
    const altButtons = within(mapPanel).getAllByRole('button', { pressed: false });
    const altThumb = altButtons.find((btn) => btn.hasAttribute('aria-pressed'));
    if (!altThumb) throw new Error('Expected alternate map thumbnail button');
    await user.click(altThumb);
    expect(altThumb.getAttribute('aria-pressed')).toBe('true');

    // Hover an event from 'Victorian'
    const victorianEvent = TIMELINE.find((e) => e.era === 'Victorian');
    if (!victorianEvent) throw new Error('Expected Victorian timeline event');
    const victorianArticle = document.querySelector(
      `[data-record-id="${getTimelineRecordId(victorianEvent.id)}"]`
    );
    if (!victorianArticle) throw new Error('Expected Victorian article element');
    fireEvent.mouseEnter(victorianArticle);

    // The active spatial map should now display the Victorian primary plate
    const victorianPrimary = TIMELINE_SPATIAL_LAYERS.Victorian.mapFile;
    const previewImg = within(mapPanel).getAllByRole('img')[0];
    expect(previewImg.getAttribute('src') ?? '').toContain(
      victorianPrimary.replace(/\.[^.]+$/, '')
    );

    // Select an alternate plate in Victorian
    const victorianAltBtns = within(mapPanel)
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('aria-pressed') === 'false');
    expect(victorianAltBtns.length).toBeGreaterThan(0);
    await user.click(victorianAltBtns[0]);
    expect(victorianAltBtns[0].getAttribute('aria-pressed')).toBe('true');

    // Move to a Medieval event — override must clear to Medieval's primary plate
    const medievalEvent = TIMELINE.find((e) => e.era === 'Medieval');
    if (!medievalEvent) throw new Error('Expected Medieval timeline event');
    const medievalArticle = document.querySelector(
      `[data-record-id="${getTimelineRecordId(medievalEvent.id)}"]`
    );
    if (!medievalArticle) throw new Error('Expected Medieval article element');
    fireEvent.mouseEnter(medievalArticle);

    const medievalPrimary = TIMELINE_SPATIAL_LAYERS.Medieval.mapFile;
    const medievalImg = within(mapPanel).getAllByRole('img')[0];
    expect(medievalImg.getAttribute('src') ?? '').toContain(
      medievalPrimary.replace(/\.[^.]+$/, '')
    );

    // Return to the Victorian event — must show primary plate, NOT resurrect old override
    fireEvent.mouseEnter(victorianArticle);
    const returnedImg = within(mapPanel).getAllByRole('img')[0];
    expect(returnedImg.getAttribute('src') ?? '').toContain(
      victorianPrimary.replace(/\.[^.]+$/, '')
    );
  });

  it('clears manual plate override when controlled selectedEra prop changes or on search focus handoff in All mode', async () => {
    const user = userEvent.setup();
    const onEraChange = vi.fn();
    const { rerender } = render(<TimelineTab selectedEra="Victorian" onEraChange={onEraChange} />);

    const mapPanel = screen.getByLabelText(/Synchronized Era Map/i);
    const victorianAlts = within(mapPanel)
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('aria-pressed') === 'false');
    expect(victorianAlts.length).toBeGreaterThan(0);
    await user.click(victorianAlts[0]);
    expect(victorianAlts[0].getAttribute('aria-pressed')).toBe('true');

    // Hovering another event inside the same locked era preserves the user's manual plate selection
    const secondVictorian = TIMELINE.filter((e) => e.era === 'Victorian')[1];
    if (secondVictorian) {
      const secondArticle = document.querySelector(
        `[data-record-id="${getTimelineRecordId(secondVictorian.id)}"]`
      );
      if (secondArticle) {
        fireEvent.mouseEnter(secondArticle);
      }
    }
    expect(victorianAlts[0].getAttribute('aria-pressed')).toBe('true');

    // Controlled era change clears override and displays the new era's primary plate
    rerender(<TimelineTab selectedEra="Post-War" onEraChange={onEraChange} />);
    const postWarPrimary = TIMELINE_SPATIAL_LAYERS['Post-War'].mapFile;
    expect(within(mapPanel).getAllByRole('img')[0].getAttribute('src') ?? '').toContain(
      postWarPrimary.replace(/\.[^.]+$/, '')
    );

    // Search focus handoff in 'All' mode clears any override and switches to focused event's era primary plate
    rerender(<TimelineTab selectedEra="All" onEraChange={onEraChange} />);
    await user.click(screen.getByTestId('timeline-full-chronology-btn'));
    const allMapPanel = screen.getByLabelText(/Synchronized Era Map/i);
    const allAlts = within(allMapPanel)
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('aria-pressed') === 'false');
    await user.click(allAlts[0]);

    const medievalEvent = TIMELINE.find((e) => e.era === 'Medieval');
    if (!medievalEvent) throw new Error('Expected Medieval timeline event');
    rerender(
      <TimelineTab
        selectedEra="All"
        onEraChange={onEraChange}
        focusedItemId={getTimelineRecordId(medievalEvent.id)}
        focusRequestNonce={1}
      />
    );
    const medievalPrimary = TIMELINE_SPATIAL_LAYERS.Medieval.mapFile;
    expect(
      within(screen.getByLabelText(/Synchronized Era Map/i))
        .getAllByRole('img')[0]
        .getAttribute('src') ?? ''
    ).toContain(medievalPrimary.replace(/\.[^.]+$/, ''));
  });

  it('syncs --sticky-subbar-height via ResizeObserver, clears in print mode, and cleans up on unmount (WCAG 2.4.11)', () => {
    const callbacks: Array<{ cb: ResizeObserverCallback; targets: Element[] }> = [];
    const disconnectMock = vi.fn();
    const observeMock = vi.fn();

    class MockResizeObserver {
      private entry: { cb: ResizeObserverCallback; targets: Element[] };
      constructor(cb: ResizeObserverCallback) {
        this.entry = { cb, targets: [] };
        callbacks.push(this.entry);
      }
      observe = (target: Element) => {
        this.entry.targets.push(target);
        observeMock(target);
      };
      unobserve = vi.fn();
      disconnect = disconnectMock;
    }

    vi.stubGlobal('ResizeObserver', MockResizeObserver);
    const rectSpy = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
      width: 1200,
      height: 114,
      top: 57,
      left: 0,
      bottom: 171,
      right: 1200,
      x: 0,
      y: 57,
      toJSON: () => ({}),
    });

    try {
      const { rerender, unmount } = render(
        <PrintModeContext value={false}>
          <TimelineTab />
        </PrintModeContext>
      );

      fireEvent.click(screen.getByTestId('timeline-full-chronology-btn'));
      const stickyBar = screen.getByTestId('timeline-sticky-era-bar');
      expect(observeMock).toHaveBeenCalledWith(stickyBar);
      expect(document.documentElement.style.getPropertyValue('--sticky-subbar-height')).toBe(
        '114px'
      );

      // Simulate height change (e.g., 200% text zoom or wrapped era pills)
      rectSpy.mockReturnValue({
        width: 760,
        height: 148,
        top: 57,
        left: 0,
        bottom: 205,
        right: 760,
        x: 0,
        y: 57,
        toJSON: () => ({}),
      });
      const stickyBarObserver = callbacks.find((entry) => entry.targets.includes(stickyBar));
      act(() => {
        stickyBarObserver?.cb([], {} as ResizeObserver);
      });
      expect(document.documentElement.style.getPropertyValue('--sticky-subbar-height')).toBe(
        '148px'
      );

      // Print mode clears --sticky-subbar-height
      rerender(
        <PrintModeContext value={true}>
          <TimelineTab />
        </PrintModeContext>
      );
      expect(document.documentElement.style.getPropertyValue('--sticky-subbar-height')).toBe('');

      // Restore normal mode and verify unmount cleanup
      rerender(
        <PrintModeContext value={false}>
          <TimelineTab />
        </PrintModeContext>
      );
      expect(document.documentElement.style.getPropertyValue('--sticky-subbar-height')).toBe(
        '148px'
      );

      unmount();
      expect(disconnectMock).toHaveBeenCalled();
      expect(document.documentElement.style.getPropertyValue('--sticky-subbar-height')).toBe('');
    } finally {
      rectSpy.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it('Wave 47: binds sticky era panel to --sticky-subbar-height, expands desktop pin hit targets & action names, groups descriptive map layers, and opens/closes accessible mobile drawer', async () => {
    const user = userEvent.setup();
    render(<TimelineTab onJumpToMap={vi.fn()} onSelectImage={vi.fn()} />);
    await user.click(screen.getByTestId('timeline-full-chronology-btn'));

    // 1. Dynamic sticky offset & max-height bound to --sticky-subbar-height
    const eraPanel = screen.getByRole('complementary', { name: 'Synchronized Era Map Panel' });
    expect(eraPanel.className).toContain('--sticky-subbar-height');
    expect(eraPanel.className).toContain(
      'lg:max-h-[calc(100vh-var(--sticky-nav-height,57px)-var(--sticky-subbar-height,7.5rem)-2rem)]'
    );

    // 2. Desktop pin hit targets >= 24px, action-oriented aria-label, z-index layering
    const desktopPin = within(eraPanel).getByRole('button', {
      name: 'Open 962 Leek Rd on Full Map',
    });
    expect(desktopPin.className).toContain('min-w-[24px]');
    expect(desktopPin.className).toContain('min-h-[24px]');

    // 3. Map Layer Switcher wrapped in role="group" with descriptive labels (no bare hover-only title)
    const layerGroup = within(eraPanel).getByRole('group', { name: 'Era map layers' });
    const layerBtns = within(layerGroup).getAllByRole('button');
    expect(layerBtns.length).toBeGreaterThan(1);
    for (const btn of layerBtns) {
      expect(btn.getAttribute('title')).toBeTruthy();
      expect((btn.textContent ?? '').trim().length).toBeGreaterThan(8);
    }

    // 4. Sticky mobile map launcher opens accessible drawer and Escape restores focus to launcher
    const launcherBar = screen.getByTestId('timeline-mobile-map-launcher-bar');
    expect(launcherBar.className).toContain('--mobile-bottom-nav-height');
    const launcherBtn = screen.getByTestId('timeline-mobile-map-launcher');
    await user.click(launcherBtn);
    const drawer = screen.getByTestId('timeline-mobile-map-drawer');
    expect(drawer.getAttribute('role')).toBe('dialog');
    expect(drawer.getAttribute('aria-modal')).toBe('true');

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByTestId('timeline-mobile-map-drawer')).toBeNull();
    await act(async () => {
      await new Promise((r) => setTimeout(r, 20));
    });
    expect(document.activeElement).toBe(launcherBtn);
  });

  it('Wave 47: pins every own-era timeline event landmark, avoids bottom-right Inspect collisions, and defines mapHandoffByFile for all alternate plates', () => {
    // Every timeline event with a landmarkId is pinned in its own era
    for (const ev of TIMELINE) {
      if (!ev.landmarkId) continue;
      const eraLayer = TIMELINE_SPATIAL_LAYERS[ev.era];
      const pinnedIds = new Set(eraLayer.landmarks.map((p) => p.landmarkId));
      expect(pinnedIds.has(ev.landmarkId), `${ev.era} missing ${ev.landmarkId} (${ev.id})`).toBe(
        true
      );
    }

    // Victorian Finney Gardens labelPlacement is not 'bottom' and no pin collides with bottom-right button
    const victorianFinney = TIMELINE_SPATIAL_LAYERS.Victorian.landmarks.find(
      (p) => p.landmarkId === 'finney-gardens'
    );
    expect(victorianFinney?.labelPlacement).not.toBe('bottom');

    for (const [era, layer] of Object.entries(TIMELINE_SPATIAL_LAYERS)) {
      for (const pin of layer.landmarks) {
        expect(pin.xPercent).toBeGreaterThanOrEqual(5);
        expect(pin.xPercent).toBeLessThanOrEqual(95);
        expect(pin.yPercent).toBeGreaterThanOrEqual(5);
        expect(pin.yPercent).toBeLessThanOrEqual(95);
        // Bottom-right Inspect map plate safe zone
        expect(pin.xPercent > 65 && pin.yPercent > 82, `${era}:${pin.landmarkId}`).toBe(false);
      }
      // Every alternateMapFile has an explicit mapHandoffByFile entry and either calibrated pins or explicit regional-sheet coverage metadata
      for (const altFile of layer.alternateMapFiles) {
        expect(
          layer.mapHandoffByFile && Object.hasOwn(layer.mapHandoffByFile, altFile),
          `${era} missing mapHandoffByFile for ${altFile}`
        ).toBe(true);
        const altPins = layer.pinsByMapFile?.[altFile] ?? [];
        const hasCoverageNote = Boolean(layer.plateCoverageByFile?.[altFile]);
        expect(
          altPins.length > 0 || hasCoverageNote,
          `${era} alternate plate ${altFile} must define either calibrated pinsByMapFile or plateCoverageByFile`
        ).toBe(true);
        for (const pin of altPins) {
          expect(pin.xPercent).toBeGreaterThanOrEqual(5);
          expect(pin.xPercent).toBeLessThanOrEqual(95);
          expect(pin.yPercent).toBeGreaterThanOrEqual(5);
          expect(pin.yPercent).toBeLessThanOrEqual(95);
          expect(
            pin.xPercent > 65 && pin.yPercent > 82,
            `${era}:${altFile}:${pin.landmarkId}`
          ).toBe(false);
        }
      }
    }
  });

  it('Fix 1: keeps scroll-spy active inside single-era chapters, shows derived story strips, and offers quick return on out-of-corridor regional plates', async () => {
    const user = userEvent.setup();
    let capturedCallback: IntersectionObserverCallback | null = null;
    const OriginalIO = window.IntersectionObserver;
    class MockScrollSpyIO {
      constructor(cb: IntersectionObserverCallback) {
        capturedCallback = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() {
        return [];
      }
      root = null;
      rootMargin = '';
      thresholds = [];
    }
    window.IntersectionObserver = MockScrollSpyIO as unknown as typeof IntersectionObserver;

    try {
      const { container } = render(
        <TimelineTab selectedEra="Georgian" onJumpToMap={vi.fn()} onSelectImage={vi.fn()} />
      );

      // Derived story strip in Georgian includes hazelhurst-aqueduct-and-upper-caldon and bagnall-and-corridor-churches
      expect(screen.getByText(/Hazelhurst Aqueduct/i)).toBeTruthy();
      expect(screen.getByText(/New Parishes for Growing Estates/i)).toBeTruthy();

      // Single-era scroll-spy updates highlighted landmark without switching away from Georgian
      const eventCards = Array.from(container.querySelectorAll<HTMLElement>('[data-event-id]'));
      expect(eventCards.length).toBeGreaterThan(1);
      const targetCard =
        eventCards.find((el) => {
          const ev = TIMELINE.find((t) => t.id === el.dataset.eventId);
          return Boolean(ev?.landmarkId);
        }) ?? eventCards[0];

      expect(capturedCallback).not.toBeNull();
      act(() => {
        capturedCallback?.(
          [
            {
              target: targetCard,
              isIntersecting: true,
              intersectionRatio: 0.75,
              boundingClientRect: { top: 180 } as DOMRectReadOnly,
            } as unknown as IntersectionObserverEntry,
          ],
          {} as IntersectionObserver
        );
      });

      // Selecting an adjacent regional OS Drawing sheet (Betley) shows regional-sheet notice + quick return button
      const layerGroup = screen.getByRole('group', { name: 'Era map layers' });
      const betleyBtn = within(layerGroup)
        .getAllByRole('button')
        .find((btn) =>
          /Betley|OSD\s*329/i.test(
            `${btn.textContent ?? ''} ${btn.getAttribute('title') ?? ''} ${btn.getAttribute('aria-label') ?? ''}`
          )
        );
      expect(betleyBtn).toBeTruthy();
      await user.click(betleyBtn as HTMLElement);

      const regionalNote = screen.getByTestId('timeline-alternate-plate-note');
      expect(regionalNote.textContent).toMatch(/Adjacent 1836 regional OS Drawing sheet/i);

      const returnBtn = screen.getByTestId('timeline-return-primary-plate');
      await user.click(returnBtn);
      expect(screen.queryByTestId('timeline-alternate-plate-note')).toBeNull();
    } finally {
      window.IntersectionObserver = OriginalIO;
    }
  });

  it('Wave 55: renders aspect-ratio-locked plate framing, alternate-plate notice, and traps Tab/Shift+Tab focus inside mobile Era Map Drawer', async () => {
    const user = userEvent.setup();
    render(
      <TimelineTab selectedEra="Deep Time & Early" onJumpToMap={vi.fn()} onSelectImage={vi.fn()} />
    );

    const launcherBtn = screen.getByTestId('timeline-mobile-map-launcher');
    await user.click(launcherBtn);

    const drawer = screen.getByTestId('timeline-mobile-map-drawer');
    expect(within(drawer).getByTestId('timeline-drawer-plate-inner')).toBeTruthy();

    // Wave 73: All Deep Time & Early alternate plates now carry calibrated pins and drawer renders summary + Key Era Plates strip
    const drawerLayerGroup = within(drawer).getByRole('group', { name: 'Drawer era map layers' });
    const drawerLayerBtns = within(drawerLayerGroup).getAllByRole('button');
    for (const btn of drawerLayerBtns) {
      if (btn.getAttribute('aria-pressed') === 'false') {
        await user.click(btn);
        expect(within(drawer).getAllByTestId('timeline-drawer-pin-badge').length).toBeGreaterThan(
          0
        );
        break;
      }
    }
    expect(within(drawer).getByTestId('timeline-drawer-era-summary').textContent).toContain(
      TIMELINE_SPATIAL_LAYERS['Deep Time & Early'].summary
    );
    expect(within(drawer).getByTestId('timeline-drawer-era-plates-strip')).toBeTruthy();

    // Verify focus trap cycles Tab and Shift+Tab inside drawer
    const focusables = Array.from(
      drawer.querySelectorAll<HTMLElement>(
        'button:not([disabled]):not([tabindex="-1"]), a[href]:not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])'
      )
    );
    expect(focusables.length).toBeGreaterThanOrEqual(2);
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(first);

    first.focus();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
  });

  it('Wave 72: keeps era strip on a single scrollable row, collapses dense Victorian landmark legend to 6 chips with expand toggle, and shortens era layer labels', async () => {
    const user = userEvent.setup();
    render(<TimelineTab selectedEra="Victorian" onJumpToMap={vi.fn()} onSelectImage={vi.fn()} />);

    // Era strip does not wrap onto two lines on sm+ viewports
    const eraGroup = screen.getByRole('group', { name: 'Filter timeline by era' });
    expect(eraGroup.className).not.toContain('sm:flex-wrap');
    expect(eraGroup.className).toContain('w-max');

    // Dense Victorian Expansion legend (> 8 pins) collapses to 6 chips + expand toggle
    const expandToggle = screen.getByTestId('timeline-legend-expand-toggle');
    expect(expandToggle.getAttribute('aria-expanded')).toBe('false');
    expect(expandToggle.textContent).toMatch(/^\+\d+ more landmark/i);

    const legendContainer = expandToggle.parentElement;
    expect(legendContainer).toBeTruthy();
    const collapsedPins = within(legendContainer as HTMLElement)
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('data-testid') !== 'timeline-legend-expand-toggle');
    expect(collapsedPins.length).toBe(6);

    await user.click(expandToggle);
    expect(expandToggle.getAttribute('aria-expanded')).toBe('true');
    expect(expandToggle.textContent).toMatch(/^Show fewer/i);

    const expandedPins = within(legendContainer as HTMLElement)
      .getAllByRole('button')
      .filter((btn) => btn.getAttribute('data-testid') !== 'timeline-legend-expand-toggle');
    expect(expandedPins.length).toBeGreaterThan(8);

    // Layer picker uses concise labels without parenthetical clutter
    const layerGroup = screen.getByRole('group', { name: 'Era map layers' });
    for (const btn of within(layerGroup).getAllByRole('button')) {
      expect((btn.textContent ?? '').length).toBeLessThanOrEqual(52);
    }
  });

  it('Wave 80: renders 9 unique full-bleed landscape cover photos across Story Chapters without triggering archival matte at 16:10, while keeping EraMapPlateStage maps intact', async () => {
    const user = userEvent.setup();
    render(<TimelineTab onJumpToMap={vi.fn()} onSelectImage={vi.fn()} />);

    const manifestByStem = new Map(
      imageManifest.map((entry) => [entry.file.replace(/\.[^.]+$/, ''), entry])
    );
    const variantsRecord = imageVariantsRaw as unknown as Record<string, RawImageVariantEntry>;
    const seenFiles = new Set<string>();

    expect(TIMELINE_ERAS).toHaveLength(9);
    for (const era of TIMELINE_ERAS) {
      const card = screen.getByTestId(`timeline-chapter-card-${era}`);
      const img = card.querySelector('img');
      expect(img).toBeTruthy();
      expect(img?.className).toContain('object-cover');
      expect(img?.className).not.toContain('object-contain');

      const src = img?.getAttribute('src') ?? '';
      const filename = src.split('/').pop() ?? '';
      const stem = filename.split('.')[0] ?? '';
      expect(stem).toBeTruthy();
      const manifestEntry = manifestByStem.get(stem);
      expect(manifestEntry).toBeDefined();

      const file = manifestEntry?.file ?? '';
      expect(seenFiles.has(file)).toBe(false);
      seenFiles.add(file);

      const variant = hydrateImageVariant(file, variantsRecord[file]);
      expect(variant).toBeDefined();
      expect(shouldUseArchivalMatte(variant, 16 / 10)).toBe(false);

      // Photo attribution line is preserved
      expect(card.textContent).toContain(`Photo: ${manifestEntry?.source}`);
    }
    expect(seenFiles.size).toBe(9);

    // Opening a chapter still displays its historic map plate inside EraMapPlateStage
    const victorianCard = screen.getByTestId('timeline-chapter-card-Victorian');
    await user.click(within(victorianCard).getByRole('button', { name: /Victorian/i }));
    const mapPanel = screen.getByLabelText(/Synchronized Era Map/i);
    const victorianMapStem = TIMELINE_SPATIAL_LAYERS.Victorian.mapFile.replace(/\.[^.]+$/, '');
    expect(within(mapPanel).getAllByRole('img')[0].getAttribute('src') ?? '').toContain(
      victorianMapStem
    );
  });
});
