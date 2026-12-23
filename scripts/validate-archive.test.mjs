// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  collectActiveSourceIds,
  validateCrossStoryUniqueCovers,
  validateDossierLiveSummaryParity,
  validateDossierSection9Parity,
  validateLandingCounts,
  validatePr176StoriesUiRegressions,
  validateStoryNarrativePolish,
  validateTwoTabDocsParity,
  validateWiderPotteriesIsolation,
} from './lib/archive-parity.mjs';

describe('scripts/lib/archive-parity.mjs (validate-archive helpers)', () => {
  it('validates SOURCES_COUNT, GALLERY_COUNT, VIDEOS_COUNT, and STORIES_COUNT in landingData.ts', () => {
    const valid = [
      'export const GALLERY_COUNT = 1748;',
      'export const SOURCES_COUNT = 3044;',
      'export const VIDEOS_COUNT = 20;',
      'export const STORIES_COUNT = 32;',
    ].join('\n');

    expect(
      validateLandingCounts(valid, {
        sourcesCount: 3044,
        galleryCount: 1748,
        videosCount: 20,
        storiesCount: 32,
      })
    ).toEqual([]);

    const drifted = valid.replace('STORIES_COUNT = 32', 'STORIES_COUNT = 30');
    const errs = validateLandingCounts(drifted, {
      sourcesCount: 3044,
      galleryCount: 1748,
      videosCount: 20,
      storiesCount: 32,
    });
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain('STORIES_COUNT (30)');
    expect(errs[0]).toContain('(32)');
  });

  it('checks Section 9 date, title (including Grade II*), and count parity against TIMELINE', () => {
    const timeline = [
      { id: 'ev-1', year: '1897', title: 'Opening of Hanley Park (Grade II* Registered Garden)' },
      { id: 'ev-2', year: '1930–1973', title: 'Carmountside Estates (1930–1973)' },
    ];
    const dossierOk = [
      '## 9. Timeline of the Site, Deep Time (~315–310 Ma)–2026',
      '',
      'Complete chronological ledger of all **2 verified timeline entries**:',
      '',
      '| Date | Event | Primary / Official Source |',
      '| :--- | :--- | :--- |',
      '| **1897** | **Opening of Hanley Park (Grade II* Registered Garden)**: Detail. | Src |',
      '| **1930–1973** | **Carmountside Estates (1930–1973)**: Detail. | Src |',
      '',
      '## 10. Next Section',
    ].join('\n');

    expect(validateDossierSection9Parity(dossierOk, timeline)).toEqual([]);

    const dossierBad = dossierOk.replace('(1930–1973)**', '(1861–1973)**');
    const errs = validateDossierSection9Parity(dossierBad, timeline);
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain('Carmountside Estates (1861–1973)');
  });

  it('checks Section 11 live summary & statutory breakdown without tripping on historical Wave bullets', () => {
    const dossier = [
      '- **Wave 83 (26 Local Stories; 1,697 verified images):** Historical milestone.',
      '- **Live Archive Scale, Deduplicated Source Ledger & Interactive Guides (3,044 total verified sources; 9 verified resident records — 6 historic & 3 modern):** Summary:',
      '  - **32 Local Stories (`src/data/localStories.ts`):** Narratives.',
      '  - **44 Audio Tour Tracks (88 MP3 narrations in `public/audio/` & `src/data/audioManifest.json` v4):** Audio.',
      '- **Wave 92 — Notes:** Historical note.',
      '- **Statutory Heritage & Planning Designations (65 statutory heritage records across the corridor):** **3 Conservation Areas**; **1 Grade II* Registered Park and Garden**; **6 Grade II* Listed Buildings**; **51 Grade II Listed Buildings**; and **4 Scheduled Monuments**.',
    ].join('\n');

    const counts = {
      storiesCount: 32,
      audioTracksCount: 44,
      audioFilesCount: 88,
      verifiedResidentsCount: 9,
      statutoryTotal: 65,
      conservationAreaCount: 3,
      registeredParkCount: 1,
      gradeIIStarCount: 6,
      gradeIICount: 51,
      scheduledMonumentCount: 4,
    };

    expect(validateDossierLiveSummaryParity(dossier, counts)).toEqual([]);

    const drifted = dossier
      .replace('32 Local Stories', '30 Local Stories')
      .replace('**51 Grade II Listed Buildings**', '**49 Grade II Listed Buildings**');
    const errs = validateDossierLiveSummaryParity(drifted, counts);
    expect(errs).toHaveLength(2);
    expect(errs.some((e) => e.includes('32 Local Stories'))).toBe(true);
    expect(errs.some((e) => e.includes('**51 Grade II Listed Buildings**'))).toBe(true);

    // Even if "32 Local Stories" appears elsewhere in the block, a drifted bullet line is caught
    const maskedDrift = [
      '- **Live Archive Scale, Deduplicated Source Ledger & Interactive Guides (3,044 total verified sources; 32 Local Stories; 9 verified resident records — 6 historic & 3 modern):** Summary:',
      '  - **30 Local Stories (`src/data/localStories.ts`):** Narratives.',
      '  - **44 Audio Tour Tracks (88 MP3 narrations in `public/audio/` & `src/data/audioManifest.json` v4):** Audio.',
      '- **Statutory Heritage & Planning Designations (65 statutory heritage records across the corridor):** **3 Conservation Areas**; **1 Grade II* Registered Park and Garden**; **6 Grade II* Listed Buildings**; **51 Grade II Listed Buildings**; and **4 Scheduled Monuments**.',
    ].join('\n');
    const maskedErrs = validateDossierLiveSummaryParity(maskedDrift, counts);
    expect(maskedErrs.some((e) => e.includes('32 Local Stories'))).toBe(true);
  });

  it('enforces 2-tab Stories-first + unlisted #private/962 doc parity and rejects retired 3-door claims', () => {
    const validDesign =
      'The sticky top navigation bar exposes 2 public doors: Stories and Map, while 962 & Archive is unlisted at #private/962.';
    const validReadme =
      'Public navigation has Stories and Map; 962 & Archive is unlisted at #private/962.';
    const validAgents =
      '2-tab public UI (Stories, Map) plus unlisted #private/962 (962 & Archive).';
    expect(
      validateTwoTabDocsParity({
        designContent: validDesign,
        readmeContent: validReadme,
        agentsContent: validAgents,
      })
    ).toEqual([]);

    const regressed = validateTwoTabDocsParity({
      designContent: `${validDesign}\nIncludes Family Walk Stamp Book.`,
      readmeContent: `${validReadme}\nUses a 3-door layout with Look Around You.`,
      agentsContent: validAgents,
    });
    expect(regressed.some((e) => e.includes('Family Walk Stamp Book'))).toBe(true);
    expect(regressed.some((e) => e.includes('3-door'))).toBe(true);
    expect(regressed.some((e) => e.includes('Look Around You'))).toBe(true);
  });

  it('enforces cross-story unique hero covers and wider_potteries_unpinned isolation', () => {
    const coverErrs = validateCrossStoryUniqueCovers({
      landingHeroFile: 'hero.jpg',
      stories: [
        { id: 'story-a', heroImageFile: 'hero.jpg' },
        { id: 'story-b', heroImageFile: 'dup.jpg' },
        { id: 'story-c', heroImageFile: 'dup.jpg' },
      ],
    });
    expect(coverErrs).toHaveLength(2);
    expect(coverErrs[0]).toContain('landingHeroMedia.json');
    expect(coverErrs[1]).toContain('story-b');

    const isolationErrs = validateWiderPotteriesIsolation({
      manifestEntries: [
        { file: 'ok.jpg', linkageScope: 'story_only_corridor' },
        { file: 'mapped.jpg', linkageScope: 'wider_potteries_unpinned', mapCoords: [53.0, -2.1] },
        { file: 'linked.jpg', linkageScope: 'wider_potteries_unpinned' },
      ],
      storyFiles: new Set(['ok.jpg', 'linked.jpg']),
    });
    expect(isolationErrs).toHaveLength(2);
    expect(isolationErrs.some((e) => e.includes('mapped.jpg'))).toBe(true);
    expect(isolationErrs.some((e) => e.includes('linked.jpg'))).toBe(true);
  });

  it('collects active source IDs across all primary modules and guards PR #176 regressions', () => {
    const active = collectActiveSourceIds({
      residents: [{ sourceIds: ['src_res'] }],
      modernResidents: [{ sourceIds: ['src_mod'] }],
      checklist: [{ sourceIds: ['src_chk'] }],
      followUpTasks: [{ sourceIds: ['src_fut'] }],
      videos: [{ sourceIds: ['src_vid'] }],
      historicAerialViews: [{ sourceIds: ['src_aer'] }],
      bgsBoreholes: [{ sourceIds: ['src_bgs'] }],
      statutoryHeritageRecords: [{ sourceIds: ['src_stat'] }],
      terraceBays: [{ sourceIds: ['src_bay'] }],
    });
    for (const id of [
      'src_res',
      'src_mod',
      'src_chk',
      'src_fut',
      'src_vid',
      'src_aer',
      'src_bgs',
      'src_stat',
      'src_bay',
    ]) {
      expect(active.has(id)).toBe(true);
    }

    const uiErrs = validatePr176StoriesUiRegressions({
      'src/components/LocalStoriesTab.tsx':
        'const x = "Who Lived Nearby?"; const y = "Stop 1 of 3";',
      'src/components/ExploreTab.tsx': `const jsx = <span>Stop {idx + 1} of {total}</span>; const tpl = \`Stop \${n} of \${m}\`;`,
      'src/components/map/HistoricMapRightRail.tsx':
        'const ok = <span>Stop {activeTourStop.stepNumber} of {activeTourStops.length}</span>;',
    });
    expect(uiErrs).toHaveLength(3);
    expect(uiErrs.some((e) => e.includes('ExploreTab.tsx') && e.includes('Stop X of Y'))).toBe(
      true
    );
    expect(uiErrs.some((e) => e.includes('HistoricMapRightRail.tsx'))).toBe(false);

    const railForbiddenErrs = validatePr176StoriesUiRegressions({
      'src/components/map/HistoricMapRightRail.tsx': 'const bad = "Local Words Explained";',
    });
    expect(railForbiddenErrs).toHaveLength(1);

    const polishErrs = validateStoryNarrativePolish({
      stories: [{ id: 'story-a', paragraphs: ['First paragraph.'] }],
      manifestByFile: new Map([['img-a.jpg', { file: 'img-a.jpg', linkageScope: 'corridor' }]]),
      comparisonPairIds: new Set(['cmp-a']),
      storyInlinePhotos: {
        'story-a': [{ file: 'missing.jpg', paragraphIndex: 5, whatItShows: '', whyItMatters: '' }],
        'orphan-inline-story': [
          { file: 'img-a.jpg', paragraphIndex: 0, whatItShows: 'x', whyItMatters: 'y' },
        ],
      },
      storySamePlaceComparisons: {
        'story-a': [{ pairId: 'bad-cmp', whatYouAreLookingAt: '', whyItChanged: '' }],
        'orphan-cmp-story': [{ pairId: 'cmp-a', whatYouAreLookingAt: 'x', whyItChanged: 'y' }],
      },
    });
    expect(polishErrs.some((e) => e.includes('orphan STORY_INLINE_PHOTOS key'))).toBe(true);
    expect(polishErrs.some((e) => e.includes('orphan STORY_SAME_PLACE_COMPARISONS key'))).toBe(
      true
    );
    expect(polishErrs.some((e) => e.includes('same-place comparison "bad-cmp" not found'))).toBe(
      true
    );
    expect(polishErrs.some((e) => e.includes('missing whatYouAreLookingAt or whyItChanged'))).toBe(
      true
    );
  });
});
