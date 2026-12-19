import { cleanup, render, screen } from '@testing-library/react';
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
});
