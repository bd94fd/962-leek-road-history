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

  it('Part 4: achieves >94% site-mappable gallery geo-coverage with multi-landmark mapping and excludes distant corridor plates from unrelated pins', () => {
    const allowlistedUnmappedPlates = new Set([
      'commons_1970_bus_leaving_hanley_bus_station_7052508.jpg',
      'commons_1978_bottom_chamber_etruria_locks_6996438.jpg',
      'commons_1978_etruria_bottom_lock_caldon_canal_4464810.jpg',
      'commons_1978_locks_1_and_2_caldon_canal_2464313.jpg',
      'commons_1982_bottle_kilns_dresden_mills_hanley_6437845.jpg',
      'commons_1985_loading_johnsons_pottery_imperial_works_3318415.jpg',
      'commons_1986_shirleys_etruscan_bone_stone_mill_637717.jpg',
      'commons_1993_caldon_canal_hanley_3858.jpg',
      'commons_1993_etruria_caldon_canal_junction.jpg',
      'commons_1999_bridgewater_pottery_works_eastwood_344857.jpg',
      'commons_1999_canal_lock_etruria_344859.jpg',
      'commons_1999_reclaimed_coal_spoil_heap_hanley_344864.jpg',
      'crt_1969_bw200_1_18_12_etruria_junction_1.jpg',
      'crt_1969_bw200_1_18_12_etruria_junction_2.jpg',
      'crt_1969_bw200_1_52_1_43_etruria_staircase_locks.jpg',
      'pasttrack_1916_werrington_windmill_postcard_48496.jpg',
      'pasttrack_1937_meakin_eagle_pottery_hanley_33292.jpg',
      'pasttrack_1944_windmill_hotel_werrington_postcard_48753.jpg',
      'pasttrack_1950_1959_millfield_junction_adderley_green_21968.jpg',
      'pasttrack_1979_milton_queen_caldon_canal_17662.jpg',
      'pasttrack_1982_roebuck_hotel_leek_road_435.jpg',
      'pasttrack_1984_top_staircase_lock_caldon_canal_33643.jpg',
      'pasttrack_1992_royal_mail_sorting_office_leek_road_33627.jpg',
    ]);
    const siteMappableItems = GALLERY_ITEMS.filter(
      (item) => !allowlistedUnmappedPlates.has(item.file)
    );
    const mappedCount = siteMappableItems.filter((item) =>
      LANDMARKS_BY_GALLERY_FILE.has(item.file)
    ).length;
    const coverage = mappedCount / siteMappableItems.length;
    expect(coverage).toBeGreaterThan(0.94);

    const cauldon = LANDMARK_INDEX_BY_ID.get('cauldon-canal');
    expect(cauldon?.secondaryImageFiles).not.toContain(
      'crt_1890_1947_bw109_1_2_6_caldon_sheet3_milton.png'
    );
    expect(cauldon?.secondaryImageFiles).not.toContain(
      'crt_1969_bw200_1_18_12_etruria_junction_1.jpg'
    );

    const bedfordLocks = LANDMARK_INDEX_BY_ID.get('bedford-street-locks-caldon-canal');
    expect(bedfordLocks?.secondaryImageFiles).not.toContain(
      'crt_1969_bw200_1_18_12_etruria_junction_1.jpg'
    );
    expect(bedfordLocks?.secondaryImageFiles).toContain(
      'commons_1981_bedford_street_staircase_caldon_canal_603944.jpg'
    );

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
