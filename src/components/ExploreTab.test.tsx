import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ExploreTab from './ExploreTab';

afterEach(() => {
  cleanup();
});

describe('ExploreTab — editorial split/stacked hero framing', () => {
  it('renders an unobstructed 3:2 editorial hero without a dark gradient scrim and preserves callbacks and touch targets', async () => {
    const user = userEvent.setup();
    const onSelectTab = vi.fn();
    const onStartGuidedWalk = vi.fn();
    const onJumpToMapLandmark = vi.fn();
    const onOpenStory = vi.fn();

    render(
      <ExploreTab
        onSelectTab={onSelectTab}
        onStartGuidedWalk={onStartGuidedWalk}
        onJumpToMapLandmark={onJumpToMapLandmark}
        onOpenStory={onOpenStory}
      />
    );

    const hero = screen.getByTestId('explore-stories-hero');
    expect(hero.getAttribute('aria-label')).toBe('Featured local history story walk');
    expect(hero.className).toContain('bg-card-surface');
    expect(hero.className).toContain('border-border-hairline');
    expect(hero.className).not.toContain('bg-[#141210]');

    // Dedicated 3:2 photo frame routed through shouldUseArchivalMatte with zero dark gradient overlay
    const mediaFrame = hero.querySelector('[data-explore-hero-media-mode]');
    expect(mediaFrame).toBeTruthy();
    expect(mediaFrame?.getAttribute('data-explore-hero-media-mode')).toBe('cover');
    expect(mediaFrame?.className).toContain('aspect-[3/2]');
    expect(hero.querySelector('.bg-linear-to-t')).toBeNull();

    // Preserves accessible buttons, 44px/48px touch targets, and interactive callbacks
    const startBtn = within(hero).getByRole('button', { name: /Start a Story Walk/i });
    const lookAroundBtn = within(hero).getByRole('button', { name: /Look Around You/i });
    const mapBtn = within(hero).getByRole('button', { name: /Open Time Travel Map/i });

    expect(startBtn.className).toContain('min-h-[44px]');
    expect(startBtn.className).toContain('sm:min-h-[48px]');
    expect(lookAroundBtn.className).toContain('min-h-[44px]');
    expect(lookAroundBtn.className).toContain('sm:min-h-[48px]');
    expect(mapBtn.className).toContain('min-h-[48px]');

    await user.click(mapBtn);
    expect(onSelectTab).toHaveBeenCalledWith('map');

    expect(lookAroundBtn.getAttribute('aria-expanded')).toBe('false');
    await user.click(lookAroundBtn);
    expect(lookAroundBtn.getAttribute('aria-expanded')).toBe('true');
  });
});
