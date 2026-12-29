import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import ChecklistTab from './ChecklistTab';

afterEach(() => {
  cleanup();
});

describe('ChecklistTab — high-contrast sub-tabs (WCAG 2.2 SC 1.4.11)', () => {
  it('applies high-contrast container and active/inactive tab tokens and swaps them when switching tabs', async () => {
    const user = userEvent.setup();
    render(<ChecklistTab />);

    const tablist = screen.getByRole('tablist', { name: 'Checklist views' });
    expect(tablist.className).toContain('border-control-border');
    expect(tablist.className).not.toContain('border-border-hairline');
    expect(tablist.className).toContain('flex-wrap');

    const homeownerTab = screen.getByRole('tab', { name: /Homeowner Checklist/i });
    const researchTab = screen.getByRole('tab', { name: /Archive Research Queue/i });

    expect(homeownerTab.getAttribute('aria-selected')).toBe('true');
    expect(homeownerTab.className).toContain('bg-blue-brick');
    expect(homeownerTab.className).toContain('text-scrim-espresso');
    expect(homeownerTab.className).toContain('border-blue-brick');
    expect(homeownerTab.className).toContain('min-h-[40px]');

    expect(researchTab.getAttribute('aria-selected')).toBe('false');
    expect(researchTab.className).toContain('bg-paper-bg');
    expect(researchTab.className).toContain('text-ink-secondary');
    expect(researchTab.className).toContain('border-control-border');
    expect(researchTab.className).toContain('min-h-[40px]');

    await user.click(researchTab);

    expect(researchTab.getAttribute('aria-selected')).toBe('true');
    expect(researchTab.className).toContain('bg-blue-brick');
    expect(researchTab.className).toContain('text-scrim-espresso');
    expect(researchTab.className).toContain('border-blue-brick');

    expect(homeownerTab.getAttribute('aria-selected')).toBe('false');
    expect(homeownerTab.className).toContain('bg-paper-bg');
    expect(homeownerTab.className).toContain('text-ink-secondary');
    expect(homeownerTab.className).toContain('border-control-border');
  });

  it('constrains archiveReference paragraphs in Archive Research Queue cards with max-w-prose and break-words', async () => {
    const user = userEvent.setup();
    const { container } = render(<ChecklistTab />);

    const researchTab = screen.getByRole('tab', { name: /Archive Research Queue/i });
    await user.click(researchTab);

    const refParagraphs = Array.from(container.querySelectorAll('p.font-mono-ref')).filter((el) =>
      el.className.includes('text-brass-gold')
    );
    expect(refParagraphs.length).toBeGreaterThan(0);

    for (const ref of refParagraphs) {
      expect(ref.className).toContain('max-w-prose');
      expect(ref.className).toContain('break-words');
      expect(ref.className).not.toContain('prose-measure');
    }
  });
});
