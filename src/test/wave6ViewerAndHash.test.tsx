import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import GalleryView from '../components/GalleryView';
import { HorizontalScrollStrip } from '../components/HorizontalScrollStrip';
import ImageComparisonViewer from '../components/ImageComparisonViewer';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { ALL_MAP_LAYERS } from '../data/mapData';
import { buildHashState, parseHashState } from '../utils/hashState';

function StatefulComparisonViewer() {
  const [selectedPairId, setSelectedPairId] = useState(COMPARISON_PAIRS[0].id);
  return <ImageComparisonViewer selectedPairId={selectedPairId} onSelectPair={setSelectedPairId} />;
}

describe('Wave 6 — ImageComparisonViewer, GalleryView, HorizontalScrollStrip, and hashState', () => {
  it('supports Fade crossfade mode (default 50%, slider & keyboard shortcuts, reset on site change) and Fit/Fill framing', async () => {
    const user = userEvent.setup();
    render(<StatefulComparisonViewer />);

    // Default framing for closely matched Pair 1 is adaptive Fill (object-cover)
    const fitBtn = screen.getByRole('button', { name: /^Fit$/i });
    const fillBtn = screen.getByRole('button', { name: /^Fill$/i });
    expect(fillBtn.getAttribute('aria-pressed')).toBe('true');
    expect(fitBtn.getAttribute('aria-pressed')).toBe('false');

    const wipeImgs = screen.getAllByRole('img');
    expect(wipeImgs.some((img) => img.className.includes('object-cover'))).toBe(true);

    // Switch to Fit -> object-contain
    await user.click(fitBtn);
    expect(fitBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getAllByRole('img').some((img) => img.className.includes('object-contain'))).toBe(
      true
    );

    // Switch back to Fill -> object-cover
    await user.click(fillBtn);
    expect(fillBtn.getAttribute('aria-pressed')).toBe('true');
    expect(screen.getAllByRole('img').some((img) => img.className.includes('object-cover'))).toBe(
      true
    );

    // Switch to Fit before Fade mode
    await user.click(fitBtn);

    // Switch to Fade mode
    const fadeBtn = screen.getByRole('button', { name: /^Fade$/i });
    await user.click(fadeBtn);
    expect(fadeBtn.getAttribute('aria-pressed')).toBe('true');

    const fadeSlider = screen.getByRole('slider', {
      name: /Fade opacity/i,
    }) as HTMLInputElement;
    expect(fadeSlider.value).toBe('50');

    // Keyboard shortcuts on Fade slider
    fireEvent.keyDown(fadeSlider, { key: 'End' });
    expect(fadeSlider.value).toBe('100');
    fireEvent.keyDown(fadeSlider, { key: 'Home' });
    expect(fadeSlider.value).toBe('0');
    fireEvent.keyDown(fadeSlider, { key: 'PageUp' });
    expect(fadeSlider.value).toBe('10');
    fireEvent.keyDown(fadeSlider, { key: 'PageDown' });
    expect(fadeSlider.value).toBe('0');

    // Switching to Next site resets Fade opacity back to 50%
    const nextBtn = screen.getByRole('button', { name: /Next comparison site/i });
    await user.click(nextBtn);
    expect((screen.getByRole('slider', { name: /Fade opacity/i }) as HTMLInputElement).value).toBe(
      '50'
    );
  });

  it('provides inline site switcher bar (Prev/Next, tabular counter, select jump, ArrowLeft/ArrowRight stepping) and curated beforeLabel/afterLabel badges', async () => {
    const user = userEvent.setup();
    render(<StatefulComparisonViewer />);

    const total = COMPARISON_PAIRS.length;
    expect(screen.getByText(`1 / ${total}`)).toBeDefined();

    const prevBtn = screen.getByRole('button', { name: /Previous comparison site/i });
    const nextBtn = screen.getByRole('button', { name: /Next comparison site/i });
    expect((prevBtn as HTMLButtonElement).disabled).toBe(true);
    expect((nextBtn as HTMLButtonElement).disabled).toBe(false);

    // Curated labels from first pair appear in Wipe badges with truncation guard
    const firstPair = COMPARISON_PAIRS[0];
    expect(
      screen.getAllByText((content) => content.includes(firstPair.beforeLabel)).length
    ).toBeGreaterThan(0);
    expect(
      screen.getAllByText((content) => content.includes(firstPair.afterLabel)).length
    ).toBeGreaterThan(0);

    // Step forward via Next button
    await user.click(nextBtn);
    expect(screen.getByText(`2 / ${total}`)).toBeDefined();

    // Jump via <select> to last site
    const jumpSelect = screen.getByLabelText(
      /Jump to Bucknall comparison site/i
    ) as HTMLSelectElement;
    const lastPair = COMPARISON_PAIRS[total - 1];
    await user.selectOptions(jumpSelect, lastPair.id);
    expect(screen.getByText(`${total} / ${total}`)).toBeDefined();
    expect((nextBtn as HTMLButtonElement).disabled).toBe(true);

    // ArrowLeft steps backward when focused inside the selector bar (not on <select>)
    prevBtn.focus();
    fireEvent.keyDown(prevBtn, { key: 'ArrowLeft' });
    expect(screen.getByText(`${total - 1} / ${total}`)).toBeDefined();

    // ArrowRight inside <select> does NOT trigger selector bar stepping
    jumpSelect.focus();
    fireEvent.keyDown(jumpSelect, { key: 'ArrowRight' });
    expect(screen.getByText(`${total - 1} / ${total}`)).toBeDefined();
  });

  it('applies touch-none on wipe stage and native non-passive wheel zoom listener', async () => {
    const user = userEvent.setup();
    render(<StatefulComparisonViewer />);

    const wipeStage = screen.getByTestId('comparison-wipe-stage');
    // Wipe stage always applies touch-none so touch drags never surrender to browser gestures
    expect(wipeStage.className).toContain('touch-none');

    // Zoom in via Zoom In control -> stage retains touch-none for drag-panning
    const zoomInBtn = screen.getByRole('button', { name: /Zoom in/i });
    await user.click(zoomInBtn);
    expect(wipeStage.className).toContain('touch-none');

    // Native non-passive wheel listener suppresses page scroll when zoomed
    const wheelEvent = new WheelEvent('wheel', {
      deltaY: -120,
      cancelable: true,
      bubbles: true,
    });
    act(() => {
      wipeStage.dispatchEvent(wheelEvent);
    });
    expect(wheelEvent.defaultPrevented).toBe(true);

    // Reset zoom back to 1x -> wipe stage keeps touch-none for drag scrubbing
    const resetZoomBtn = screen.getByRole('button', { name: /Reset comparison zoom/i });
    await user.click(resetZoomBtn);
    expect(wipeStage.className).toContain('touch-none');
  });

  it('enables desktop HorizontalScrollStrip cues only when alwaysScrollable is true', () => {
    const { container: defaultContainer } = render(
      <HorizontalScrollStrip>
        <div>Item 1</div>
      </HorizontalScrollStrip>
    );
    const defaultRegion = defaultContainer.querySelector('.overflow-x-auto');
    expect(defaultRegion?.className).toContain('sm:overflow-visible');

    const { container: scrollableContainer } = render(
      <HorizontalScrollStrip alwaysScrollable>
        <div>Item 1</div>
      </HorizontalScrollStrip>
    );
    const scrollableRegion = scrollableContainer.querySelector('.overflow-x-auto');
    expect(scrollableRegion?.className).not.toContain('sm:overflow-visible');
  });

  it('collapses GalleryView heading and subtitle on mobile in compare mode', () => {
    render(
      <GalleryView
        category="All"
        onCategoryChange={vi.fn()}
        comparePairId={COMPARISON_PAIRS[0].id}
        onComparePairChange={vi.fn()}
        onSelectImage={vi.fn()}
      />
    );

    const heading = screen.getByRole('heading', { name: /Archive Gallery/i });
    expect(heading.closest('div')?.className).toContain('hidden sm:block');
  });

  it('round-trips Wave 2 map comparison params and all 9 layers in hashState while omitting defaults', () => {
    // Defaults should be omitted from hash
    const defaultHash = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: {
        base: 'osm',
        historic: 'nls-6inch',
        opacity: 65,
        comparisonMode: 'fade',
        splitPercent: 50,
        showAerialViews: false,
        tileMode: 'live',
      },
    });
    expect(defaultHash).toBe('#tab=map');

    // Non-default Wave 2 params + historic-to-historic pair round-trip cleanly
    const richHash = buildHashState({
      tab: 'map',
      cat: 'All',
      img: null,
      map: {
        base: 'nls-6inch-1st',
        historic: 'nls-natgrid-10k',
        comparisonMode: 'split',
        splitPercent: 60,
        showAerialViews: true,
        tileMode: 'local',
      },
    });
    expect(richHash).toContain('base=nls-6inch-1st');
    expect(richHash).toContain('historic=nls-natgrid-10k');
    expect(richHash).toContain('mode=split');
    expect(richHash).toContain('split=60');
    expect(richHash).toContain('aerial=1');
    expect(richHash).toContain('tiles=local');

    const parsed = parseHashState(richHash);
    expect(parsed.map?.base).toBe('nls-6inch-1st');
    expect(parsed.map?.historic).toBe('nls-natgrid-10k');
    expect(parsed.map?.comparisonMode).toBe('split');
    expect(parsed.map?.splitPercent).toBe(60);
    expect(parsed.map?.showAerialViews).toBe(true);
    expect(parsed.map?.tileMode).toBe('local');

    // All 13 layers in ALL_MAP_LAYERS are accepted in both base and historic slots
    expect(ALL_MAP_LAYERS.length).toBe(13);
    for (const layer of ALL_MAP_LAYERS) {
      const h = `#tab=map&base=${layer.id}&historic=${layer.id}`;
      const p = parseHashState(h);
      expect(p.map?.base).toBe(layer.id);
      expect(p.map?.historic).toBe(layer.id);
    }
  });
});
