import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { CITATION_STYLES } from '../utils/citationFormat';
import SourcesTab from './SourcesTab';

afterEach(() => {
  cleanup();
});

describe('SourcesTab — citation toolbar layout and accessible labels (WCAG 2.2 SC 2.5.3 & SC 2.5.8)', () => {
  it('renders all seven citation buttons in a wrapping group outside the search/repository grid with compliant aria-labels and target sizing', async () => {
    const user = userEvent.setup();
    render(<SourcesTab />);

    const searchInput = screen.getByRole('searchbox');
    const repoSelect = screen.getByLabelText('Filter by repository');
    const filtersPanel = document.getElementById('sources-filters-panel');
    expect(filtersPanel).toBeTruthy();
    expect(filtersPanel?.contains(searchInput)).toBe(false);
    expect(filtersPanel?.contains(repoSelect)).toBe(true);

    const citationGroup = screen.getByRole('group', { name: 'Citation style' });
    expect(filtersPanel?.contains(citationGroup)).toBe(true);
    expect(citationGroup.className).toContain('flex-wrap');
    expect(citationGroup.className).toContain('gap-0.5');
    expect(citationGroup.parentElement?.className).toContain('flex-wrap');

    const buttons = within(citationGroup).getAllByRole('button');
    expect(buttons).toHaveLength(CITATION_STYLES.length);

    for (const style of CITATION_STYLES) {
      const btn = within(citationGroup).getByRole('button', {
        name: new RegExp(`^${style.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`),
      });
      expect(btn.textContent?.trim()).toBe(style.label);
      expect(btn.getAttribute('title')).toBe(style.fullLabel);
      expect(btn.getAttribute('aria-pressed')).toMatch(/^(true|false)$/);
      expect(btn.className).toContain('min-h-[36px]');
      expect(btn.className).toContain('px-2.5');
      expect(btn.className).toContain('py-1');
    }

    const bhoBtn = within(citationGroup).getByRole('button', {
      name: 'BHO, British History Online',
    });
    expect(bhoBtn.getAttribute('title')).toBe('British History Online');

    const mlaBtn = within(citationGroup).getByRole('button', { name: 'MLA' });
    await user.click(mlaBtn);
    expect(mlaBtn.getAttribute('aria-pressed')).toBe('true');
  });

  it('wraps Cited by cross-reference pills cleanly without single-line truncation or sm:max-w-[380px] clipping', async () => {
    const { container } = render(<SourcesTab onNavigateTab={() => undefined} />);

    const pillButtons = await within(container).findAllByTitle(/ · /);
    expect(pillButtons.length).toBeGreaterThan(0);

    for (const pill of pillButtons.slice(0, 10)) {
      expect(pill.className).toContain('text-left');
      expect(pill.className).toContain('rounded-xl');
      expect(pill.className).toContain('max-w-full');

      const spans = pill.querySelectorAll('span');
      expect(spans.length).toBeGreaterThanOrEqual(2);
      expect(spans[0].className).toContain('shrink-0');
      expect(spans[1].className).toContain('min-w-0');
      expect(spans[1].className).toContain('whitespace-normal');
      expect(spans[1].className).toContain('break-words');
      expect(spans[1].className).toContain('leading-snug');
      expect(spans[1].className).not.toContain('truncate');
      expect(spans[1].className).not.toContain('sm:max-w-[380px]');
    }
  });

  it('uses single-line 44px mobile action buttons without flex-1 and constrains accessNote with max-w-prose', () => {
    const { container } = render(<SourcesTab />);

    const saveButtons = screen.getAllByRole('button', { name: /^Save /i });
    const openLinks = screen.getAllByRole('link', { name: /^Open record/i });
    const copyButtons = screen.getAllByRole('button', { name: /^Copy /i });

    expect(saveButtons.length).toBeGreaterThan(0);
    expect(openLinks.length).toBeGreaterThan(0);
    expect(copyButtons.length).toBeGreaterThan(0);

    for (const control of [
      ...saveButtons.slice(0, 5),
      ...openLinks.slice(0, 5),
      ...copyButtons.slice(0, 5),
    ]) {
      expect(control.className).toContain('whitespace-nowrap');
      expect(control.className).toContain('min-h-[44px]');
      expect(control.className).toContain('sm:min-h-[40px]');
      expect(control.className).not.toContain('flex-1');
    }

    const accessNotes = container.querySelectorAll('p.text-\\[15px\\].leading-relaxed');
    expect(accessNotes.length).toBeGreaterThan(0);
    for (const note of Array.from(accessNotes).slice(0, 5)) {
      expect(note.className).toContain('max-w-prose');
    }
  });
});
