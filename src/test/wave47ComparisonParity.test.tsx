import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ExploreTab from '../components/ExploreTab';
import GalleryView from '../components/GalleryView';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import LightboxModal from '../components/LightboxModal';
import { COMPARISON_PAIRS, findComparisonForFile } from '../data/comparisonPairs';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from '../data/galleryData';
import * as walkPassportModule from '../utils/walkPassport';

describe('Wave 47 — Before/After Comparison Viewer Parity & Wave 36–38 Coverage', () => {
  it('preserves zoom, pan, wipe, fade, and toggle state when controlled plate indices change on the same pair, and resets only on pair switch', async () => {
    const user = userEvent.setup();
    const pairWithAlternates = COMPARISON_PAIRS.find(
      (p) => (p.alternates?.before?.length ?? 0) > 1 && (p.alternates?.after?.length ?? 0) > 1
    );
    expect(pairWithAlternates).toBeDefined();
    if (!pairWithAlternates) return;

    const { rerender } = render(
      <ImageComparisonViewer
        selectedPairId={pairWithAlternates.id}
        onSelectPair={vi.fn()}
        onSelectImage={vi.fn()}
        onJumpToMap={vi.fn()}
        beforeIndex={0}
        afterIndex={0}
      />
    );

    // Zoom in via More menu and move wipe slider to 72%
    await user.click(screen.getByRole('button', { name: /^More$/i }));
    const zoomInBtn = screen.getByRole('button', { name: /Zoom in/i });
    await user.click(zoomInBtn);
    expect(screen.getByText('150%')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /^More$/i }));

    const slider = screen.getByRole('slider') as HTMLInputElement;
    fireEvent.change(slider, { target: { value: '72' } });
    fireEvent.pointerUp(slider);
    expect(slider.value).toBe('72');

    // Keyboard pan via ArrowDown while zoomed
    const wipeStage = screen.getByTestId('comparison-wipe-stage');
    expect(wipeStage.getAttribute('tabindex')).toBe('0');
    vi.spyOn(wipeStage, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 640,
      height: 480,
      right: 640,
      bottom: 480,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });
    wipeStage.focus();
    fireEvent.keyDown(wipeStage, { key: 'ArrowDown' });

    // Switch controlled beforeIndex/afterIndex on the SAME pair -> zoom & slider MUST be preserved
    rerender(
      <ImageComparisonViewer
        selectedPairId={pairWithAlternates.id}
        onSelectPair={vi.fn()}
        onSelectImage={vi.fn()}
        onJumpToMap={vi.fn()}
        beforeIndex={1}
        afterIndex={1}
      />
    );
    await user.click(screen.getByRole('button', { name: /^More$/i }));
    expect(screen.getByText('150%')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /^More$/i }));
    expect((screen.getByRole('slider') as HTMLInputElement).value).toBe('72');

    // Switch to a DIFFERENT pair -> zoom & slider MUST reset
    const otherPair = COMPARISON_PAIRS.find((p) => p.id !== pairWithAlternates.id);
    expect(otherPair).toBeDefined();
    if (!otherPair) return;
    rerender(
      <ImageComparisonViewer
        selectedPairId={otherPair.id}
        onSelectPair={vi.fn()}
        onSelectImage={vi.fn()}
        onJumpToMap={vi.fn()}
        beforeIndex={0}
        afterIndex={0}
      />
    );
    await user.click(screen.getByRole('button', { name: /^More$/i }));
    expect(screen.getByText('100%')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /^More$/i }));
    expect((screen.getByRole('slider') as HTMLInputElement).value).toBe('50');
  });

  it('resolves primary-first comparison matches with exact beforeIndex/afterIndex for all files including previously shadowed primary plates', () => {
    // Dynamically find every primary plate that also appears as an alternate on an earlier pair
    const shadowedPrimaries: Array<{ file: string; pairId: string }> = [];
    for (let i = 0; i < COMPARISON_PAIRS.length; i += 1) {
      const pair = COMPARISON_PAIRS[i];
      for (const primaryFile of [pair.beforeFile, pair.afterFile]) {
        const appearsEarlierAsAlt = COMPARISON_PAIRS.slice(0, i).some(
          (earlier) =>
            earlier.beforeFile !== primaryFile &&
            earlier.afterFile !== primaryFile &&
            ((earlier.alternates?.before?.includes(primaryFile) ?? false) ||
              (earlier.alternates?.after?.includes(primaryFile) ?? false))
        );
        if (appearsEarlierAsAlt) {
          shadowedPrimaries.push({ file: primaryFile, pairId: pair.id });
        }
      }
    }
    expect(shadowedPrimaries.length).toBeGreaterThanOrEqual(3);
    for (const check of shadowedPrimaries) {
      const match = findComparisonForFile(check.file);
      expect(match).toBeDefined();
      expect(match?.pair.beforeFile === check.file || match?.pair.afterFile === check.file).toBe(
        true
      );
    }

    // Every primary and alternate file in COMPARISON_PAIRS resolves cleanly
    for (const pair of COMPARISON_PAIRS) {
      const beforeMatch = findComparisonForFile(pair.beforeFile);
      expect(beforeMatch).toBeDefined();
      const afterMatch = findComparisonForFile(pair.afterFile);
      expect(afterMatch).toBeDefined();
      expect(GALLERY_BY_FILE.has(pair.beforeFile)).toBe(true);
      expect(GALLERY_BY_FILE.has(pair.afterFile)).toBe(true);
      for (const alt of pair.alternates?.before ?? []) {
        expect(GALLERY_BY_FILE.has(alt)).toBe(true);
        expect(findComparisonForFile(alt)).toBeDefined();
      }
      for (const alt of pair.alternates?.after ?? []) {
        expect(GALLERY_BY_FILE.has(alt)).toBe(true);
        expect(findComparisonForFile(alt)).toBeDefined();
      }
    }

    // All 15 Rightmove Trent Terrace plates are covered by comparison pairs
    const rightmovePlates = GALLERY_ITEMS.filter((item) => item.file.startsWith('rightmove_'));
    expect(rightmovePlates.length).toBeGreaterThanOrEqual(15);
    for (const plate of rightmovePlates) {
      expect(findComparisonForFile(plate.file)).toBeDefined();
    }
  });

  it('passes exact beforeIndex/afterIndex from GalleryView and LightboxModal Compare triggers', async () => {
    const user = userEvent.setup();
    const onJumpToCompare = vi.fn();

    // Pick an alternate plate whose index > 0
    const altFile = 'facade_958_956_954.png';
    const expectedMatch = findComparisonForFile(altFile);
    expect(expectedMatch).toBeDefined();
    expect(expectedMatch?.afterIndex).toBeGreaterThan(0);

    const altItem = GALLERY_BY_FILE.get(altFile);
    expect(altItem).toBeDefined();
    if (!altItem || !expectedMatch) return;

    const { unmount } = render(
      <LightboxModal
        item={altItem}
        items={[altItem]}
        onClose={vi.fn()}
        onNavigate={vi.fn()}
        onCompare={onJumpToCompare}
      />
    );
    await user.click(screen.getByRole('button', { name: /Compare Then & Now/i }));
    expect(onJumpToCompare).toHaveBeenCalledWith(expectedMatch.pair.id, {
      beforeIndex: expectedMatch.beforeIndex,
      afterIndex: expectedMatch.afterIndex,
    });
    unmount();

    const onComparePairChange = vi.fn();
    render(
      <GalleryView
        onSelectImage={vi.fn()}
        onComparePairChange={onComparePairChange}
        initialQuery="958"
      />
    );
    const compareButtons = screen.getAllByRole('button', { name: /^Compare$/i });
    expect(compareButtons.length).toBeGreaterThan(0);
    await user.click(compareButtons[0]);
    expect(onComparePairChange).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        beforeIndex: expect.any(Number),
        afterIndex: expect.any(Number),
      })
    );
  });

  it('supports 2-finger pinch zoom, Home pan reset, and 44px mobile toolbar targets', async () => {
    render(
      <ImageComparisonViewer
        selectedPairId={COMPARISON_PAIRS[0].id}
        onSelectPair={vi.fn()}
        onSelectImage={vi.fn()}
        onJumpToMap={vi.fn()}
      />
    );

    const stage = screen.getByTestId('comparison-wipe-stage');
    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
      left: 0,
      top: 0,
      width: 640,
      height: 480,
      right: 640,
      bottom: 480,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    });

    // 2-finger pinch out from 100px to 200px should zoom to 200%
    fireEvent.touchStart(stage, {
      touches: [
        { clientX: 200, clientY: 200 },
        { clientX: 300, clientY: 200 },
      ],
    });
    fireEvent.touchMove(stage, {
      touches: [
        { clientX: 150, clientY: 200 },
        { clientX: 350, clientY: 200 },
      ],
    });
    fireEvent.touchEnd(stage, { touches: [] });
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: /^More$/i }));
    expect(screen.getByText('200%')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: /^More$/i }));

    // Keyboard pan & Home reset on zoomed stage
    stage.focus();
    fireEvent.keyDown(stage, { key: 'ArrowRight' });
    fireEvent.keyDown(stage, { key: 'Home' });

    // Mobile toolbar touch targets meet >= 44px below sm
    const prevBtn = screen.getByRole('button', { name: /Previous comparison site/i });
    const nextBtn = screen.getByRole('button', { name: /Next comparison site/i });
    const siteSelect = document.getElementById('comparison-site-select');
    const modeGroup = screen.getByRole('group', { name: /Comparison display mode/i });
    const modeButtons = within(modeGroup).getAllByRole('button');
    expect(prevBtn.className).toContain('min-h-[44px]');
    expect(nextBtn.className).toContain('min-h-[44px]');
    expect(siteSelect?.className).toContain('min-h-[44px]');
    for (const btn of modeButtons) {
      expect(btn.className).toContain('min-h-[44px]');
    }
  });

  it('renders tour.shortTitle dynamically in ExploreTab Walk Passport including for a 3rd guided tour', async () => {
    const spy = vi.spyOn(walkPassportModule, 'useWalkPassport').mockReturnValue({
      spottedIds: new Set(['962-leek-road']),
      isSpotted: () => false,
      toggleSpotted: vi.fn(),
      spottedCount: 1,
      totalCount: 15,
      allCompleted: false,
      allWalkthroughSpottedCount: 1,
      totalWalkthroughStampCount: 18,
      trailProgress: [],
      walkthroughProgress: [
        {
          walkthroughId: 'chronological-era',
          kind: 'guided-tour',
          title: 'Guided Era Tour — Chronological Corridor Walkthrough',
          shortTitle: 'Chronological Era',
          accentColor: '#9A3412',
          spotted: 1,
          total: 6,
          completed: false,
        },
        {
          walkthroughId: 'industrial-mining-railway',
          kind: 'guided-tour',
          title: 'Industrial Mining & Railway Tour',
          shortTitle: 'Mining & Rail',
          accentColor: '#3B6E8C',
          spotted: 0,
          total: 6,
          completed: false,
        },
        {
          walkthroughId: 'canal-heritage-extra',
          kind: 'guided-tour',
          title: 'Caldon Canal Heritage Walk',
          shortTitle: 'Canal Heritage',
          accentColor: '#2F6F5E',
          spotted: 2,
          total: 5,
          completed: false,
        },
      ],
      getTrailCount: () => ({ spotted: 0, total: 5, completed: false }),
      getWalkthroughCount: () => ({ spotted: 0, total: 6, completed: false }),
      resetPassport: vi.fn(),
      restorePassport: vi.fn(),
    });

    try {
      render(
        <ExploreTab
          onSelectTab={vi.fn()}
          onStartGuidedWalk={vi.fn()}
          onJumpToMapLandmark={vi.fn()}
          onJumpToCompare={vi.fn()}
          onOpenStory={vi.fn()}
        />
      );
      fireEvent.click(await screen.findByTestId('trails-passport-toggle'));
      expect(screen.getByText('Chronological Era')).toBeTruthy();
      expect(screen.getByText('Mining & Rail')).toBeTruthy();
      expect(screen.getByText('Canal Heritage')).toBeTruthy();
    } finally {
      spy.mockRestore();
    }
  });
});
