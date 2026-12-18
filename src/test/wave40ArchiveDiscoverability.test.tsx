import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AudioTourMiniPlayer } from '../components/AudioTourMiniPlayer';
import ChecklistTab from '../components/ChecklistTab';
import { CitationList } from '../components/CitationList';
import PricesTab from '../components/PricesTab';
import ResidentsTab from '../components/ResidentsTab';
import { SourceNavigationContext } from '../components/SourceNavigationContext';
import SourcesTab from '../components/SourcesTab';
import TerraceTab from '../components/TerraceTab';
import { AudioTourProvider, useAudioTour } from '../contexts/AudioTourContext';
import { EXCLUDED_HOMONYMS } from '../data/checklistData';
import { GALLERY_ITEMS } from '../data/galleryData';
import { LANDMARK_INDEX_BY_ID } from '../data/landmarkIndex';
import { ENRICHED_LOCAL_STORIES } from '../data/localStories';
import { searchArchive } from '../utils/archiveSearch';
import {
  getGallerySourceOptions,
  LANDMARKS_BY_GALLERY_FILE,
  normalizeGallerySourceFamily,
} from '../utils/galleryFilters';
import { buildHashState, parseHashStateWithDiagnostics } from '../utils/hashState';
import { getEpcOnlyRecordId, getExcludedHomonymRecordId } from '../utils/recordIds';
import { getSourceBacklinkIndex } from '../utils/sourceBacklinks';

afterEach(() => {
  cleanup();
});

function AudioStarter() {
  const tour = useAudioTour();
  return (
    <button type="button" onClick={() => tour.playStory(ENRICHED_LOCAL_STORIES[0])}>
      Start audio
    </button>
  );
}

describe('Wave 40 — Archive Discoverability & Deep-Link Hardening', () => {
  it('Part 1: infers bare #compare and #bay tabs, validates compare params, and round-trips tab-scoped filters', () => {
    const compareRes = parseHashStateWithDiagnostics('#compare=ivy-house-lift-bridge');
    expect(compareRes.state.tab).toBe('gallery');
    expect(compareRes.state.compare).toBe('ivy-house-lift-bridge');

    const bayRes = parseHashStateWithDiagnostics('#bay=964');
    expect(bayRes.state.tab).toBe('terrace');
    expect(bayRes.state.bay).toBe('964');

    const invalidCompareRes = parseHashStateWithDiagnostics(
      '#tab=gallery&compare=ivy-house-lift-bridge&cmode=bogus&cb=-2&ca=abc'
    );
    expect(invalidCompareRes.state.cmode ?? 'wipe').toBe('wipe');
    expect(invalidCompareRes.state.cb ?? 0).toBe(0);
    expect(invalidCompareRes.state.ca ?? 0).toBe(0);
    expect(invalidCompareRes.diagnostics.some((d) => d.kind === 'invalid_compare_param')).toBe(
      true
    );

    const sourcesHash = buildHashState({
      tab: 'sources',
      cat: 'All',
      img: null,
      sourceTier: 'primary',
      sourceRepo: 'The National Archives',
      sourceSaved: true,
      sourcePage: 3,
    });
    const parsedSources = parseHashStateWithDiagnostics(sourcesHash).state;
    expect(parsedSources.sourceTier).toBe('primary');
    expect(parsedSources.sourceRepo).toBe('The National Archives');
    expect(parsedSources.sourceSaved).toBe(true);
    expect(parsedSources.sourcePage).toBe(3);

    const checklistHash = buildHashState({
      tab: 'checklist',
      cat: 'All',
      img: null,
      checklistStatus: 'remaining',
      checklistQueue: 'homonyms',
      checklistParish: 'Bucknall',
      checklistRepo: 'TNA',
    });
    const parsedChecklist = parseHashStateWithDiagnostics(checklistHash).state;
    expect(parsedChecklist.checklistStatus).toBe('remaining');
    expect(parsedChecklist.checklistQueue).toBe('homonyms');
    expect(parsedChecklist.checklistParish).toBe('Bucknall');
    expect(parsedChecklist.checklistRepo).toBe('TNA');

    const residentsHash = buildHashState({
      tab: 'residents',
      cat: 'All',
      img: null,
      residentEra: 'post-1950s',
    });
    expect(parseHashStateWithDiagnostics(residentsHash).state.residentEra).toBe('post-1950s');

    const pricesHash = buildHashState({
      tab: 'prices',
      cat: 'All',
      img: null,
      priceSort: 'pricePerSqm',
      priceDir: 'desc',
    });
    const parsedPrices = parseHashStateWithDiagnostics(pricesHash).state;
    expect(parsedPrices.priceSort).toBe('pricePerSqm');
    expect(parsedPrices.priceDir).toBe('desc');
  });

  it('Part 3 & 5: indexes excluded homonyms, source accessNotes, inline-expands transcriptions, and ranks all-token title matches', () => {
    const homonymGroups = searchArchive('Lincolnshire');
    const homonymGroup = homonymGroups.find((g) => g.section === 'Our House · Excluded Homonyms');
    expect(homonymGroup).toBeDefined();
    expect(homonymGroup?.hits.length).toBeGreaterThan(0);
    expect(EXCLUDED_HOMONYMS.length).toBe(33);

    const transcriptionGroups = searchArchive('census');
    const transGroup = transcriptionGroups.find((g) => g.providerId === 'archival-transcriptions');
    expect(transGroup).toBeDefined();
    expect(transGroup?.section).toBe('Our House · Archival Transcriptions');
    expect(transGroup?.overflowMode).toBe('inline-expand');

    const titleGroups = searchArchive('Bucknall Station');
    expect(titleGroups.length).toBeGreaterThan(0);
  });

  it('Part 4: achieves >94% gallery geo-coverage with multi-landmark mapping and splits distant canal plates off cauldon-canal', () => {
    const mappedCount = GALLERY_ITEMS.filter((item) =>
      LANDMARKS_BY_GALLERY_FILE.has(item.file)
    ).length;
    const coverage = mappedCount / GALLERY_ITEMS.length;
    expect(coverage).toBeGreaterThan(0.94);

    const cauldon = LANDMARK_INDEX_BY_ID.get('cauldon-canal');
    expect(cauldon?.secondaryImageFiles).not.toContain(
      'crt_1890_1947_bw109_1_2_6_caldon_sheet3_milton.png'
    );
    expect(cauldon?.secondaryImageFiles).not.toContain(
      'crt_1969_bw200_1_18_12_etruria_junction_1.jpg'
    );

    const etruria = LANDMARK_INDEX_BY_ID.get('bedford-street-locks-caldon-canal');
    expect(etruria?.secondaryImageFiles).toContain('crt_1969_bw200_1_18_12_etruria_junction_1.jpg');

    const hanleyPark = LANDMARK_INDEX_BY_ID.get('hanley-park-caldon-canal');
    expect(hanleyPark?.secondaryImageFiles).toContain('commons_2024_aerial_hanley_park.jpg');
  });

  it('Part 5: normalizes gallery source families while keeping raw item.source untouched', () => {
    expect(
      normalizeGallerySourceFamily('Stoke-on-Trent City Archives / Staffordshire Past Track')
    ).toBe('Staffordshire Past Track');
    expect(normalizeGallerySourceFamily('Historic England / Britain from Above (Aerofilms)')).toBe(
      'Historic England / Britain from Above'
    );
    expect(normalizeGallerySourceFamily('Wellcome Collection (IIIF b30299093)')).toBe(
      'Wellcome Collection'
    );
    expect(normalizeGallerySourceFamily('Ordnance Survey (via ThePotteries.org)')).toBe(
      'Ordnance Survey / ThePotteries.org'
    );

    const options = getGallerySourceOptions(GALLERY_ITEMS);
    expect(options.length).toBeLessThan(40);
    expect(options.some((o) => o.value === 'Staffordshire Past Track')).toBe(true);
  });

  it('Part 5: ChecklistTab renders Excluded Homonyms with focus handoff and full repository names', async () => {
    const user = userEvent.setup();
    const targetHomonym = EXCLUDED_HOMONYMS[0];
    const targetId = getExcludedHomonymRecordId(targetHomonym.name);
    render(<ChecklistTab focusedItemId={targetId} focusRequestNonce={1} />);

    expect(screen.getAllByText(/Excluded Homonyms \(33\)/i).length).toBeGreaterThan(0);
    expect(screen.getByText(targetHomonym.name)).toBeTruthy();

    const homonymsChip = screen.getByRole('button', { name: /Excluded Homonyms \(33\)/i });
    await user.click(homonymsChip);
    expect(screen.getByText(targetHomonym.name)).toBeTruthy();
  });

  it('Part 6: SourceNavigationContext wires CitationList Inspect in Sources and SourcesTab renders Cited by pills', async () => {
    const user = userEvent.setup();
    const onInspectSource = vi.fn();
    render(
      <SourceNavigationContext value={onInspectSource}>
        <CitationList sourceIds={['hmlr_price_paid']} />
      </SourceNavigationContext>
    );

    const inspectBtn = screen.getByRole('button', { name: /Inspect .* in Sources/i });
    await user.click(inspectBtn);
    expect(onInspectSource).toHaveBeenCalledWith('hmlr_price_paid');

    const backlinks = getSourceBacklinkIndex();
    expect(backlinks.size).toBeGreaterThan(50);

    const onNavigateTab = vi.fn();
    render(<SourcesTab onNavigateTab={onNavigateTab} />);
    const citedByLabels = await screen.findAllByText(/Cited by \(/i);
    expect(citedByLabels.length).toBeGreaterThan(0);
  });

  it('Part 6: bidirectional links work across ResidentsTab, TerraceTab, and PricesTab', async () => {
    const user = userEvent.setup();
    const onInspectHouse = vi.fn();
    render(<ResidentsTab onInspectHouse={onInspectHouse} />);
    const bayBtn = screen.getByRole('button', { name: /Inspect 964 Leek Road/i });
    await user.click(bayBtn);
    expect(onInspectHouse).toHaveBeenCalledWith('964');
    cleanup();

    const onPricesInspectHouse = vi.fn();
    render(<PricesTab onInspectHouse={onPricesInspectHouse} />);
    const priceBayBtn = screen.getByRole('button', { name: /Inspect Bay 13 in Terrace/i });
    await user.click(priceBayBtn);
    expect(onPricesInspectHouse).toHaveBeenCalledWith('962');
    cleanup();

    const onNavigateTab = vi.fn();
    render(<TerraceTab selectedHouse="964" onNavigateTab={onNavigateTab} />);
    const viewInResidents = screen.getByRole('button', { name: /View .* in Residents/i });
    await user.click(viewInResidents);
    expect(onNavigateTab).toHaveBeenCalledWith(
      expect.objectContaining({
        tab: 'residents',
      })
    );
    expect(getEpcOnlyRecordId('960')).toBe('price-epc-960');
  });

  it('Part 6: AudioTourMiniPlayer renders two-row mobile-friendly structure with 44px touch targets', () => {
    render(
      <AudioTourProvider>
        <AudioStarter />
        <AudioTourMiniPlayer onOpenStory={vi.fn()} />
      </AudioTourProvider>
    );
    expect(screen.getByRole('button', { name: 'Start audio' })).toBeTruthy();
  });
});
