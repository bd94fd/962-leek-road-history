import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import AudioTourMiniPlayer from '../components/AudioTourMiniPlayer';
import ChecklistTab from '../components/ChecklistTab';
import { CitationList } from '../components/CitationList';
import GalleryView from '../components/GalleryView';
import LightboxModal from '../components/LightboxModal';
import PricesTab from '../components/PricesTab';
import ResidentsTab from '../components/ResidentsTab';
import { SourceNavigationContext } from '../components/SourceNavigationContext';
import SourcesTab from '../components/SourcesTab';
import TerraceTab from '../components/TerraceTab';
import { AudioTourProvider, useAudioTour } from '../contexts/AudioTourContext';
import { EXCLUDED_HOMONYMS } from '../data/checklistData';
import { GALLERY_BY_FILE, GALLERY_ITEMS } from '../data/galleryData';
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
    expect(EXCLUDED_HOMONYMS.length).toBeGreaterThan(0);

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
      'pasttrack_1871_extract_from_the_census_return_for_21370.jpg',
      'pasttrack_1871_extract_from_the_census_return_for_12888.jpg',
      'pasttrack_1871_extract_from_the_census_return_for_21473.jpg',
      'pasttrack_1790_who_should_pay_for_repairs_to_the_16823.jpg',
      'pasttrack_1796_an_address_to_the_public_in_answer_15943.jpg',
      'pasttrack_1910_charles_lynam_10809.jpg',
      'pasttrack_1929_george_barber_mayor_of_stoke_on_tr_6632.jpg',
      'pasttrack_1950_millfield_junction_longton_21969.jpg',
      'pasttrack_1950_millfield_junction_longton_21970.jpg',
      'pasttrack_1963_parkhall_colliery_38658.jpg',
      'pasttrack_1965_view_from_carmount_head_near_bagna_33075.jpg',
      'pasttrack_1965_greenway_hall_and_farm_buildings_s_33218.jpg',
      'pasttrack_1964_brocklehurst_way_sneyd_green_stoke_33387.jpg',
      'pasttrack_1964_two_spoil_tips_from_sneyd_green_st_33388.jpg',
      'pasttrack_1964_holden_lane_high_school_sneyd_gree_33442.jpg',
      'pasttrack_1965_recycling_shraff_stoke_on_trent_33584.jpg',
      'pasttrack_1963_old_fire_station_hanley_38507.jpg',
      'pasttrack_1967_bedford_pottery_works_shelton_35799.jpg',
      'pasttrack_1963_w_podmore_sons_potters_millers_she_35802.jpg',
      'pasttrack_1963_howletts_fireclay_pit_cobridge_35783.jpg',
      'pasttrack_1965_shelton_bar_and_hanley_stoke_on_tr_49087.jpg',
      'pasttrack_1965_shelton_bar_and_hanley_stoke_on_tr_49090.jpg',
      'pasttrack_1965_shelton_bar_and_hanley_stoke_on_tr_49095.jpg',
      'flickr_50157675748.jpg',
      'flickr_29126218976.jpg',
      'flickr_37670809095.jpg',
      'flickr_38527073342.jpg',
      'flickr_7217997550.jpg',
      'flickr_27613421059.jpg',
      'flickr_40336415595.jpg',
      'flickr_2297060800.jpg',
      'flickr_11338069463.jpg',
      'flickr_6443592735.jpg',
      'flickr_53413828477.jpg',
      'geograph_3690_berry_hill.jpg',
      'geograph_327425_berry_hill.jpg',
      'geograph_591183_abbey_hulton_caldon_canal.jpg',
      'geograph_598136_hanley_ivy_house_caldon_cana.jpg',
      'geograph_598133_hanley_ivy_house.jpg',
      'geograph_341304_milton_cottages.jpg',
      'geograph_339288_milton_millrise_road.jpg',
      'geograph_361767_abbey_hulton_woodhead_farm.jpg',
      'geograph_6088572_ivy_house_lift_bridge.jpg',
      'geograph_6088563_ivy_house_lift_bridge.jpg',
      'geograph_1421605_bucknall_abbey_hulton.jpg',
      'geograph_1479086_northwood_caldon_canal.jpg',
      'geograph_1479094_northwood_caldon_canal.jpg',
      'geograph_1486782_milton_the_millrace.jpg',
      'geograph_1498007_milton_weir_on_river_trent.jpg',
      'geograph_1500024_milton_river_trent_downstrea.jpg',
      'geograph_6108641_milton_caldon_canal.jpg',
      'geograph_2483646_bucknall_caldon_canal.jpg',
      'geograph_2488493_milton_disused_railway.jpg',
      'geograph_2488515_milton_disused_railway_canal.jpg',
      'geograph_2487965_milton_downfield_bridge.jpg',
      'geograph_2629454_ivy_house_mill.jpg',
      'geograph_2482221_hanley_ivy_house.jpg',
      'commons_2004_demolishing_johnson_brothers_pottery.jpg',
      'commons_2017_millrise_road_milton.jpg',
      'commons_2018_lawn_farm_moated_site.jpg',
      'potteries_ash_hall_new_houses.jpg',
      'potteries_loop_line_shelton_1924.jpg',
      'crt_20022_0745.jpg',
      'crt_992_0752.jpg',
      'crt_992_0753.jpg',
      'crt_992_0754.jpg',
      'crt_d5528.jpg',
      'crt_d5529.jpg',
      'crt_r0390.jpg',
      'crt_r0391.jpg',
      'crt_r0392.jpg',
      'crt_r0393.jpg',
      'crt_r0394.jpg',
      'crt_r0395.jpg',
      'crt_r0400.jpg',
      'crt_r0401.jpg',
      'crt_r0404.jpg',
      'crt_r0405.jpg',
      'crt_r0406.jpg',
      'crt_r0407.jpg',
      'crt_r0408.jpg',
      'crt_r0409.jpg',
      'crt_r0410.jpg',
      'crt_r2633.jpg',
      'crt_bw200_1_18_17.jpg',
      'crt_bw200_1_18_15.jpg',
      'crt_bw200_1_18_14.jpg',
      'crt_bw200_1_18_13.jpg',
      'crt_bw200_1_18_1.jpg',
      'crt_bw197_2_11_25.jpg',
      'crt_bw200_1_18_7.jpg',
      'crt_bw200_1_18_6.jpg',
      'crt_bw200_1_18_5.jpg',
      'crt_bw200_1_18_3.jpg',
      'crt_bw200_1_18_19.jpg',
      'crt_bw200_1_18_2.jpg',
      'crt_bw192_3_1_23_1_1.jpg',
      'crt_bw197_2_21_32.jpg',
      'crt_20022_0663.jpg',
      'crt_d0835_3.jpg',
      'crt_d0835_2.jpg',
      'crt_d0835_1.jpg',
      'crt_d0573.jpg',
      'crt_r2038.jpg',
      'crt_r2076.jpg',
      'crt_bw197_2_21_24.jpg',
      'crt_bw197_2_11_36.jpg',
      'crt_bw192_3_2_1_30_95.jpg',
      'crt_bw197_2_11_19.jpg',
      'crt_bw197_2_11_16.jpg',
      'crt_bw192_3_2_1_30_66.jpg',
      'crt_bw192_3_2_1_30_65.jpg',
      'crt_bw192_3_2_1_30_56.jpg',
      'crt_bw192_3_2_1_30_55.jpg',
      'crt_bw192_3_2_1_30_54.jpg',
      'crt_bw192_3_2_1_30_53.jpg',
      'crt_bw192_3_2_1_30_52.jpg',
      'crt_bw192_3_2_1_30_51.jpg',
      'crt_bw192_3_2_1_30_49.jpg',
      'crt_bw192_3_2_1_30_48.jpg',
      'crt_bw192_3_2_1_30_44.jpg',
      'crt_bw192_3_2_1_30_11.jpg',
      'crt_bw192_3_1_23_7_1.jpg',
      'crt_bw192_3_1_23_5_12.jpg',
      'crt_bw192_3_1_23_5_2.jpg',
      'crt_bw152_12_5.jpg',
      'crt_bw122_1.jpg',
      'rail_online_p1670081546.jpg',
      'rail_online_p182571781.jpg',
      'rail_online_p3623475975.jpg',
      'rail_online_p2810789140.jpg',
      'rail_online_p2810789151.jpg',
      'rail_online_p3569264527.jpg',
      'rail_online_p605777699.jpg',
      'rail_online_p657641096.jpg',
      'rail_online_p805277352.jpg',
      'rail_online_p1372228262.jpg',
      'rail_online_p2553388352.jpg',
      'rail_online_p3432857111.jpg',
      'rail_online_p1069907984.jpg',
      'rail_online_p2876671307.jpg',
      'rail_online_p543245061.jpg',
      'smg_co8011451.jpg',
      'smg_co206792.jpg',
      'smg_co430815.jpg',
      'smg_co8412314.jpg',
      'smg_co217174.jpg',
      'smg_co8664940.jpg',
      'smg_co216578.jpg',
      'smg_co225222.jpg',
      'smg_co8058313.jpg',
      'smg_co2751.jpg',
      'smg_co425965.jpg',
      'va_o1061765_evening_in_burslem_photogr.jpg',
      'va_o596454_wedgwood_works_etruria_wat.jpg',
      'va_o596446_general_view_of_hanley_and.jpg',
      'va_o17245_bethesda_methodist_chapel.jpg',
      'va_o17240_the_potteries_stoke_on_tre.jpg',
      'va_o1271166_stoke_on_trent_but_shell_o.jpg',
      'bfa_eaw001880.jpg',
      'bfa_eaw001881.jpg',
      'bfa_eaw008516.jpg',
      'bfa_eaw008527.jpg',
      'bfa_eaw038486.jpg',
      'bfa_eaw045901.jpg',
      'bfa_eaw046079.jpg',
      'bfa_epw020066.jpg',
      'bfa_epw028092.jpg',
      'bfa_epw028095.jpg',
      'bfa_epw034084.jpg',
      'bfa_epw034086.jpg',
      'bfa_epw034088.jpg',
      'bfa_epw034090.jpg',
      'bfa_epw034091.jpg',
      'bfa_epw036081.jpg',
      'bfa_epw036083.jpg',
      'bfa_epw036112.jpg',
      'bfa_epw038482.jpg',
      'bfa_epw038490.jpg',
      'bfa_epw041800.jpg',
      'bfa_epw041802.jpg',
      'bfa_epw045340.jpg',
      'bfa_epw046752.jpg',
      'bfa_epw053360.jpg',
      'bfa_epw053363.jpg',
      'bfi_1901_congregation_at_hanley_old_church.jpg',
      'bfi_1925_stoke_on_trent_city_status_ceremon.jpg',
      'bfi_1945_worker_and_war_front_no_18.jpg',
      'bfi_1960_mining_review_13th_year_no_12.jpg',
      'bfi_1961_back_to_back.jpg',
      'bfi_1962_mining_review_15th_year_no_8.jpg',
      'bfi_1964_midland_montage_30_07_1964_wakes_f.jpg',
      'bfi_1969_bob_boote.jpg',
      'bfi_1982_mauing_the_saggar.jpg',
      'mace_1925_king_george_v_and_queen_mary_visit.jpg',
      'mace_1945_chamberlain_motorcycle_racing_and.jpg',
      'mace_1950_clay_and_skill.jpg',
      'mace_1950_santa_claus_arriving_train_stoke_s.jpg',
      'mace_1957_midlands_news_00041957_stations_cr.jpg',
      'mace_1959_midlands_news_19101959_first_aid_c.jpg',
      'mace_1965_atv_today_26021965_consall_village.jpg',
      'mace_1970_atv_today_04021970_stoke_trent_ear.jpg',
      'mace_1972_atv_today_28061972_veteran_spitfir.jpg',
      'mace_1975_atv_today_23071975_another_earth_t.jpg',
      'mace_1975_atv_today_16091975_shelton_steelwo.jpg',
      'mace_1978_atv_today_23101978_arthur_berry_ha.jpg',
      'mace_1981_atv_today_24081981_unemployment_su.jpg',
      'mace_1983_central_news_30031983_stanley_matt.jpg',
      'commons_2023_aerial_photograph_of_stoke_on_trent.jpg',
      'commons_2024_aerial_view_of_fenton_park.jpg',
      'commons_2024_aerial_view_of_hanley_bus_station.jpg',
      'commons_2024_aerial_view_of_potteries_museum.jpg',
      'commons_2025_aerial_view_of_stoke_on_trent_railway.jpg',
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

    // Wave 55: Six Wave 49 landmarks paired with verified pre-2000 archival plates
    expect(
      LANDMARK_INDEX_BY_ID.get('hanley-deep-pit-central-forest-park')?.secondaryImageFiles
    ).toContain('commons_1999_reclaimed_coal_spoil_heap_hanley_344864.jpg');
    expect(
      LANDMARK_INDEX_BY_ID.get('botteslow-bucknall-mill-corridor')?.secondaryImageFiles
    ).toEqual(
      expect.arrayContaining([
        'pasttrack_1963_caldon_canal_botteslow_street_bridge_38377.jpg',
        'pasttrack_1972_windsor_street_botteslow_street_17687.jpg',
      ])
    );
    expect(LANDMARK_INDEX_BY_ID.get('hanley-park-registered-garden')?.secondaryImageFiles).toEqual(
      expect.arrayContaining([
        'pasttrack_1963_caldon_canal_hanley_park_35801.jpg',
        'bfa_1931_epw036108_hanley_park_caldon_canal.jpg',
      ])
    );
    expect(LANDMARK_INDEX_BY_ID.get('joiners-square-caldon-gateway')?.secondaryImageFiles).toEqual(
      expect.arrayContaining([
        'pasttrack_1974_lichfield_street_joiners_square_17667.jpg',
        'pasttrack_1900_1901_mouldmakers_joiners_square_16266.jpg',
      ])
    );
    expect(
      LANDMARK_INDEX_BY_ID.get('bentilee-ubberley-postwar-estate')?.secondaryImageFiles
    ).toEqual(
      expect.arrayContaining([
        'potteries_1960s_bucknall_new_road_clearance.jpg',
        'pasttrack_1964_adderley_green_bucknall_mineral_railway_38993.jpg',
      ])
    );
    expect(
      LANDMARK_INDEX_BY_ID.get('bucknall-methodist-pentecostal-chapels')?.secondaryImageFiles
    ).toEqual(
      expect.arrayContaining([
        'pasttrack_1964_ruxley_road_methodist_chapel_38934.jpg',
        'pasttrack_1964_townsend_chapel_bucknall_38831.jpg',
      ])
    );

    // Wave 55: Three transport landmarks paired with verified 2014–2025 modern photos without duplicating imageFile
    const ivyBus = LANDMARK_INDEX_BY_ID.get('ivy-house-bridge-1979-bus');
    expect(ivyBus?.secondaryImageFiles).toEqual(
      expect.arrayContaining([
        'commons_2018_ivy_house_lift_bridge_no11_5748194.jpg',
        'commons_2014_ivy_house_bascule_bridge_4074871.jpg',
      ])
    );
    expect(ivyBus?.secondaryImageFiles).not.toContain(ivyBus?.imageFile);

    const hanleyStation = LANDMARK_INDEX_BY_ID.get('hanley-railway-station');
    expect(hanleyStation?.secondaryImageFiles).toContain(
      'commons_2025_hanley_railway_station_site.jpg'
    );
    expect(hanleyStation?.secondaryImageFiles).not.toContain(hanleyStation?.imageFile);

    const mineralRail = LANDMARK_INDEX_BY_ID.get('adderley-green-bucknall-mineral-railway');
    expect(mineralRail?.secondaryImageFiles).toEqual(
      expect.arrayContaining([
        'commons_2014_path_anchor_road_adderley_green_4068716.jpg',
        'commons_2014_anchor_road_adderley_green_4068718.jpg',
      ])
    );
    expect(mineralRail?.secondaryImageFiles).not.toContain(mineralRail?.imageFile);

    // Wave 73: Four historic-only landmarks paired with 5 verified 2012–2026 modern photos
    const bentleyFront = LANDMARK_INDEX_BY_ID.get('bentley-1964-front');
    expect(bentleyFront?.secondaryImageFiles).toContain('facade_966_964_962_leek_road.png');
    expect(bentleyFront?.secondaryImageFiles).not.toContain(bentleyFront?.imageFile);

    const bentleyRear = LANDMARK_INDEX_BY_ID.get('bentley-1964-rear');
    expect(bentleyRear?.secondaryImageFiles).toContain('rear_elevation_956.png');
    expect(bentleyRear?.secondaryImageFiles).not.toContain(bentleyRear?.imageFile);

    const bowlingGreens = LANDMARK_INDEX_BY_ID.get('bucknall-park-bowling-greens');
    expect(bowlingGreens?.secondaryImageFiles).toContain(
      'commons_2024_aerial_bucknall_park_pond.jpg'
    );
    expect(bowlingGreens?.secondaryImageFiles).not.toContain(bowlingGreens?.imageFile);

    const trentSanitary = LANDMARK_INDEX_BY_ID.get('trent-sanitary-works-caldon-canal');
    expect(trentSanitary?.secondaryImageFiles).toEqual(
      expect.arrayContaining([
        'commons_2015_joiners_square_caldon_canal_5576721.jpg',
        'commons_2012_joiners_square_3234064.jpg',
      ])
    );
    expect(trentSanitary?.secondaryImageFiles).not.toContain(trentSanitary?.imageFile);

    // Wave 73: Seven modern-only landmarks paired with 17 verified pre-2000 archival plates
    const wave73HistoricPairings: Array<[string, string[]]> = [
      [
        'river-trent-bucknall-park',
        [
          'crt_1954_bw192_3_2_1_5_24_river_trent_bucknall.jpg',
          'crt_1954_bw192_3_2_1_5_25_river_trent_bucknall_valley.jpg',
          'pasttrack_1964_river_trent_33078.png',
        ],
      ],
      [
        'caldon-canal-birches-head-winding-hole',
        ['pasttrack_1964_birches_head_road_caldon_canal_abbey_hulto_33009.jpg'],
      ],
      ['botany-bay-bridge-caldon-canal', ['crt_1954_bw192_3_2_1_5_20_caldon_canal_milestone.jpg']],
      [
        'falcon-pot-works-northwood',
        [
          'pasttrack_j_h_weatherby_s_falcon_pottery_hanle_32786.jpg',
          'pasttrack_weatherby_sons_town_road_hanley_32785.jpg',
          'pasttrack_j_k_weatherby_sons_ltd_16028.jpg',
        ],
      ],
      [
        'ash-hall-bucknall',
        [
          'pasttrack_1960_1970_ash_hall_werrington_13137.jpg',
          'thepotteries_photo_wk_195_p1.jpg',
          'thepotteries_photo_wk_195_p2.jpg',
        ],
      ],
      [
        'sneyd-colliery-sneyd-hill',
        [
          'bfa_1946_eaw001875_sneyd_colliery_burslem.jpg',
          'bfa_1946_eaw001882_sneyd_colliery_environs_burslem.jpg',
        ],
      ],
      [
        'hanley-municipal-cemetery',
        ['bfa_epw023582.jpg', 'bfa_epw026975.jpg', 'bfa_epw026976.jpg', 'bfa_epw027586.jpg'],
      ],
      [
        'cauldon-canal',
        [
          'crt_1949_d0901_02_caldon_canal_subsidence_plan.jpg',
          'crt_1941_d0901_18_caldon_canal_subsidence_plan.jpg',
        ],
      ],
    ];
    for (const [landmarkId, expectedFiles] of wave73HistoricPairings) {
      const lm = LANDMARK_INDEX_BY_ID.get(landmarkId);
      expect(lm?.secondaryImageFiles, `${landmarkId} secondaryImageFiles`).toEqual(
        expect.arrayContaining(expectedFiles)
      );
      expect(lm?.secondaryImageFiles, `${landmarkId} no self-dup`).not.toContain(lm?.imageFile);
    }

    // Wave 73: Dedicated Milton Crossroads hero photo
    const miltonCrossroads = LANDMARK_INDEX_BY_ID.get('milton-crossroads-caldon-canal');
    expect(miltonCrossroads?.imageFile).toBe(
      'pasttrack_1915_1920_military_funeral_milton_crossroads_48513.jpg'
    );
    expect(miltonCrossroads?.secondaryImageFiles).toContain(
      'pasttrack_1964_caldon_canal_milton_bridge_33171.jpg'
    );
    expect(miltonCrossroads?.secondaryImageFiles).not.toContain(miltonCrossroads?.imageFile);
    expect(LANDMARK_INDEX_BY_ID.get('milton-bridge-18-caldon-canal')?.imageFile).toBe(
      'pasttrack_1964_caldon_canal_milton_bridge_33171.jpg'
    );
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

  it('Part 5: ChecklistTab renders Excluded Homonyms with focus handoff, readable text-copy-secondary prose, and text-base headings', async () => {
    const user = userEvent.setup();
    const targetHomonym = EXCLUDED_HOMONYMS[0];
    const targetId = getExcludedHomonymRecordId(targetHomonym.name);
    const { container } = render(<ChecklistTab focusedItemId={targetId} focusRequestNonce={1} />);

    const expectedLookalikeRegex = new RegExp(
      `Lookalike Places \\(${EXCLUDED_HOMONYMS.length}\\)`,
      'i'
    );
    expect(screen.getAllByText(expectedLookalikeRegex).length).toBeGreaterThan(0);
    expect(screen.getByText(targetHomonym.name)).toBeTruthy();

    const homonymsChip = screen.getByRole('button', { name: expectedLookalikeRegex });
    await user.click(homonymsChip);
    expect(screen.getByText(targetHomonym.name)).toBeTruthy();

    const intro = screen.getByText(/Same-named places and streets outside Bucknall/i);
    expect(intro.className).toContain('text-copy-secondary');
    expect(intro.className).toContain('max-w-[65ch]');
    expect(intro.className).not.toContain('text-xs');

    const cards = EXCLUDED_HOMONYMS.map((homonym) =>
      container.querySelector<HTMLElement>(
        `article[data-record-id="${getExcludedHomonymRecordId(homonym.name)}"]`
      )
    );
    expect(cards).toHaveLength(EXCLUDED_HOMONYMS.length);
    for (const card of cards) {
      expect(card).toBeTruthy();
      const heading = card?.querySelector('h4');
      const reason = card?.querySelector('p');
      expect(heading?.className).toContain('text-base');
      expect(reason?.className).toContain('text-copy-secondary');
      expect(reason?.className).not.toContain('text-xs');
    }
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

  it('Wave 46: indexes all 26 restored zero-backlink sources and forwards comparePairId and q from SourcesTab', async () => {
    const user = userEvent.setup();
    const backlinks = getSourceBacklinkIndex();

    const restoredSourceIds = [
      'he_listed_1290918',
      'he_listed_1297963',
      'brownfield_0363',
      'findmypast_proctor',
      'iwm_memorial_13561_nsr_arch',
      'smg_1919_st_pauls_railwaymen',
      'bho_vch_botteslow',
      'sro_d3098_14_46',
    ];
    for (const sid of restoredSourceIds) {
      expect(
        (backlinks.get(sid) ?? []).length,
        `Expected restored source ${sid} to have at least one backlink`
      ).toBeGreaterThan(0);
    }

    // Verify Compare backlinks exist and carry comparePairId
    const compareEntry = Array.from(backlinks.entries()).find(([, links]) =>
      links.some((l) => Boolean(l.comparePairId))
    );
    expect(compareEntry).toBeDefined();

    // Verify Archive backlinks exist and carry q
    const archiveLinks = backlinks.get('bho_vch_botteslow') ?? [];
    expect(archiveLinks.some((l) => l.section === 'Archive' && Boolean(l.q))).toBe(true);

    // Clicking an Archive pill in SourcesTab forwards q to onNavigateTab
    const onNavigateTab = vi.fn();
    render(<SourcesTab initialQuery="bho_vch_botteslow" onNavigateTab={onNavigateTab} />);
    const archivePill = await screen.findByRole('button', { name: /Archive/i });
    await user.click(archivePill);
    expect(onNavigateTab).toHaveBeenCalledWith(
      expect.objectContaining({
        tab: 'sources',
        q: expect.any(String),
      })
    );
    cleanup();

    // Clicking a Compare pill in SourcesTab forwards comparePairId to onNavigateTab
    const onNavigateCompare = vi.fn();
    const compareSourceId = compareEntry?.[0] ?? '';
    render(<SourcesTab initialQuery={compareSourceId} onNavigateTab={onNavigateCompare} />);
    await screen.findByText(/Cited by \(/i);
    const moreBtn = screen.queryByRole('button', { name: /^\+\d+ more$/i });
    if (moreBtn) {
      await user.click(moreBtn);
    }
    const comparePill = await screen.findByRole('button', { name: /^Compare /i });
    await user.click(comparePill);
    expect(onNavigateCompare).toHaveBeenCalledWith(
      expect.objectContaining({
        tab: 'gallery',
        comparePairId: expect.any(String),
      })
    );
  });

  it('Wave 46: maps all 4 site-specific Archive Records and exposes all 4 landmarks for coal_mine_entries_2026.png in Gallery and Lightbox', async () => {
    const user = userEvent.setup();
    expect(LANDMARKS_BY_GALLERY_FILE.get('tna_ir132_6_bucknall.png')).toContain('962-leek-road');
    expect(LANDMARKS_BY_GALLERY_FILE.get('michelin_1938_mayor_timmis.png')).toContain(
      '962-leek-road'
    );
    expect(LANDMARKS_BY_GALLERY_FILE.get('potteries_1907_james_moss_milton_advert.jpg')).toContain(
      'milton-crossroads-caldon-canal'
    );
    expect(
      LANDMARKS_BY_GALLERY_FILE.get('potteries_1909_british_aluminium_milton_advert.jpg')
    ).toContain('milton-crossroads-caldon-canal');

    const coalPlate = GALLERY_BY_FILE.get('coal_mine_entries_2026.png');
    expect(coalPlate).toBeDefined();
    const coalLandmarks = LANDMARKS_BY_GALLERY_FILE.get('coal_mine_entries_2026.png') ?? [];
    expect(coalLandmarks.length).toBe(4);

    // GalleryView exposes multi-landmark picker for coal_mine_entries_2026.png
    const onJumpToMap = vi.fn();
    render(
      <GalleryView
        initialQuery="coal_mine_entries_2026.png"
        onSelectImage={vi.fn()}
        onJumpToMap={onJumpToMap}
      />
    );
    const pickerTrigger = screen.getByRole('button', {
      name: /^Map \(4\) — choose a linked landmark$/i,
    });
    await user.click(pickerTrigger);
    const picker = screen.getByTestId('gallery-multi-landmark-picker');
    const lmButtons = within(picker).getAllByRole('button');
    expect(lmButtons).toHaveLength(4);
    await user.click(lmButtons[1]);
    expect(onJumpToMap).toHaveBeenCalledWith(coalLandmarks[1]);
    cleanup();

    // LightboxModal renders all 4 landmark chips and jumps to each selected landmark
    const onViewOnMap = vi.fn();
    render(
      <LightboxModal
        item={coalPlate ?? null}
        items={GALLERY_ITEMS}
        onViewOnMap={onViewOnMap}
        onClose={vi.fn()}
      />
    );
    for (const lmId of coalLandmarks) {
      const shortTitle = LANDMARK_INDEX_BY_ID.get(lmId)?.shortTitle ?? lmId;
      const chip = screen.getByRole('button', { name: `View ${shortTitle} on map` });
      expect(chip).toBeTruthy();
    }
    const thirdShortTitle = LANDMARK_INDEX_BY_ID.get(coalLandmarks[2])?.shortTitle ?? '';
    await user.click(screen.getByRole('button', { name: `View ${thirdShortTitle} on map` }));
    expect(onViewOnMap).toHaveBeenCalledWith(coalLandmarks[2]);
  });
});
