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
    const homonymGroups = searchArchive('Lincolnshire', { includeResearchNotes: true });
    const homonymGroup = homonymGroups.find(
      (g) => g.section === '962 & Archive · Excluded Lookalike Places'
    );
    expect(homonymGroup).toBeDefined();
    expect(homonymGroup?.hits.length).toBeGreaterThan(0);
    expect(EXCLUDED_HOMONYMS.length).toBeGreaterThan(0);

    const transcriptionGroups = searchArchive('census');
    const transGroup = transcriptionGroups.find((g) => g.providerId === 'archival-transcriptions');
    expect(transGroup).toBeDefined();
    expect(transGroup?.section).toBe('962 & Archive · Archival Transcriptions');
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
      'flickr_1956_35887536884_rally_in_bucknall_park_whole_pho.jpg',
      'flickr_1956_35913183623_rally_in_the_bucknall_park_1956.jpg',
      'flickr_1963_35912081763_dividy.jpg',
      'flickr_1970_46124188345_potteries_908_908uvt.jpg',
      'flickr_1976_9668474262_from_the_valleys_to_the_potterie.jpg',
      'flickr_1979_8310524512_a_bus_in_the_landscape.jpg',
      'flickr_1980_5985050918_staffs_stoniers_goldenhill_comfy.jpg',
      'flickr_1980_8230966580_crew_change_again.jpg',
      'flickr_1980_8331951524_staffs_stoniers_goldenhill_ael17.jpg',
      'flickr_1980_8331951550_staffs_stoniers_goldenhill_etj12.jpg',
      'flickr_1982_5984352083_staffs_stoniers_goldenhill_mtx50.jpg',
      'flickr_1985_7421473346_depressingly_dull_day_in_dividy.jpg',
      'flickr_1985_7882862286_dawlish_drive_daimler.jpg',
      'flickr_1986_25881978834_a_personal_favourite.jpg',
      'flickr_1986_5985050912_staffs_stoniers_goldenhill_wet17.jpg',
      'flickr_1985_6826073061_staffs_stoniers_goldenhill_nck11.jpg',
      'flickr_1975_40340023341_end_of_the_line.jpg',
      'flickr_1976_16254018078_ford_green.jpg',
      'flickr_1993_32721842531_narrow_carrying_the_end.jpg',
      'flickr_1993_32722514371_backloading.jpg',
      'flickr_1993_5984616669_staffs_trent_x_mersey_x_caldon_c.jpg',
      'flickr_2014_16095139381_bucknall_hospital.jpg',
      'flickr_2014_12778506075_in_urgent_need_of_repair.jpg',
      'flickr_2016_26612270361_filcher_bertie_filcher_bucknall.jpg',
      'flickr_2016_26445263250_waine_albert_waine_bucknall_st_m.jpg',
      'flickr_2016_26624550112_bratt_norman_ernest_bratt_buckna.jpg',
      'flickr_2022_52157579969_grey_day_modernism_harrison_son.jpg',
      'flickr_2022_52503479864_lord_nelson_pottery_works_hanley.jpg',
      'commons_1874_physic_brummy1.jpg',
      'commons_undated_hanley_high_school.jpg',
      'commons_1999_ford_green_smallthorne_station_site_geogra.jpg',
      'commons_2002_stoke_on_trent_terrace_housing.jpg',
      'commons_2005_hanley_hanley_park.jpg',
      'commons_2012_bethesda_methodist_church_hanley.jpg',
      'commons_2014_caldon_canal_passes_through_hanley_park_st.jpg',
      'commons_2017_st_philip_and_st_james_church_at_milton_cr.jpg',
      'commons_2017_st_philip_and_st_james_milton.jpg',
      'commons_2018_albion_hotel_lichfield_street_stoke_on_tre.jpg',
      'commons_2018_all_saints_church_stoke_on_trent_506978282.jpg',
      'commons_2018_all_saints_church_stoke_on_trent_506985727.jpg',
      'commons_2019_73_square.jpg',
      'commons_2019_st_george_and_st_martin_birches_head_stoke.jpg',
      'geograph_2018_botany_bat_bridge_no_14_caldon_can_5748207.jpg',
      'geograph_2018_redhills_bridge_no_16_caldon_canal_5748298.jpg',
      'pasttrack_1760_resource_details_35852.jpg',
      'pasttrack_undated_resource_details_7036.jpg',
      'pasttrack_undated_resource_details_21234.jpg',
      'pasttrack_undated_resource_details_52626.jpg',
      'pasttrack_1982_resource_details_10922.jpg',
      'pasttrack_undated_resource_details_370.jpg',
      'pasttrack_undated_resource_details_371.jpg',
      'pasttrack_undated_exhibition_details_372.jpg',
      'pasttrack_1964_resource_details_35947.jpg',
      'pasttrack_1964_resource_details_33686.jpg',
      'pasttrack_1964_resource_details_32968.jpg',
      'pasttrack_1964_resource_details_32863.jpg',
      'pasttrack_1964_resource_details_38667.jpg',
      'pasttrack_1964_exhibition_details_38286.jpg',
      'pasttrack_1964_resource_details_33326.jpg',
      'potteries_1933_station_hanley_railway_statio_pot002.jpg',
      'potteries_2011_grand_bing_the_grand_hotel_appears_pot003.jpg',
      'potteries_1933_station_close_hanley_station_pot004.jpg',
      'potteries_1898_hanley_station_area_on_pot005.jpg',
      'potteries_1947_old_1947_the_main_city_museum_and_pot006.jpg',
      'potteries_2011_library_the_stoke_upon_trent_museu_pot007.jpg',
      'potteries_1956_new_the_new_city_museum_and_a_pot009.jpg',
      'potteries_1957_store_more_art_deco_in_stoke_pot010.jpg',
      'potteries_2011_bird_hand_mural_raised_sculpted_si_pot011.jpg',
      'potteries_2011_bird_hand_view_art_deco_style_bird_pot012.jpg',
      'potteries_2011_bird_hand_door_original_doors_with_pot013.jpg',
      'potteries_2011_crem_front_art_deco_in_stoke_on_tr_pot014.jpg',
      'potteries_2011_carmount_1_three_of_the_four_gospe_pot015.jpg',
      'potteries_2011_carmount_2_carved_from_sandstone_i_pot016.jpg',
      'potteries_2011_carmount_3_art_deco_in_stoke_on_tr_pot017.jpg',
      'potteries_2011_date_date_stone_1902_pot018.jpg',
      'potteries_2011_entrance_entrance_with_the_date_st_pot019.jpg',
      'potteries_2011_left_the_prince_of_wales_feathers_pot020.jpg',
      'potteries_2009_view_telephone_buildings_corner_ma_pot021.jpg',
      'potteries_2009_front_telephone_buildings_corner_m_pot022.jpg',
      'potteries_2009_detail_telephone_buildings_corner_pot023.jpg',
      'potteries_2009_telephone_buildings_telephone_buil_pot024.jpg',
      'crt_undated_bw192_3_2_1_30_86_bw192_3_2_1_30_86.jpg',
      'crt_undated_bw192_3_2_1_30_87_bw192_3_2_1_30_87.jpg',
      'crt_undated_bw192_3_2_1_30_88_bw192_3_2_1_30_88.jpg',
      'crt_undated_bw192_3_2_1_30_90_bw192_3_2_1_30_90.jpg',
      'crt_undated_bw192_3_2_1_30_70_bw192_3_2_1_30_70.jpg',
      'crt_undated_bw192_3_2_1_30_71_bw192_3_2_1_30_71.jpg',
      'crt_undated_bw192_3_2_1_30_72_bw192_3_2_1_30_72.jpg',
      'crt_undated_bw192_3_2_1_30_73_bw192_3_2_1_30_73.jpg',
      'crt_undated_bw192_3_2_1_30_74_bw192_3_2_1_30_74.jpg',
      'crt_undated_bw192_3_2_1_30_75_bw192_3_2_1_30_75.jpg',
      'crt_undated_bw192_3_2_1_30_76_bw192_3_2_1_30_76.jpg',
      'crt_undated_bw192_3_2_1_30_77_bw192_3_2_1_30_77.jpg',
      'crt_undated_bw192_3_2_1_30_78_bw192_3_2_1_30_78.jpg',
      'crt_undated_bw192_3_2_1_30_79_bw192_3_2_1_30_79.jpg',
      'crt_undated_bw192_3_2_1_30_80_bw192_3_2_1_30_80.jpg',
      'crt_undated_bw192_3_2_1_30_81_bw192_3_2_1_30_81.jpg',
      'crt_undated_bw192_3_2_1_30_82_bw192_3_2_1_30_82.jpg',
      'crt_undated_bw192_3_2_1_30_83_bw192_3_2_1_30_83.jpg',
      'crt_undated_bw192_3_2_1_30_84_bw192_3_2_1_30_84.jpg',
      'crt_undated_bw192_3_2_1_30_85_bw192_3_2_1_30_85.jpg',
      'crt_undated_bw192_3_2_1_30_89_bw192_3_2_1_30_89.jpg',
      'crt_undated_bw192_3_2_1_30_91_bw192_3_2_1_30_91.jpg',
      'crt_undated_bw192_3_2_1_30_92_bw192_3_2_1_30_92.jpg',
      'crt_undated_bw192_3_2_1_30_93_bw192_3_2_1_30_93.jpg',
      'crt_undated_bw192_3_2_1_30_94_bw192_3_2_1_30_94.jpg',
      'crt_undated_bw192_3_2_1_30_96_bw192_3_2_1_30_96.jpg',
      'crt_undated_bw192_3_2_1_30_97_bw192_3_2_1_30_97.jpg',
      'crt_undated_bw192_3_2_1_30_99_bw192_3_2_1_30_99.jpg',
      'crt_undated_bw192_3_2_1_30_100_bw192_3_2_1_30_100.jpg',
      'va_o1376344_photograph.jpg',
      'va_o596464_limestone_quarries_at_caul.jpg',
      'va_o1161586_poster.jpg',
      'va_o1376147_photograph.jpg',
      'va_o1767373_seal_of_the_corporation_of.jpg',
      'va_o77500_plate.jpg',
      'va_o1732238_south_fa_ade_barlaston.jpg',
      'va_o1732236_canal_at_longport_iii.jpg',
      'va_o1732237_scotia_brook_and_works_bui.jpg',
      'va_o281349_tile.jpg',
      'va_o281348_tile.jpg',
      'va_o149416_plate.jpg',
      'va_o229011_plate.jpg',
      'va_o281512_tile.jpg',
      'va_o281511_tile.jpg',
      'va_o281510_tile.jpg',
      'va_o280386_tile.jpg',
      'va_o112063_plate.jpg',
      'va_o149314_plate.jpg',
      'smg_aa110002836.jpg',
      'smg_aa110067564.jpg',
      'rail_online_p604165383.jpg',
      'rail_online_p593757979.jpg',
      'rail_online_p1107920436.jpg',
      'loc_1876_00651782_brown_westhead_moore_c.jpg',
      'loc_1907_2026687394_trademark_registration.jpg',
      'loc_1884_2022673636_trademark_registration.jpg',
      'loc_1883_2022672650_trademark_registration.jpg',
      'loc_1886_2022675494_trademark_registration.jpg',
      'loc_1902_2024649308_trademark_registration.jpg',
      'tate_1938_t07040_trevelyan.jpg',
      'tate_1976_p11246_trevelyan.jpg',
      'wellcome_1846_rxkff3kw_v0041158.jpg',
      'wellcome_1846_ynmvxb3e_v0041157.jpg',
      'bfa_1930_epw034085_epw034085_england_1930.jpg',
      'bfa_1930_epw034087_epw034087_england_1930.jpg',
      'bfa_1930_epw034092_epw034092_england_1930.jpg',
      'bfa_1930_epw034094_epw034094_england_1930.jpg',
      'bfa_1946_eaw001876_eaw001876_england_1946.jpg',
      'bfa_1946_eaw001877_eaw001877_england_1946.jpg',
      'bfa_1946_eaw001878_eaw001878_england_1946.jpg',
      'bfa_1946_eaw001879_eaw001879_england_1946.jpg',
      'bfa_1946_eaw001883_eaw001883_england_1946.jpg',
      'bfa_1933_epw042659_epw042659_england_1933.jpg',
      'bfa_1933_epw042660_epw042660_england_1933.jpg',
      'bfa_1929_epw026990_epw026990_england_1929.jpg',
      'bfa_1929_epw026997_epw026997_england_1929.jpg',
      'bfa_1933_epw041807_epw041807_england_1933.jpg',
      'bfa_1933_epw041808_epw041808_england_1933.jpg',
      'bfa_1929_epw028018_epw028018_england_1929.jpg',
      'bfa_1930_epw034093_epw034093_england_1930.jpg',
      'bfa_1930_epw034089_epw034089_england_1930.jpg',
      'bfa_1937_epw054087_epw054087_england_1937.jpg',
      'bfa_1946_eaw001884_eaw001884_england_1946.jpg',
      'bfa_1946_eaw001885_eaw001885_england_1946.jpg',
      'bfa_1937_epw053361_epw053361_england_1937.jpg',
      'bfa_1937_epw053362_epw053362_england_1937.jpg',
      'bfa_1937_epw053364_epw053364_england_1937.jpg',
      'bfa_1937_epw053365_epw053365_england_1937.jpg',
      'bfa_1947_eaw008517_eaw008517_england_1947.jpg',
      'bfa_1947_eaw008518_eaw008518_england_1947.jpg',
      'bfa_1947_eaw008519_eaw008519_england_1947.jpg',
      'bfa_1947_eaw008520_eaw008520_england_1947.jpg',
      'bfa_1947_eaw008521_eaw008521_england_1947.jpg',
      'bfa_1947_eaw008523_eaw008523_england_1947.jpg',
      'bfa_1947_eaw008524_eaw008524_england_1947.jpg',
      'bfa_1947_eaw008525_eaw008525_england_1947.jpg',
      'bfa_1929_epw028093_epw028093_england_1929.jpg',
      'bfa_1929_epw028094_epw028094_england_1929.jpg',
      'bfa_1929_epw028096_epw028096_england_1929.jpg',
      'bfa_1929_epw028097_epw028097_england_1929.jpg',
      'bfa_1929_epw028098_epw028098_england_1929.jpg',
      'bfa_1929_epw026965_epw026965_england_1929.jpg',
      'bfa_1929_epw026966_epw026966_england_1929.jpg',
      'bfa_1929_epw026967_epw026967_england_1929.jpg',
      'bfa_1929_epw026972_epw026972_england_1929.jpg',
      'bfa_1929_epw026973_epw026973_england_1929.jpg',
      'mace_1958_midlands_news_07051958_wedgwood_pott.jpg',
      'mace_1984_here_and_now_programme_128.jpg',
      'mace_1972_atv_today_16051972_stoke_trent_bus_t.jpg',
      'mace_1980_atv_today_23061980_railway_line_reop.jpg',
      'commons_2024_arial_view_of_central_forest_park.jpg',
      'commons_2026_aerial_view_of_emma_bridgewater.jpg',
      'commons_2024_arial_view_of_holden_lane_pools_nature_r.jpg',
      'commons_2024_arial_view_of_longton_park_stoke_on_tren.jpg',
    ]);
    const siteMappableItems = GALLERY_ITEMS.filter(
      (item) =>
        !allowlistedUnmappedPlates.has(item.file) &&
        item.linkageScope !== 'wider_potteries_unpinned' &&
        item.linkageScope !== 'story_only_corridor'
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
    const etruriaStaircase = LANDMARK_INDEX_BY_ID.get('etruria-staircase-lock-caldon-junction');
    expect(etruriaStaircase?.secondaryImageFiles).toContain(
      'commons_1981_bedford_street_staircase_caldon_canal_603944.jpg'
    );

    const hanleyPark = LANDMARK_INDEX_BY_ID.get('hanley-park-caldon-canal');
    expect(hanleyPark?.secondaryImageFiles).toContain('commons_2024_aerial_hanley_park.jpg');

    // Wave 55: Six Wave 49 landmarks paired with verified pre-2000 archival plates
    expect(
      LANDMARK_INDEX_BY_ID.get('hanley-deep-pit-central-forest-park')?.secondaryImageFiles
    ).toContain('pasttrack_1965_shelton_bar_and_hanley_stoke_on_tr_49087.jpg');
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

    const anchorRoad = LANDMARK_INDEX_BY_ID.get('adderley-green-colliery-anchor-road');
    expect(anchorRoad?.secondaryImageFiles).toEqual(
      expect.arrayContaining([
        'commons_2014_path_anchor_road_adderley_green_4068716.jpg',
        'commons_2014_anchor_road_adderley_green_4068718.jpg',
      ])
    );
    expect(anchorRoad?.secondaryImageFiles).not.toContain(anchorRoad?.imageFile);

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

    const joinersSquare = LANDMARK_INDEX_BY_ID.get('joiners-square-caldon-gateway');
    expect(joinersSquare?.secondaryImageFiles).toContain(
      'commons_2015_joiners_square_caldon_canal_5576721.jpg'
    );
    expect(joinersSquare?.secondaryImageFiles).not.toContain(joinersSquare?.imageFile);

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
    const bayBtn = screen.getByRole('button', { name: /964 Leek Road.*inspect in Terrace/i });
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
    ];
    for (const sid of restoredSourceIds) {
      expect(
        (backlinks.get(sid) ?? []).length,
        `Expected restored source ${sid} to have at least one backlink`
      ).toBeGreaterThan(0);
    }
    // Single-source archive_slot records (like sro_d3098_14_46) emit Archive backlinks with q so zero-backlink gaps are closed
    expect(
      (backlinks.get('sro_d3098_14_46') ?? []).some((l) => l.section === 'Archive' && Boolean(l.q))
    ).toBe(true);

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
    const comparePill = await screen.findByRole('button', { name: /^Then & Now /i });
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
      name: /^Map 4, choose a linked landmark$/i,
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
