import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('leaflet', async () => {
  const { createLeafletMockState, createLeafletModuleMock } = await import(
    '../components/HistoricMapTab.testUtils'
  );
  return createLeafletModuleMock(createLeafletMockState());
});

import App from '../App';
import ChecklistTab from '../components/ChecklistTab';
import GalleryView from '../components/GalleryView';
import ResidentsTab from '../components/ResidentsTab';
import TerraceTab from '../components/TerraceTab';
import { EXCLUDED_HOMONYMS } from '../data/checklistData';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import {
  GEOLOGY_WMS_OVERLAYS,
  HISTORIC_AERIAL_VIEWS,
  HISTORIC_OVERLAYS,
  LOCAL_MAP_PLATES,
} from '../data/mapData';
import { searchArchive } from '../utils/archiveSearch';
import { parseHashStateWithDiagnostics } from '../utils/hashState';
import {
  matchesCentralPassageQuery,
  matchesExcludedHomonymQuery,
  matchesGeologyWmsQuery,
  matchesHistoricAerialViewQuery,
  matchesHistoricOverlayQuery,
  matchesLocalMapPlateQuery,
  normalizeQuery,
} from '../utils/searchPredicates';

beforeEach(() => {
  window.history.replaceState(null, '', '#tab=explore');
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '#tab=explore');
});

describe('Wave 42 — Discoverability, Deep-Link History & Accessibility', () => {
  it('preserves #tab=sources&page=3 and #tab=sources&tier=primary&page=2 on cold load', async () => {
    window.history.replaceState(null, '', '#tab=sources&page=3');
    const { unmount } = render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText(/Page 3 of/i).length).toBeGreaterThan(0);
    });
    expect(window.location.hash).toContain('page=3');
    unmount();

    window.history.replaceState(null, '', '#tab=sources&tier=primary&page=2');
    render(<App />);

    await waitFor(() => {
      expect(screen.getAllByText(/Page 2 of/i).length).toBeGreaterThan(0);
    });
    expect(window.location.hash).toContain('tier=primary');
    expect(window.location.hash).toContain('page=2');
  });

  it('closes StoryReaderModal when clicking Inspect in Sources on a citation inside #private/962', async () => {
    const user = userEvent.setup();
    const storyId = LOCAL_STORY_SUMMARIES[0].id;
    window.history.replaceState(null, '', `#private/962?story=${storyId}`);
    render(<App />);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeTruthy();

    // Expand Archive sources <details> disclosure, then click Inspect in Sources
    const details = dialog.querySelector('details');
    expect(details).toBeTruthy();
    if (details) {
      details.open = true;
      fireEvent(details, new Event('toggle'));
    }

    const inspectBtns = await within(dialog).findAllByRole('button', {
      name: /Inspect .* in Sources/i,
    });
    await user.click(inspectBtns[0]);

    await waitFor(() => {
      expect(document.querySelectorAll('[aria-modal="true"]').length).toBe(0);
    });
    expect(window.location.hash).toContain('#private/962/sources');
    expect(window.location.hash).toContain('item=source-');
  });

  it('does not lock filters or search after item= deep links in ChecklistTab and ResidentsTab, and uses URL-controlled reset in GalleryView', async () => {
    const user = userEvent.setup();

    // ChecklistTab one-shot guard
    const { unmount: unmountChecklist } = render(
      <ChecklistTab focusedItemId="checklist-ir58" focusRequestNonce={1} />
    );
    const completedBtn = screen.getByRole('button', { name: /^Completed/i });
    await user.click(completedBtn);
    expect(completedBtn.getAttribute('aria-pressed')).toBe('true');

    const checklistSearch = screen.getByRole('searchbox');
    await user.type(checklistSearch, 'tithe');
    expect((checklistSearch as HTMLInputElement).value).toBe('tithe');
    unmountChecklist();

    // ResidentsTab one-shot guard
    const { unmount: unmountResidents } = render(
      <ResidentsTab focusedItemId="resident-No. 16-W. Callear" focusRequestNonce={1} />
    );
    const post1950Btn = screen.getByRole('button', { name: /^Post-1950s/i });
    await user.click(post1950Btn);
    expect(post1950Btn.getAttribute('aria-pressed')).toBe('true');
    unmountResidents();

    // GalleryView URL-controlled savedOnly reset on focus request
    const onSavedOnlyChange = vi.fn();
    render(
      <GalleryView
        onSelectImage={vi.fn()}
        savedOnly={true}
        onSavedOnlyChange={onSavedOnlyChange}
        initialQuery="caldon"
        focusRequestNonce={1}
      />
    );
    expect(onSavedOnlyChange).toHaveBeenCalledWith(false);
  });

  it('validates invalid_item in hashState.ts and strips unknown item= with route-notice-banner in App', async () => {
    const parsed = parseHashStateWithDiagnostics('#tab=sources&item=nonexistent-source-xyz', {
      validItemIds: new Set(['source-census_1911']),
    });
    expect(parsed.state.item).toBeNull();
    expect(parsed.diagnostics).toEqual([
      { kind: 'invalid_item', param: 'item', rawValue: 'nonexistent-source-xyz' },
    ]);

    window.history.replaceState(null, '', '#tab=sources&item=nonexistent-source-xyz');
    render(<App />);

    const banner = await screen.findByTestId('route-notice-banner');
    expect(banner.textContent).toContain('nonexistent-source-xyz');
    await waitFor(() => {
      expect(window.location.hash).not.toContain('item=');
    });
  });

  it('keeps Global Search View all parity across Map layers, Excluded Homonyms, Unverified Leads, and Terrace Central Passage', async () => {
    // Shared predicate parity for Map layers & plates
    const overlayHits =
      searchArchive('historic map overlay')
        .find((g) => g.providerId === 'map')
        ?.hits.filter((h) => h.historicLayerId) ?? [];
    const matchedOverlays = HISTORIC_OVERLAYS.filter((l) =>
      matchesHistoricOverlayQuery(l, normalizeQuery('historic map overlay'))
    );
    expect(matchedOverlays.length).toBe(overlayHits.length);
    expect(matchedOverlays.length).toBeGreaterThan(0);

    const wmsHits =
      searchArchive('geology wms')
        .find((g) => g.providerId === 'map')
        ?.hits.filter((h) => h.wmsLayerId) ?? [];
    const matchedWms = GEOLOGY_WMS_OVERLAYS.filter((l) =>
      matchesGeologyWmsQuery(l, normalizeQuery('geology wms'))
    );
    expect(matchedWms.length).toBe(wmsHits.length);
    expect(matchedWms.length).toBeGreaterThan(0);

    const aerialHits =
      searchArchive('britain from above')
        .find((g) => g.providerId === 'map')
        ?.hits.filter((h) => h.aerialViewId) ?? [];
    const matchedAerials = HISTORIC_AERIAL_VIEWS.filter((v) =>
      matchesHistoricAerialViewQuery(v, normalizeQuery('britain from above'))
    );
    expect(matchedAerials.length).toBe(aerialHits.length);
    expect(matchedAerials.length).toBeGreaterThan(0);

    const plateHits =
      searchArchive('local map plate')
        .find((g) => g.providerId === 'map')
        ?.hits.filter((h) => h.localPlateLayerId) ?? [];
    const matchedPlates = Object.values(LOCAL_MAP_PLATES).filter((p) =>
      matchesLocalMapPlateQuery(p, normalizeQuery('local map plate'))
    );
    expect(matchedPlates.length).toBe(plateHits.length);
    expect(matchedPlates.length).toBeGreaterThan(0);

    // Shared predicate parity for Excluded Homonyms ('false positive' matches all entries)
    const matchedHomonyms = EXCLUDED_HOMONYMS.filter((h) =>
      matchesExcludedHomonymQuery(h, normalizeQuery('false positive'))
    );
    expect(matchedHomonyms.length).toBe(EXCLUDED_HOMONYMS.length);

    // Central Passage predicate & TerraceTab rendering without EmptyFilterState
    expect(matchesCentralPassageQuery(normalizeQuery('central passage'))).toBe(true);
    const { unmount } = render(<TerraceTab initialQuery="central passage" />);
    expect(screen.queryByText(/No terrace bays match/i)).toBeNull();
    const passageEl = document.querySelector('[data-record-id="terrace-central-passage"]');
    expect(passageEl?.getAttribute('data-passage-matched')).toBe('true');
    unmount();

    // Global Search View all for 'false positive' routes to Checklist queue=homonyms
    const user = userEvent.setup();
    window.history.replaceState(null, '', '/#private/962');
    render(<App />);
    const searchInput = screen.getByRole('combobox', { name: /Search entire archive/i });
    await user.type(searchInput, 'false positive');
    const researchNotesToggle = await screen.findByRole('button', {
      name: /Include research notes/i,
    });
    await user.click(researchNotesToggle);
    const viewAllBtn = await screen.findByText(
      new RegExp(`View all ${EXCLUDED_HOMONYMS.length} matches in`, 'i')
    );
    await user.click(viewAllBtn);

    await waitFor(() => {
      expect(window.location.hash).toContain('#private/962/checklist');
      expect(window.location.hash).toContain('queue=homonyms');
      expect(window.location.hash).toContain('q=false+positive');
    });
  });

  it('uses replace for TerraceTab focusedItemId hydration and search auto-selection, and push for manual bay clicks', async () => {
    const onSelectHouse = vi.fn();
    const { rerender } = render(
      <TerraceTab
        selectedHouse="962"
        onSelectHouse={onSelectHouse}
        focusedItemId="terrace-bay-956"
        focusRequestNonce={1}
      />
    );

    expect(onSelectHouse).toHaveBeenCalledWith('956', { replace: true });
    onSelectHouse.mockClear();

    // Search auto-selection also uses replace: true
    rerender(
      <TerraceTab
        selectedHouse="956"
        onSelectHouse={onSelectHouse}
        focusedItemId={null}
        initialQuery="966"
      />
    );
    expect(onSelectHouse).toHaveBeenCalledWith('966', { replace: true });
    onSelectHouse.mockClear();

    // Manual bay click uses default push (no replace: true)
    const bay964 = screen.getAllByRole('button', { name: /964/i })[0];
    await act(async () => {
      fireEvent.click(bay964);
    });
    expect(onSelectHouse).toHaveBeenCalledWith('964', undefined);
  });
});
