import { act, render, renderHook, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import GalleryView from '../components/GalleryView';
import LightboxModal from '../components/LightboxModal';
import SavedCollectionDrawer from '../components/SavedCollectionDrawer';
import SourcesTab from '../components/SourcesTab';
import archivalRecords from '../data/archivalRecords.json';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from '../data/galleryData';
import { SOURCES_COUNT } from '../data/landingData';
import { MAP_LANDMARKS } from '../data/mapData';
import { SOURCES } from '../data/sources';
import {
  buildCollectionExport,
  buildGalleryBibtex,
  buildGalleryCsv,
  buildGalleryJson,
  buildGalleryRis,
  buildSourcesBibtex,
  buildSourcesCsv,
  buildSourcesJson,
  buildSourcesRis,
} from '../utils/dataExport';
import {
  decodeCollectionParam,
  encodeCollectionParam,
  MAX_SHARED_COLLECTION_ITEMS,
  type SavedCollectionState,
  toggleSavedPlate,
  toggleSavedSource,
  useSavedCollection,
} from '../utils/savedCollection';
import { SAVED_COLLECTION_STORAGE_KEY } from '../utils/savedCollectionCount';

function readCollection(): SavedCollectionState {
  const { result, unmount } = renderHook(() => useSavedCollection());
  const snap = result.current.collection;
  unmount();
  return snap;
}

function clearCollection(): void {
  const { result, unmount } = renderHook(() => useSavedCollection());
  act(() => {
    result.current.clearAll();
  });
  unmount();
}

describe('Wave 31 — Saved Collections, Data Export, Gallery Map, Lightbox Siblings & Sync #9', () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearCollection();
  });

  describe('savedCollection store & shareable encoding', () => {
    it('persists plates, comparisons, and sources in localStorage and syncs across storage events', () => {
      const samplePlate = GALLERY_ITEMS[0].file;
      const samplePair = COMPARISON_PAIRS[0].id;
      const sampleSource = 'stoke_caldon_canal_caa_2012';

      const { result, unmount } = renderHook(() => useSavedCollection());
      act(() => {
        toggleSavedPlate(samplePlate);
        result.current.toggleComparison(samplePair);
        toggleSavedSource(sampleSource);
      });

      const snap = result.current.collection;
      expect(snap.plates).toEqual([samplePlate]);
      expect(snap.comparisons).toEqual([samplePair]);
      expect(snap.sources).toEqual([sampleSource]);

      const raw = window.localStorage.getItem(SAVED_COLLECTION_STORAGE_KEY);
      expect(raw).toBeTruthy();
      expect(JSON.parse(raw as string)).toEqual(snap);

      // Cross-tab storage event updates snapshot
      const externalPayload = JSON.stringify({
        plates: [GALLERY_ITEMS[1].file],
        comparisons: [],
        sources: [],
      });
      window.localStorage.setItem(SAVED_COLLECTION_STORAGE_KEY, externalPayload);
      act(() => {
        window.dispatchEvent(
          new StorageEvent('storage', {
            key: SAVED_COLLECTION_STORAGE_KEY,
            newValue: externalPayload,
          })
        );
      });
      expect(result.current.collection.plates).toEqual([GALLERY_ITEMS[1].file]);

      // Toggle off removes item
      act(() => {
        toggleSavedPlate(GALLERY_ITEMS[1].file);
      });
      expect(result.current.collection.plates).toEqual([]);
      unmount();
    });

    it('falls back to in-memory storage when localStorage throws', () => {
      const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('QuotaExceededError');
      });
      try {
        toggleSavedPlate(GALLERY_ITEMS[0].file);
        expect(readCollection().plates).toContain(GALLERY_ITEMS[0].file);
      } finally {
        setItemSpy.mockRestore();
      }
    });

    it('encodes and decodes shareable col params, filters unknown IDs, and enforces the 50-item cap', () => {
      const samplePlates = GALLERY_ITEMS.slice(0, 30).map((g) => g.file);
      const sampleComparisons = COMPARISON_PAIRS.slice(0, 15).map((c) => c.id);
      const sampleSources = Object.keys(SOURCES).slice(0, 15);

      const encoded = encodeCollectionParam({
        plates: samplePlates,
        comparisons: sampleComparisons,
        sources: sampleSources,
      });
      expect(encoded.includedCount).toBe(MAX_SHARED_COLLECTION_ITEMS);
      expect(encoded.totalCount).toBe(60);
      expect(encoded.truncated).toBe(true);

      const decoded = decodeCollectionParam(`${encoded.param},p:nonexistent.jpg,s:fake_id`, {
        validPlates: new Set(GALLERY_ITEMS.map((g) => g.file)),
        validComparisons: new Set(COMPARISON_PAIRS.map((c) => c.id)),
        validSources: new Set(Object.keys(SOURCES)),
      });
      expect(decoded.totalValid).toBe(MAX_SHARED_COLLECTION_ITEMS);
      expect(decoded.droppedCount).toBe(2);
      expect(decoded.collection.plates).not.toContain('nonexistent.jpg');
      expect(decoded.collection.sources).not.toContain('fake_id');
    });
  });

  describe('dataExport serializers (.bib, .ris, .csv, .json)', () => {
    it('exports sources and gallery items across all 4 formats and neutralizes CSV formula prefixes', () => {
      const hazardousSource = {
        ...SOURCES.stoke_caldon_canal_caa_2012,
        id: 'stoke_caldon_canal_caa_2012' as const,
        label: '=HYPERLINK("http://evil.example","Click")',
        repository: '+Admin',
        accessNote: '-formula @mention',
      };

      const csv = buildSourcesCsv([hazardousSource]);
      expect(csv).toContain("'=HYPERLINK");
      expect(csv).toContain("'+Admin");
      expect(csv).toContain("'-formula @mention");

      const bib = buildSourcesBibtex([SOURCES.stoke_caldon_canal_caa_2012]);
      expect(bib).toContain('@misc{src_stoke_caldon_canal_caa_2012');
      expect(bib).toContain('Caldon Canal Conservation Area Review');

      const ris = buildSourcesRis([SOURCES.stoke_caldon_canal_caa_2012]);
      expect(ris).toContain('TY  - MANSCPT');
      expect(ris).toContain('ER  -');

      const json = JSON.parse(buildSourcesJson([SOURCES.stoke_caldon_canal_caa_2012]));
      expect(json.count).toBe(1);
      expect(json.sources[0].id).toBe('stoke_caldon_canal_caa_2012');

      const samplePlate = GALLERY_ITEMS[0];
      expect(buildGalleryCsv([samplePlate])).toContain(samplePlate.file);
      expect(buildGalleryBibtex([samplePlate])).toContain('@misc{');
      expect(buildGalleryRis([samplePlate])).toContain('TY  - FIGURE');
      expect(JSON.parse(buildGalleryJson([samplePlate])).count).toBe(1);

      const mixedJson = JSON.parse(
        buildCollectionExport(
          {
            plates: [samplePlate],
            comparisons: [COMPARISON_PAIRS[0]],
            sources: [SOURCES.stoke_caldon_canal_caa_2012],
          },
          'json'
        )
      );
      expect(mixedJson.counts).toEqual({ total: 3, plates: 1, comparisons: 1, sources: 1 });
      expect(
        buildCollectionExport(
          {
            plates: [samplePlate],
            comparisons: [COMPARISON_PAIRS[0]],
            sources: [SOURCES.stoke_caldon_canal_caa_2012],
          },
          'bib'
        )
      ).toContain(COMPARISON_PAIRS[0].title);
    });
  });

  describe('GalleryView Map View, Saved only filter, Save button & ExportMenu', () => {
    it('switches to Map View, saves a plate, filters to Saved only, and renders ExportMenu', async () => {
      const user = userEvent.setup();
      const onViewModeChange = vi.fn();
      render(
        <GalleryView
          category="All"
          onCategoryChange={vi.fn()}
          onSelectImage={vi.fn()}
          viewMode="grid"
          onViewModeChange={onViewModeChange}
        />
      );

      // Map View pill exists alongside All Plates and Then & Now
      const mapViewBtn = screen.getByRole('button', { name: /^Map View$/i });
      await user.click(mapViewBtn);
      expect(onViewModeChange).toHaveBeenCalledWith('map');

      // Export menu trigger is present
      expect(screen.getByRole('button', { name: /Export/i })).toBeDefined();

      // Save first plate and toggle Saved only filter
      const firstSaveBtn = screen.getAllByRole('button', { name: /^Save /i })[0];
      await user.click(firstSaveBtn);
      expect(readCollection().plates.length).toBe(1);

      const savedOnlyBtn = screen.getByRole('button', { name: /Saved only/i });
      await user.click(savedOnlyBtn);
      expect(savedOnlyBtn.getAttribute('aria-pressed')).toBe('true');
      expect(screen.getByText(/1 of \d+ pictures/i)).toBeDefined();
    });
  });

  describe('LightboxModal sibling plate strip & Save action', () => {
    it('renders "More plates at this location" for multi-plate landmarks and navigates on click, while hiding it for unmapped plates', async () => {
      const user = userEvent.setup();
      const multiLandmark = MAP_LANDMARKS.find(
        (lm) =>
          lm.imageFile &&
          lm.secondaryImageFiles &&
          lm.secondaryImageFiles.length > 0 &&
          GALLERY_BY_FILE.has(lm.imageFile)
      );
      expect(multiLandmark).toBeDefined();
      const leadPlate = GALLERY_BY_FILE.get(multiLandmark?.imageFile as string);
      const siblingPlate = GALLERY_BY_FILE.get(multiLandmark?.secondaryImageFiles?.[0] as string);
      expect(leadPlate).toBeDefined();
      expect(siblingPlate).toBeDefined();

      const onNavigate = vi.fn();
      const { unmount } = render(
        <LightboxModal
          item={leadPlate as (typeof GALLERY_ITEMS)[number]}
          items={GALLERY_ITEMS}
          onNavigate={onNavigate}
          onClose={vi.fn()}
        />
      );

      const strip = screen.getByTestId('lightbox-sibling-strip');
      expect(strip.textContent).toContain('More photos at this location');

      // Click sibling button
      const siblingBtn = screen.getByRole('button', {
        name: new RegExp(
          (siblingPlate?.caption ?? '').slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
          'i'
        ),
      });
      await user.click(siblingBtn);
      expect(onNavigate).toHaveBeenCalledWith(siblingPlate);

      // Save button toggles saved state
      const saveButtons = screen.getAllByRole('button', { name: /^Save$/i });
      expect(saveButtons.length).toBeGreaterThanOrEqual(1);
      await user.click(saveButtons[0]);
      expect(readCollection().plates).toContain(leadPlate?.file);

      unmount();

      // Unmapped plate hides sibling strip
      const mappedFiles = new Set<string>();
      for (const lm of MAP_LANDMARKS) {
        if (lm.imageFile) mappedFiles.add(lm.imageFile);
        for (const sf of lm.secondaryImageFiles ?? []) mappedFiles.add(sf);
      }
      const unmappedPlate = GALLERY_ITEMS.find((g) => !mappedFiles.has(g.file));
      expect(unmappedPlate).toBeDefined();
      render(
        <LightboxModal
          item={unmappedPlate as (typeof GALLERY_ITEMS)[number]}
          items={GALLERY_ITEMS}
          onNavigate={vi.fn()}
          onClose={vi.fn()}
        />
      );
      expect(screen.queryByTestId('lightbox-sibling-strip')).toBeNull();
    });
  });

  describe('SourcesTab Save toggle, Saved only filter, and bulk ExportMenu', () => {
    it('saves a source, filters to Saved only, and exposes bulk ExportMenu', async () => {
      const user = userEvent.setup();
      render(<SourcesTab />);

      expect(screen.getByRole('button', { name: /Export/i })).toBeDefined();

      const saveButtons = screen.getAllByRole('button', { name: /^Save /i });
      expect(saveButtons.length).toBeGreaterThan(0);
      await user.click(saveButtons[0]);
      expect(readCollection().sources.length).toBe(1);

      const savedOnlyToggle = screen.getByRole('button', { name: /Saved only/i });
      await user.click(savedOnlyToggle);
      expect(savedOnlyToggle.getAttribute('aria-pressed')).toBe('true');
      expect(screen.getByText(/Showing 1–1 of 1 sources/i)).toBeDefined();
    });
  });

  describe('SavedCollectionDrawer shared preview, Merge/Replace, Copy citations & link', () => {
    it('previews incoming shared collection without overwriting localStorage until Merge or Replace is chosen', async () => {
      const user = userEvent.setup();
      const localPlate = GALLERY_ITEMS[0].file;
      const sharedPlate = GALLERY_ITEMS[1].file;
      const sharedSource = 'stoke_caldon_canal_caa_2012';

      const { result: storeHook, unmount: unmountStoreHook } = renderHook(() =>
        useSavedCollection()
      );
      act(() => {
        storeHook.current.replaceCollection({ plates: [localPlate], comparisons: [], sources: [] });
      });
      const encoded = encodeCollectionParam({
        plates: [sharedPlate],
        comparisons: [],
        sources: [sharedSource],
      });

      const onDismissSharedPreview = vi.fn();
      render(
        <SavedCollectionDrawer
          open={true}
          onClose={vi.fn()}
          sharedColParam={encoded.param}
          onDismissSharedPreview={onDismissSharedPreview}
          onJumpToPlate={vi.fn()}
          onJumpToComparison={vi.fn()}
          onJumpToSource={vi.fn()}
        />
      );

      // Shared preview banner appears, localStorage NOT overwritten yet
      expect(await screen.findByTestId('shared-collection-preview-banner')).toBeDefined();
      expect(storeHook.current.collection.plates).toEqual([localPlate]);

      // Click Merge into my collection
      await user.click(screen.getByRole('button', { name: /Merge into my collection/i }));
      expect(onDismissSharedPreview).toHaveBeenCalledTimes(1);
      expect(storeHook.current.collection.plates).toEqual([localPlate, sharedPlate]);
      expect(storeHook.current.collection.sources).toEqual([sharedSource]);

      // Verify merge helper deduplicates cleanly
      act(() => {
        storeHook.current.mergeCollection({ plates: [localPlate], comparisons: [], sources: [] });
      });
      expect(storeHook.current.collection.plates).toEqual([localPlate, sharedPlate]);
      unmountStoreHook();
    });
  });

  describe('Sync #9 corridor history integration', () => {
    it('registers stoke_caldon_canal_caa_2012, syncs SOURCES_COUNT=804, and adds both archival records', () => {
      const caa = SOURCES.stoke_caldon_canal_caa_2012;
      expect(caa).toBeDefined();
      expect(caa.sourceTier).toBe('official');
      expect(caa.url).toBe(
        'https://www.stoke.gov.uk/download/downloads/id/437/caldon_canal_conservation_area_appraisal.pdf'
      );
      expect(SOURCES_COUNT).toBeGreaterThanOrEqual(804);
      expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);

      const recordIds = new Set(archivalRecords.transcriptions.map((r) => r.id));
      expect(recordIds.has('rec-stoke-caldon-canal-caa-2012')).toBe(true);
      expect(recordIds.has('rec-pasttrack-38852-pool-house-farm-1964')).toBe(true);

      const abbeyLane = MAP_LANDMARKS.find((lm) => lm.id === 'abbey-lane-colliery-ground-1964');
      expect(abbeyLane?.sourceIds).toContain('pasttrack_38852');

      const birchesHead = MAP_LANDMARKS.find((lm) => lm.id === 'birches-head-st-matthew-corridor');
      expect(birchesHead?.sourceIds).toContain('stoke_caldon_canal_caa_2012');

      const foxley = MAP_LANDMARKS.find((lm) => lm.id === 'the-foxley-milton');
      expect(foxley?.sourceIds).toContain('stoke_caldon_canal_caa_2012');
    });
  });
});
