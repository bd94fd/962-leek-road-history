import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { InlineThenNowCompare } from './InlineThenNowCompare';

afterEach(() => {
  cleanup();
});

describe('InlineThenNowCompare — compact flex era badges', () => {
  it('strips trailing parenthetical context from corner badges while enforcing flex bounds and preserving full labels in slider aria-label and caption', async () => {
    render(<InlineThenNowCompare pairId="bucknall-northwood-station" />);

    const badgeRow = await screen.findByTestId('inline-compare-badge-row');
    expect(badgeRow.className).toContain('inset-x-2.5');
    expect(badgeRow.className).toContain('top-2.5');
    expect(badgeRow.className).toContain('flex');
    expect(badgeRow.className).toContain('justify-between');
    expect(badgeRow.className).toContain('gap-2');
    expect(badgeRow.className).toContain('pointer-events-none');

    const beforeBadge = screen.getByTestId('inline-compare-before-badge');
    const afterBadge = screen.getByTestId('inline-compare-after-badge');

    // Compact corner pills strip parenthetical subtitles and enforce truncation caps
    expect(beforeBadge.textContent).toBe('3 Aug 1962');
    expect(afterBadge.textContent).toBe('20 May 2020');
    for (const badge of [beforeBadge, afterBadge]) {
      expect(badge.className).toContain('min-w-0');
      expect(badge.className).toContain('max-w-[45%]');
      expect(badge.className).toContain('truncate');
    }

    // Accessible range slider and attributed caption below stage keep the full strings
    const slider = screen.getByRole('slider', {
      name: /Compare 3 Aug 1962 \(Ben Brooksbank\) and 20 May 2020 \(Disused Trackbed\)/i,
    });
    expect(slider).toBeTruthy();

    expect(screen.getByText('3 Aug 1962 (Ben Brooksbank)')).toBeTruthy();
    expect(screen.getByText('20 May 2020 (Disused Trackbed)')).toBeTruthy();
  });

  it('exposes focus-visible outline on the wipe frame and focus-visible ring on the divider handle (WCAG 2.2 SC 2.4.7)', async () => {
    const { container } = render(<InlineThenNowCompare pairId="bucknall-northwood-station" />);

    const slider = await screen.findByRole('slider', {
      name: /Compare 3 Aug 1962 \(Ben Brooksbank\) and 20 May 2020 \(Disused Trackbed\)/i,
    });
    const frame = slider.parentElement;
    expect(frame).toBeTruthy();
    expect(frame?.className).toContain('group');
    expect(frame?.className).toContain('touch-pan-y');
    expect(frame?.className).toContain('has-[:focus-visible]:outline-2');
    expect(frame?.className).toContain('has-[:focus-visible]:outline-offset-2');
    expect(frame?.className).toContain('has-[:focus-visible]:outline-blue-brick');

    const handle = container.querySelector('span.rounded-full.w-11.h-11');
    expect(handle).toBeTruthy();
    expect(handle?.className).toContain('min-w-[44px]');
    expect(handle?.className).toContain('min-h-[44px]');
    expect(handle?.className).toContain('touch-none');
    expect(handle?.className).toContain('group-has-[:focus-visible]:ring-2');
    expect(handle?.className).toContain('group-has-[:focus-visible]:ring-blue-brick');
    expect(handle?.className).toContain('group-has-[:focus-visible]:ring-offset-2');
    expect(handle?.className).toContain('group-has-[:focus-visible]:ring-offset-white');

    fireEvent.change(slider, { target: { value: '75' } });
    expect((slider as HTMLInputElement).value).toBe('75');
    expect(slider.getAttribute('aria-label')).toContain('75% historic view');
  });
});
