// @vitest-environment node
import { describe, expect, it } from 'vitest';
import audioNarrationScripts from '../data/audioNarrationScripts.json';
import checklistSlice from '../data/checklistSlice.json';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_ITEMS } from '../data/galleryData';
import { STORIES_COUNT } from '../data/landingData';
import { LOCAL_STORIES } from '../data/localStories';
import secondaryLeads from '../data/secondaryLeads.json';
import { SOURCES } from '../data/sources';
import { STORY_INLINE_PHOTOS, STORY_SAME_PLACE_COMPARISONS } from '../data/storyNarrativePolish';

const STORY_66_ID = 'ubberley-adderley-green-mineral-railway';

const STORY_66_SOURCE_IDS = [
  'tna_j90_556',
  'tna_ho45_3493',
  'tna_ho45_3505',
  'sro_d1798_684_26_4',
  'cheshire_ddx426_21',
  'sro_d1798_684_26_7',
  'sro_d1798_684_26_5',
  'sro_d4452_1_19_2_1',
  'sro_d4452_1_19_1_7',
  'sro_d4452_1_19_1_10',
  'sca_sd4842_11_1_149',
  'tna_coal80_1268_1',
  'tna_coal80_11_1',
  'yhl_po_pb_1866_l8',
  'ukla_1866_longton_adderley_green_bucknall',
  'london_gazette_1869_colliery_23500',
  'ukla_1872_longton_adderley_green_bucknall',
  'tna_bt285_274',
  'london_gazette_1881_railway_bill',
  'yhl_po_pb_1894_n145',
  'sro_d5569_1_5_sutherland_lagbr_conveyance_1894',
  'tna_an155_182',
  'sro_d4452_10_1_1',
  'ia_geological_survey_1905_north_staffs',
  'bgs_borehole_sj94nw1_new_ubberley_colliery',
] as const;

describe('Story #66 (Ubberley, Adderley Green & Mineral Railway), Sync #106 & 9 Quarantined Leads', () => {
  it('publishes Story #66 with all 25 verified primary sources, unique cover, inline photos, comparison pairs, and audio script', () => {
    expect(STORIES_COUNT).toBe(70);
    expect(LOCAL_STORIES.length).toBeGreaterThanOrEqual(70);

    const story = LOCAL_STORIES.find((s) => s.id === STORY_66_ID);
    expect(story).toBeDefined();
    expect(story?.heroImageFile).toBe('potteries_1925_adderley_green_colliery.jpg');
    expect(story?.landmarkId).toBe('adderley-green-bucknall-mineral-railway');
    expect(story?.tone).toBe('tragic');
    expect(story?.paragraphs.length).toBeGreaterThanOrEqual(8);
    expect(story?.paragraphs.length).toBeLessThanOrEqual(20);

    for (const sid of STORY_66_SOURCE_IDS) {
      expect(sid in SOURCES, `Missing sourceId ${sid}`).toBe(true);
      expect(story?.sourceIds).toContain(sid);
    }

    // Inline photo cohesion: <= 1 photo per paragraph and zero wider_potteries_unpinned
    const inlinePhotos = STORY_INLINE_PHOTOS[STORY_66_ID] ?? [];
    expect(inlinePhotos.length).toBeGreaterThanOrEqual(7);
    const paraIndices = inlinePhotos.map((p) => p.paragraphIndex);
    expect(new Set(paraIndices).size).toBe(paraIndices.length);
    const galleryByFile = new Map(GALLERY_ITEMS.map((g) => [g.file, g]));
    for (const cue of inlinePhotos) {
      const item = galleryByFile.get(cue.file);
      expect(item, `Missing gallery item for ${cue.file}`).toBeDefined();
      expect(item?.linkageScope).not.toBe('wider_potteries_unpinned');
    }

    // Then & Now comparisons wired in both comparisonPairs.ts and STORY_SAME_PLACE_COMPARISONS
    const pairIds = new Set((STORY_SAME_PLACE_COMPARISONS[STORY_66_ID] ?? []).map((c) => c.pairId));
    expect(pairIds.has('adderley-green-colliery-greenway')).toBe(true);
    expect(pairIds.has('eaton-park-mineral-railway')).toBe(true);

    for (const pid of ['adderley-green-colliery-greenway', 'eaton-park-mineral-railway']) {
      const pair = COMPARISON_PAIRS.find((p) => p.id === pid);
      expect(pair?.storyIds).toContain(STORY_66_ID);
    }

    // Audio narration script alignment
    const script =
      audioNarrationScripts.tracks[
        `story:${STORY_66_ID}` as keyof typeof audioNarrationScripts.tracks
      ];
    expect(script).toBeDefined();
    expect(script.segments.length).toBe((story?.paragraphs.length ?? 0) + 1);
  });

  it('records Sync #106 Shallcross Free School finding-aid corroboration and IWA Hazelhurst Top Lock precision', () => {
    const fu = checklistSlice.followUpTasks.find((t) => t.id === 'fu-staffs-charity-inquisitions');
    expect(fu).toBeDefined();
    expect(fu?.transcriptionStatus).toBe('pending');
    expect(fu?.evidenceConfidence).toBe('unconfirmed');
    expect(fu?.sourceIds).toContain('tna_c93_55_13_shallcross_charity_1727');
    expect(fu?.notes).toContain('Inq. Bundle 55 No. 13 | 1 George II.');
    expect(fu?.notes).toContain('Bundle 55 No. 15');

    const iwa = secondaryLeads.leads.find((l) => l.id === 'lead_iwa_caldon_canal_heritage_2022');
    expect(iwa).toBeDefined();
    expect(iwa?.verificationStatus).toBe('in_review');
    expect(iwa?.evidenceConfidence).toBe('unconfirmed');
    expect(iwa?.promotedRecordId).toBeNull();
    expect(iwa?.dates).toEqual(expect.arrayContaining(['2022-10-25', '2022-10-28']));
    expect(iwa?.claims.join(' ')).toContain('separate objections');
    expect(iwa?.notes).toContain('revised application');
  });

  it('refines the 9 quarantined leads (Fenton, PHS, Jannock, and 6 BGS/MRA Bucknall mine plans)', () => {
    const byId = new Map(secondaryLeads.leads.map((l) => [l.id, l]));

    const fenton = byId.get('lead_red_haired_stokie_fenton_then_now');
    expect(fenton?.verificationStatus).toBe('rejected');
    expect(fenton?.promotedRecordId).toBeNull();
    expect(fenton?.placeNames).not.toContain('Caldon Canal');
    expect(fenton?.claims.join(' ')).not.toContain('adjoining the eastern Stoke-on-Trent corridor');
    expect(fenton?.claims.join(' ')).toContain('terminus ante quem');

    const phs = byId.get('lead_phs_historic_buildings_benefits');
    expect(phs?.verificationStatus).toBe('unverified');
    expect(phs?.claims.join(' ')).toContain('grant schemes and other funding');

    const jannock = byId.get('lead_blog_jannock_onto_caldon_2018');
    expect(jannock?.verificationStatus).toBe('unverified');
    expect(jannock?.promotedRecordId).toBeNull();
    expect(jannock?.personalNames).toContain('Graham');
    expect(jannock?.localityTags).toEqual(['Caldon Canal']);

    const bgsExpected: Record<string, string> = {
      lead_bgs_mra_bucknall_2416: '51253',
      lead_bgs_mra_bucknall_2536: '51202',
      lead_bgs_mra_bucknall_9299: '60392',
      lead_bgs_mra_bucknall_9300: '45261',
      lead_bgs_mra_bucknall_9307: '75569',
      lead_bgs_mra_bucknall_wm733: '47463',
    };

    for (const [id, planId] of Object.entries(bgsExpected)) {
      const lead = byId.get(id);
      expect(lead, `Missing ${id}`).toBeDefined();
      expect(lead?.verificationStatus).toBe('unverified');
      expect(lead?.evidenceConfidence).toBe('unconfirmed');
      expect(lead?.promotedRecordId).toBeNull();
      expect(lead?.claims.join(' ')).toContain(`plan_id ${planId}`);
      expect(lead?.claims.join(' ')).toContain('has_public_visible_scans_yn = N');
      expect(lead?.notes).toContain('MRA CLAUSE 4.5');
    }
  });
});
