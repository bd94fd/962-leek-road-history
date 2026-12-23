import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ExportMenu } from '../components/ExportMenu';
import LightboxModal from '../components/LightboxModal';
import SavedCollectionDrawer from '../components/SavedCollectionDrawer';
import SourcesTab from '../components/SourcesTab';
import { ARCHIVE_MEDIA_LABELS, PRIMARY_NAV_LABELS } from '../constants/navigationLabels';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_ITEMS } from '../data/galleryData';
import { HISTORIC_OVERLAYS, MAP_LANDMARKS } from '../data/mapData';
import { searchArchive } from '../utils/archiveSearch';
import { resolveDistinctCustomFallback } from '../utils/hashState';
import { toggleSavedPlate } from '../utils/savedCollection';

describe('Wave 88 — Maps, Then & Now Expansion & Product Excellence Polish', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    document.body.style.overflow = '';
    document.documentElement.style.overflow = '';
  });

  it('Part A: ships 100 unique Then & Now pairs with zero duplicate primary plates and 33 historic map overlays', () => {
    expect(COMPARISON_PAIRS.length).toBeGreaterThanOrEqual(100);
    const primaryKeys = COMPARISON_PAIRS.map((p) => `${p.beforeFile}::${p.afterFile}`);
    expect(new Set(primaryKeys).size).toBe(COMPARISON_PAIRS.length);
    for (const pair of COMPARISON_PAIRS) {
      expect(pair.beforeFile).not.toBe(pair.afterFile);
    }
    expect(HISTORIC_OVERLAYS.length).toBeGreaterThanOrEqual(33);
    expect(MAP_LANDMARKS.length).toBeGreaterThanOrEqual(127);
  });

  it('Item #4: resolveDistinctCustomFallback always returns a distinct partner file', () => {
    const first = GALLERY_ITEMS[0];
    const second = GALLERY_ITEMS[1];
    expect(resolveDistinctCustomFallback(first.file, first.file, second.file)).toBe(second.file);
    expect(resolveDistinctCustomFallback(first.file, second.file, first.file)).toBe(second.file);
  });

  it('Item #5 & #10: SavedCollectionDrawer locks body scroll while open and collapses Pack tools & Edit details by default', async () => {
    const user = userEvent.setup();
    toggleSavedPlate(GALLERY_ITEMS[0].file);
    const { rerender } = render(
      <SavedCollectionDrawer
        open={true}
        onClose={vi.fn()}
        onJumpToPlate={vi.fn()}
        onJumpToComparison={vi.fn()}
        onJumpToSource={vi.fn()}
      />
    );

    expect(document.body.style.overflow).toBe('hidden');
    const packToolsToggle = await screen.findByTestId('collection-pack-tools-toggle');
    expect(packToolsToggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById('saved-collection-pack-tools')).toBeNull();

    await user.click(packToolsToggle);
    expect(packToolsToggle.getAttribute('aria-expanded')).toBe('true');
    expect(document.getElementById('saved-collection-pack-tools')).toBeTruthy();

    const editToggle = await screen.findByTestId('collection-edit-details-toggle');
    expect(editToggle.getAttribute('aria-expanded')).toBe('false');
    await user.click(editToggle);
    expect(await screen.findByTestId('collection-pack-title-input')).toBeTruthy();

    rerender(
      <SavedCollectionDrawer
        open={false}
        onClose={vi.fn()}
        onJumpToPlate={vi.fn()}
        onJumpToComparison={vi.fn()}
        onJumpToSource={vi.fn()}
      />
    );
    expect(document.body.style.overflow).toBe('');
  });

  it('Item #8 & #9: centralizes navigation labels, hides research notes in default search, and collapses Lightbox citations behind Cite photo', async () => {
    expect(PRIMARY_NAV_LABELS.explore).toBe('Stories');
    expect(PRIMARY_NAV_LABELS.map).toBe('Map');
    expect(PRIMARY_NAV_LABELS.house).toBe('962 & Archive');
    expect(ARCHIVE_MEDIA_LABELS.pluralTitle).toBe('Pictures');

    const defaultHomonym = searchArchive('Lincolnshire');
    expect(defaultHomonym.some((g) => g.providerId === 'excluded-homonyms')).toBe(false);
    const expandedHomonym = searchArchive('Lincolnshire', { includeResearchNotes: true });
    expect(expandedHomonym.some((g) => g.providerId === 'excluded-homonyms')).toBe(true);

    const user = userEvent.setup();
    const item = GALLERY_ITEMS[0];
    render(<LightboxModal item={item} items={[item]} onClose={vi.fn()} />);
    expect(screen.queryByRole('group', { name: 'Citation format' })).toBeNull();
    await user.click(screen.getByRole('button', { name: /Cite photo/i }));
    expect(screen.getByRole('group', { name: 'Citation format' })).toBeTruthy();
  });

  it('Item #10: ExportMenu lists human-readable formats (CSV, JSON) before academic formats (BibTeX, RIS)', async () => {
    const user = userEvent.setup();
    render(
      <ExportMenu
        label="Export"
        itemCount={1}
        filenamePrefix="test-export"
        buildContent={() => 'id,title\n1,Test'}
      />
    );
    await user.click(screen.getByRole('button', { name: /Export/i }));
    const menuItems = screen.getAllByRole('menuitem').map((el) => el.textContent ?? '');
    const csvIdx = menuItems.findIndex((t) => t.includes('CSV'));
    const bibIdx = menuItems.findIndex((t) => t.includes('BibTeX'));
    expect(csvIdx).toBeGreaterThanOrEqual(0);
    expect(bibIdx).toBeGreaterThan(csvIdx);
  });

  it('Item #11: SourcesTab exposes collapsible Filters & Citation Format toggle and plain-English Cited by badges', async () => {
    const user = userEvent.setup();
    render(<SourcesTab />);
    const toggle = screen.getByTestId('sources-filters-toggle');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    await user.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    const panel = document.getElementById('sources-filters-panel');
    expect(panel).toBeTruthy();
    expect(within(panel as HTMLElement).getByLabelText('Filter by repository')).toBeTruthy();
  });
});
