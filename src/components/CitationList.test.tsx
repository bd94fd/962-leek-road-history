import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SourceArchive } from '../data/sourceArchives';
import type { SourceId, SourceRecord } from '../data/sources';

const { archiveById } = vi.hoisted(() => ({ archiveById: new Map<string, SourceArchive>() }));

vi.mock('../data/sourceArchives', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../data/sourceArchives')>();
  return {
    ...actual,
    getSourceArchiveById: (id: string) => archiveById.get(id) ?? { status: 'pending' },
  };
});

import { CitationList } from './CitationList';

const SOURCE: SourceRecord = {
  id: 'test_source',
  label: 'Bucknall Colliery Plan',
  repository: 'Staffordshire Archives',
  archiveRef: 'D1234/5/6',
  sourceTier: 'primary',
  url: 'https://www.example.org/record/1',
};

function renderCitation() {
  return render(
    <CitationList
      sourceIds={[SOURCE.id as SourceId]}
      sources={{ [SOURCE.id]: SOURCE } as Partial<Record<SourceId, SourceRecord>>}
    />
  );
}

beforeEach(() => {
  archiveById.clear();
});

afterEach(() => {
  cleanup();
});

describe('CitationList — archived copy affordance', () => {
  it('renders an archived copy link with a safe target and an accessible name', async () => {
    archiveById.set('test_source', {
      status: 'captured',
      timestamp: '20241105042318',
      capturedAt: '2024-11-05',
    });
    renderCitation();

    const link = await screen.findByRole('link', {
      name: 'Archived copy of Bucknall Colliery Plan captured 2024-11-05 (opens in new tab)',
    });
    expect(link.getAttribute('href')).toBe(
      'https://web.archive.org/web/20241105042318/https://www.example.org/record/1'
    );
    expect(link.getAttribute('target')).toBe('_blank');
    expect(link.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.getAttribute('title')).toContain('2024-11-05');
    expect(link.closest('.print-hidden')).not.toBeNull();
    expect(link.className).toContain('text-blue-brick');
    expect(link.className).toContain('border-control-border');
  });

  it('renders no archived copy link when the source has no snapshot', () => {
    renderCitation();
    expect(screen.queryByRole('link', { name: /Archived copy/ })).toBeNull();
  });

  it('renders no archived copy link for exempt sources', () => {
    archiveById.set('test_source', { status: 'exempt', reason: 'Paywalled' });
    renderCitation();
    expect(screen.queryByRole('link', { name: /Archived copy/ })).toBeNull();
  });

  it('renders no archived copy link for pending sources', () => {
    archiveById.set('test_source', { status: 'pending' });
    renderCitation();
    expect(screen.queryByRole('link', { name: /Archived copy/ })).toBeNull();
  });

  it('hides Inspect in Sources when SourceNavigationContext is null and exposes repository/archiveRef via inline Note toggle', async () => {
    const user = userEvent.setup();
    renderCitation();

    expect(screen.queryByRole('button', { name: /Inspect .* in Sources/i })).toBeNull();

    const noteBtn = screen.getByRole('button', {
      name: 'Show verification note for Bucknall Colliery Plan',
    });
    await user.click(noteBtn);

    const note = screen.getByRole('note');
    expect(note.textContent).toContain('Staffordshire Archives');
    expect(note.textContent).toContain('D1234/5/6');
  });
});
