// @vitest-environment node
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  collectActiveSourceIds,
  collectNonTestSourceFiles,
  validateArchiveHomonymScreening,
  validateCrossStoryUniqueCovers,
  validateDossierLiveSummaryParity,
  validateDossierSection9Parity,
  validateLandingCounts,
  validatePr176StoriesUiRegressions,
  validatePublicArtifactIsolation,
  validatePublicIsolationAndWalkCopy,
  validateStatutoryHeritageStoryParity,
  validateStoryCoverPhotographicMedium,
  validateStoryLandmarkHistoricPhotoPairing,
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

    const cleanPublicErrs = validatePublicIsolationAndWalkCopy({
      publicStories: [
        {
          id: 'clean-story',
          title: 'Bucknall Canal',
          hook: 'Just west of Bucknall along the Caldon Canal.',
          paragraphs: ['Canal boats carried coal along Leek Road.'],
          spotToday: 'Along the Caldon Canal towpath in Bucknall.',
          didYouKnow: 'The canal opened in 1779.',
          openQuestions: [{ question: 'Who built the wharf?', clue: 'Check SRO deeds.' }],
          matchedFilms: [{ matchNote: 'Aerial view over Bucknall.' }],
        },
      ],
      publicLandmarks: [
        {
          id: 'clean-pin',
          title: 'Bucknall Bridge',
          shortTitle: 'Bucknall Bridge',
          summary: 'Bridge carrying Leek Road across the River Trent.',
        },
      ],
      storyInlinePhotos: {
        'clean-story': [{ whatItShows: 'Canal towpath.', whyItMatters: 'Historic masonry.' }],
      },
      storySamePlaceComparisons: {
        'clean-story': [{ whatYouAreLookingAt: 'Leek Road.', whyItChanged: 'Modern traffic.' }],
      },
      getStoryMapSpotlightContext: () => ({
        eraWhy: 'The 1880s map captures the Leek Road corridor.',
        whereToLook: 'Along Leek Road.',
      }),
      uiFilesMap: {
        'src/App.tsx': "explore: 'True Local Stories — Bucknall & the Caldon Canal',",
        'src/components/map/HistoricMapBanners.tsx':
          'aria-label="Live location controls" {formatPlainDistance(nearestStop.walk.meters)}',
        'src/components/map/HistoricMapRightRail.tsx':
          '<span className="sr-only"> (opens map directions in new tab)</span>',
      },
    });
    expect(cleanPublicErrs).toEqual([]);

    const leakyPublicErrs = validatePublicIsolationAndWalkCopy({
      publicStories: [
        {
          id: 'leaky-story',
          title: 'Leaky Story',
          hook: 'Walk 5 minutes from Trent Terrace.',
          paragraphs: ['Near 962 Leek Road in Bucknall.'],
          spotToday: 'Stroll past Trent Terrace.',
          didYouKnow: 'Trent Terrace was built c.1900.',
          openQuestions: [
            { question: 'Who lived at Trent Terrace?', clue: 'Check 962 Leek Road.' },
          ],
          matchedFilms: [{ matchNote: 'View behind Trent Terrace.' }],
        },
      ],
      publicLandmarks: [
        {
          id: 'leaky-pin',
          title: 'Pin',
          shortTitle: 'Pin',
          summary: 'Just east of Trent Terrace and 962 Leek Road.',
        },
      ],
      storyInlinePhotos: {
        'leaky-story': [
          { whatItShows: 'Rear of Trent Terrace.', whyItMatters: 'Near 962 Leek Road.' },
        ],
      },
      storySamePlaceComparisons: {
        'leaky-story': [
          {
            whatYouAreLookingAt: 'Front of Trent Terrace.',
            whyItChanged: '962 Leek Road unchanged.',
          },
        ],
      },
      getStoryMapSpotlightContext: (_story, layer) => ({
        eraWhy: layer.yearLabel === '1880s' ? 'Before Trent Terrace was built.' : 'Corridor map.',
        whereToLook: 'Look here.',
      }),
      uiFilesMap: {
        'src/App.tsx': "explore: 'True Local Stories Within Walking Distance',",
        'src/components/map/HistoricMapBanners.tsx':
          'aria-label="Live walking controls" ({nearestStop.walk.label})',
        'src/components/map/HistoricMapRightRail.tsx':
          '<span className="sr-only"> (opens walking directions in new tab)</span>',
      },
    });
    expect(leakyPublicErrs.length).toBeGreaterThanOrEqual(14);
    expect(leakyPublicErrs.some((e) => e.includes('story:leaky-story hook'))).toBe(true);
    expect(leakyPublicErrs.some((e) => e.includes('getStoryMapSpotlightContext:1880s'))).toBe(true);
    expect(leakyPublicErrs.some((e) => e.includes('landmark:leaky-pin summary'))).toBe(true);
    expect(leakyPublicErrs.some((e) => e.includes('src/App.tsx'))).toBe(true);
    expect(leakyPublicErrs.some((e) => e.includes('HistoricMapBanners.tsx'))).toBe(true);
    expect(leakyPublicErrs.some((e) => e.includes('HistoricMapRightRail.tsx'))).toBe(true);
  });

  it('Check 13g matches statutory-heritage-caldon-and-abbey by story ID unconditionally and checks totals only when cited', () => {
    const records = [
      { designation: 'Grade II Listed Building' },
      { designation: 'Grade II Listed Building' },
      { designation: 'Scheduled Monument' },
    ];
    // Narrative without raw counts passes even when title has no "Statutory|Protected Heritage"
    const cleanNarrativeStory = {
      id: 'statutory-heritage-caldon-and-abbey',
      title: 'A Cut Above the Rest: The Battle to Save the Caldon Canal',
      hook: 'Volunteers saved the canal lock by lock.',
      paragraphs: ['The canal survives beside the Abbey ruins.'],
      spotToday: 'Walk along the towpath.',
      didYouKnow: 'Volunteers cleared the silt by hand.',
    };
    expect(
      validateStatutoryHeritageStoryParity({
        story: cleanNarrativeStory,
        storySummary: { id: cleanNarrativeStory.id, hook: cleanNarrativeStory.hook },
        statutoryRecords: records,
      })
    ).toEqual([]);

    // Stale sub-count is caught unconditionally regardless of title
    const staleStory = {
      ...cleanNarrativeStory,
      paragraphs: ['The corridor lists 22 Grade II buildings and three Scheduled Monuments.'],
    };
    const staleErrs = validateStatutoryHeritageStoryParity({
      story: staleStory,
      storySummary: { id: staleStory.id, hook: 'Covers 29 protected sites.' },
      statutoryRecords: records,
    });
    expect(staleErrs.some((e) => e.includes('stale statutory heritage sub-count'))).toBe(true);
    expect(staleErrs.some((e) => e.includes('Grade II count (2)'))).toBe(true);
    expect(staleErrs.some((e) => e.includes('localStoriesIndex.ts'))).toBe(true);
  });

  it('Check 13b screens all homonymExclusions.json patterns while honoring Caldon Canal Stockton Brook exceptions and caveats', () => {
    const policy = {
      homonymPatterns: [
        '\\bLincolnshire\\b(?!\\s+Regiment)',
        '\\bStockton\\s+Brook\\b',
        '\\bSneyd\\s+Park\\b',
        '\\bHednesford\\b',
      ],
      corridorExceptions: [
        {
          id: 'caldon-canal-stockton-brook-flight',
          pattern: '\\bStockton\\s+Brook\\b',
          requiredContext: '\\bCaldon\\s+Canal\\b',
        },
      ],
    };

    // Allowed: Caldon Canal Stockton Brook exception and explicit disambiguation caveat
    expect(
      validateArchiveHomonymScreening({
        manifestEntries: [
          {
            file: 'caldon_lock.jpg',
            caption: 'Grade II Stockton Brook Top Lock on the Caldon Canal',
          },
        ],
        sources: [
          {
            id: 'src_ok',
            label: 'Bucknall parish (distinct from Lincolnshire homonym)',
          },
        ],
        stories: [
          {
            id: 'story_ok',
            title: 'Canal Locks',
            paragraphs: ['Boats climbed the Caldon Canal locks at Stockton Brook.'],
          },
        ],
        homonymPolicy: policy,
      })
    ).toEqual([]);

    // Rejected: residential Stockton Brook, Lincolnshire, Bristol Sneyd Park, Hednesford
    const badErrs = validateArchiveHomonymScreening({
      manifestEntries: [
        { file: 'bad_house.jpg', caption: 'Cottage in Stockton Brook' },
        { file: 'bad_hednesford.jpg', caption: 'Chapel in Hednesford' },
      ],
      sources: [{ id: 'src_bad', label: 'Bucknall, Lincolnshire parish register' }],
      stories: [
        {
          id: 'story_bad',
          title: 'Sneyd Park Villa',
          paragraphs: ['Near Sneyd Park in Bristol.'],
        },
      ],
      homonymPolicy: policy,
    });
    expect(badErrs).toHaveLength(4);
    expect(badErrs.some((e) => e.includes('bad_house.jpg'))).toBe(true);
    expect(badErrs.some((e) => e.includes('bad_hednesford.jpg'))).toBe(true);
    expect(badErrs.some((e) => e.includes('src_bad'))).toBe(true);
    expect(badErrs.some((e) => e.includes('story_bad'))).toBe(true);
  });

  it('rejects cross-story inline and hero photo reuse in validateStoryNarrativePolish', () => {
    const manifest = [
      { file: 'cover_a.jpg' },
      { file: 'cover_b.jpg' },
      { file: 'shared_inline.jpg' },
    ];
    const manifestByFile = new Map(manifest.map((entry) => [entry.file, entry]));
    const errs = validateStoryNarrativePolish({
      stories: [
        { id: 'story-a', heroImageFile: 'cover_a.jpg', paragraphs: ['P1', 'P2'] },
        { id: 'story-b', heroImageFile: 'cover_b.jpg', paragraphs: ['P1', 'P2'] },
      ],
      manifestByFile,
      comparisonPairIds: new Set(),
      storyInlinePhotos: {
        'story-a': [
          { file: 'shared_inline.jpg', paragraphIndex: 0, whatItShows: 'A', whyItMatters: 'B' },
        ],
        'story-b': [
          { file: 'shared_inline.jpg', paragraphIndex: 0, whatItShows: 'C', whyItMatters: 'D' },
          { file: 'cover_a.jpg', paragraphIndex: 1, whatItShows: 'E', whyItMatters: 'F' },
        ],
      },
    });
    expect(
      errs.some((e) => e.includes('shared_inline.jpg') && e.includes('reused across stories'))
    ).toBe(true);
    expect(errs.some((e) => e.includes('cover_a.jpg') && e.includes('reused across stories'))).toBe(
      true
    );
  });

  it('rejects non-photographic Story covers in validateStoryCoverPhotographicMedium', () => {
    const manifestByFile = new Map([
      [
        'engraving.jpg',
        {
          file: 'engraving.jpg',
          caption: '1866 wood engraving of the infirmary',
          alt: '1866 engraving',
          category: 'Historic Photographs',
          source: 'Wellcome Collection',
        },
      ],
      [
        'aerial_1927.jpg',
        {
          file: 'aerial_1927.jpg',
          caption: '1927 aerial photograph of Hartshill Royal Infirmary',
          alt: '1927 aerial photo',
          category: 'Maps & Aerials',
          source: 'Britain from Above',
        },
      ],
    ]);
    const errs = validateStoryCoverPhotographicMedium({
      stories: [
        { id: 'bad-cover', heroImageFile: 'engraving.jpg' },
        { id: 'good-cover', heroImageFile: 'aerial_1927.jpg' },
      ],
      manifestByFile,
    });
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain('bad-cover');
    expect(errs[0]).toContain('engraving');
  });

  it('rejects modern-only Story-linked pins and accepts pre-2000 including decade dates in validateStoryLandmarkHistoricPhotoPairing', () => {
    const manifestByFile = new Map([
      ['modern_2015.jpg', { file: 'modern_2015.jpg', date: '20 June 2015' }],
      ['historic_1964.jpg', { file: 'historic_1964.jpg', date: 'October 1964' }],
      ['decade_1950s.png', { file: 'decade_1950s.png', date: 'c.1950s' }],
    ]);
    const errs = validateStoryLandmarkHistoricPhotoPairing({
      stories: [
        { id: 'modern-only-story', landmarkId: 'lm-modern' },
        { id: 'paired-story', landmarkId: 'lm-paired' },
        { id: 'decade-story', landmarkId: 'lm-decade' },
      ],
      landmarks: [
        { id: 'lm-modern', imageFile: 'modern_2015.jpg' },
        {
          id: 'lm-paired',
          imageFile: 'modern_2015.jpg',
          secondaryImageFiles: ['historic_1964.jpg'],
        },
        {
          id: 'lm-decade',
          imageFile: 'modern_2015.jpg',
          secondaryImageFiles: ['decade_1950s.png'],
        },
      ],
      manifestByFile,
    });
    expect(errs.length).toBe(1);
    expect(errs[0]).toContain('modern-only-story');
    expect(errs[0]).toContain('lm-modern');
  });

  it('rejects >3 inline cues per paragraph and duplicate normalized whyItMatters in validateStoryNarrativePolish', () => {
    const manifest = [
      { file: 'cover.jpg' },
      { file: 'p1.jpg' },
      { file: 'p2.jpg' },
      { file: 'p3.jpg' },
      { file: 'p4.jpg' },
    ];
    const manifestByFile = new Map(manifest.map((entry) => [entry.file, entry]));
    const errs = validateStoryNarrativePolish({
      stories: [{ id: 'dense-story', heroImageFile: 'cover.jpg', paragraphs: ['P0', 'P1'] }],
      manifestByFile,
      comparisonPairIds: new Set(),
      storyInlinePhotos: {
        'dense-story': [
          { file: 'p1.jpg', paragraphIndex: 0, whatItShows: 'A', whyItMatters: 'Same reason.' },
          {
            file: 'p2.jpg',
            paragraphIndex: 0,
            whatItShows: 'B',
            whyItMatters: '  same   reason. ',
          },
          { file: 'p3.jpg', paragraphIndex: 0, whatItShows: 'C', whyItMatters: 'Unique three.' },
          { file: 'p4.jpg', paragraphIndex: 0, whatItShows: 'D', whyItMatters: 'Unique four.' },
        ],
      },
    });
    expect(errs.some((e) => e.includes('paragraphIndex 0 has 4 inline photo cues'))).toBe(true);
    expect(errs.some((e) => e.includes('duplicate whyItMatters on "p2.jpg"'))).toBe(true);
  });

  it('rejects #private/962, #/private/962, and view=private-962 leaks in validatePublicArtifactIsolation', () => {
    for (const sample of [
      'Explore #private/962 for details',
      'Visit #/private/962/gallery',
      'Open /?tab=map&view=private-962 now',
      'Built at 962 Leek Road in 1900',
    ]) {
      const errs = validatePublicArtifactIsolation({ label: 'test-artifact', content: sample });
      expect(errs.length, `expected leak error for: ${sample}`).toBeGreaterThan(0);
    }
    expect(
      validatePublicArtifactIsolation({
        label: 'test-artifact',
        content: 'Bucknall and the Caldon Canal corridor in Staffordshire.',
      })
    ).toEqual([]);
  });

  it('screens all 6 additional data modules in validateArchiveHomonymScreening while honoring caveats and corridorExceptions', () => {
    const homonymPolicy = {
      homonymPatterns: [
        '\\bBucknall(?:,\\s*|\\s+(?:in\\s+)?)Shropshire\\b',
        '\\bStockton\\s+Brook\\b',
      ],
      corridorExceptions: [
        {
          id: 'caldon-canal-stockton-brook-flight',
          pattern: '\\bStockton\\s+Brook\\b',
          requiredContext: '\\bCaldon\\s+Canal\\b',
        },
      ],
    };

    const errs = validateArchiveHomonymScreening({
      homonymPolicy,
      storyNarrativePolish: {
        STORY_INLINE_PHOTOS: {
          'demo-story': [
            {
              file: 'bad_inline.jpg',
              whatItShows: 'Church in Bucknall, Shropshire',
              whyItMatters: 'Leaked homonym.',
            },
          ],
        },
      },
      timeline: [{ id: 'tl-bad', title: 'Bucknall, Shropshire event', detail: 'Details' }],
      mapData: {
        MAP_LANDMARKS: [{ id: 'lm-bad', title: 'Bucknall, Shropshire', summary: 'Bad pin' }],
      },
      comparisonPairs: [{ id: 'cp-bad', title: 'Bucknall, Shropshire', notes: 'Bad pair' }],
      overviewData: {
        KEY_FACTS: [{ label: 'Bad', value: 'Bucknall, Shropshire', detail: '' }],
      },
      audioNarrationScripts: {
        tracks: {
          'story:bad': { segments: ['Welcome to Bucknall, Shropshire today.'] },
        },
      },
    });

    expect(errs.some((e) => e.includes('src/data/storyNarrativePolish.ts'))).toBe(true);
    expect(errs.some((e) => e.includes('src/data/timelineData.ts'))).toBe(true);
    expect(errs.some((e) => e.includes('src/data/mapData.ts'))).toBe(true);
    expect(errs.some((e) => e.includes('src/data/comparisonPairs.ts'))).toBe(true);
    expect(errs.some((e) => e.includes('src/data/overviewData.ts'))).toBe(true);
    expect(errs.some((e) => e.includes('src/data/audioNarrationScripts.json'))).toBe(true);

    // Corridor exception and disambiguation caveat should pass cleanly
    const okErrs = validateArchiveHomonymScreening({
      homonymPolicy,
      timeline: [
        {
          id: 'tl-ok',
          title: 'Bucknall (not Shropshire) and Caldon Canal at Stockton Brook',
          detail: 'Verified corridor entry.',
        },
      ],
    });
    expect(okErrs).toEqual([]);
  });

  it('catches unqualified stale story counts (e.g. "45 stories") via anyStoryCountRe in validate-archive.mjs', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const src = fs.readFileSync(path.resolve(import.meta.dirname, 'validate-archive.mjs'), 'utf8');
    const reLine = src.match(/const anyStoryCountRe\s*=\s*\/([^/]+)\/([a-z]*);/);
    expect(reLine).toBeTruthy();
    const re = new RegExp(reLine[1], reLine[2]);
    const matches = [...'Archive includes 45 stories and 3 stories'.matchAll(re)].map((m) =>
      Number(m[1])
    );
    expect(matches).toContain(45);
  });

  it('validateStoryCoverPhotographicMedium rejects paintings, maps, posters, and diagrams while allowing photographic print phrases and aerial photos', () => {
    const manifestByFile = new Map([
      [
        'watercolour.jpg',
        {
          file: 'watercolour.jpg',
          caption: '1880s watercolour painting of Bucknall church',
          alt: 'Watercolour of Bucknall',
          category: 'Historic Photographs',
        },
      ],
      [
        'os_map.jpg',
        {
          file: 'os_map.jpg',
          caption: '1890 Ordnance Survey map of Hanley',
          alt: 'OS map',
          category: 'Maps & Aerials',
        },
      ],
      [
        'poster.jpg',
        {
          file: 'poster.jpg',
          caption: '1932 railway poster advertising the Potteries',
          alt: 'Poster',
          category: 'Transport',
        },
      ],
      [
        'diagram.jpg',
        {
          file: 'diagram.jpg',
          caption: '1920 colliery shaft diagram and floor plan',
          alt: 'Diagram',
          category: 'Industry',
        },
      ],
      [
        'gelatin_print.jpg',
        {
          file: 'gelatin_print.jpg',
          caption: '1934 gelatin silver print of Hanley Town Hall',
          alt: 'Gelatin silver print',
          category: 'Historic Photographs',
        },
      ],
      [
        'damaged_print.jpg',
        {
          file: 'damaged_print.jpg',
          caption: '1952 view produced from a damaged print of Leek Road',
          alt: 'Historic street view',
          category: 'Historic Photographs',
        },
      ],
      [
        'film_still.jpg',
        {
          file: 'film_still.jpg',
          caption: '1948 film poster still showing canal boats',
          alt: 'Film still',
          category: 'Canals',
        },
      ],
      [
        'aerial_photo.jpg',
        {
          file: 'aerial_photo.jpg',
          caption: '1927 aerial photograph of Bucknall and the Caldon Canal',
          alt: '1927 aerial photograph',
          category: 'Maps & Aerials',
        },
      ],
    ]);

    const errs = validateStoryCoverPhotographicMedium({
      stories: [
        { id: 'bad-watercolour', heroImageFile: 'watercolour.jpg' },
        { id: 'bad-map', heroImageFile: 'os_map.jpg' },
        { id: 'bad-poster', heroImageFile: 'poster.jpg' },
        { id: 'bad-diagram', heroImageFile: 'diagram.jpg' },
        { id: 'ok-gelatin', heroImageFile: 'gelatin_print.jpg' },
        { id: 'ok-damaged', heroImageFile: 'damaged_print.jpg' },
        { id: 'ok-film-still', heroImageFile: 'film_still.jpg' },
        { id: 'ok-aerial', heroImageFile: 'aerial_photo.jpg' },
      ],
      manifestByFile,
    });
    expect(errs).toHaveLength(4);
    expect(errs.some((e) => e.includes('bad-watercolour'))).toBe(true);
    expect(errs.some((e) => e.includes('bad-map'))).toBe(true);
    expect(errs.some((e) => e.includes('bad-poster'))).toBe(true);
    expect(errs.some((e) => e.includes('bad-diagram'))).toBe(true);
  });

  it('validateStoryCoverPhotographicMedium also validates landingHeroFile', () => {
    const manifestByFile = new Map([
      [
        'hero_painting.jpg',
        {
          file: 'hero_painting.jpg',
          caption: '1850 oil painting of the Trent valley',
          alt: 'Oil painting',
          category: 'Historic Photographs',
        },
      ],
      [
        'story_photo.jpg',
        {
          file: 'story_photo.jpg',
          caption: '1961 photograph of Bucknall bridge',
          alt: '1961 photograph',
          category: 'Historic Photographs',
        },
      ],
    ]);
    const errs = validateStoryCoverPhotographicMedium({
      landingHeroFile: 'hero_painting.jpg',
      stories: [{ id: 'ok-story', heroImageFile: 'story_photo.jpg' }],
      manifestByFile,
    });
    expect(errs).toHaveLength(1);
    expect(errs[0]).toContain('landingHeroMedia.json');
    expect(errs[0]).toContain('hero_painting.jpg');
  });

  it('validateStoryLandmarkHistoricPhotoPairing rejects modern ranges, modern photos of old subjects, and non-photographic pre-2000 maps/engravings while accepting c.1950s and parenthetical scan years', () => {
    const manifestByFile = new Map([
      ['modern_span.jpg', { file: 'modern_span.jpg', date: '1998-2005', caption: 'Modern view' }],
      [
        'modern_of_old.jpg',
        { file: 'modern_of_old.jpg', date: '2024 photo of 1880 bridge', caption: 'Bridge' },
      ],
      [
        'old_map.jpg',
        { file: 'old_map.jpg', date: '1888', caption: '1888 Ordnance Survey map of Bucknall' },
      ],
      [
        'historic_photo.jpg',
        {
          file: 'historic_photo.jpg',
          date: 'c.1950s (digitised 2022)',
          caption: '1950s gelatin silver print of Bucknall',
        },
      ],
    ]);

    const errs = validateStoryLandmarkHistoricPhotoPairing({
      stories: [
        { id: 'span-story', landmarkId: 'lm-span' },
        { id: 'modern-old-story', landmarkId: 'lm-modern-old' },
        { id: 'map-only-story', landmarkId: 'lm-map' },
        { id: 'valid-story', landmarkId: 'lm-valid' },
      ],
      landmarks: [
        { id: 'lm-span', imageFile: 'modern_span.jpg' },
        { id: 'lm-modern-old', imageFile: 'modern_of_old.jpg' },
        { id: 'lm-map', imageFile: 'old_map.jpg' },
        {
          id: 'lm-valid',
          imageFile: 'modern_span.jpg',
          secondaryImageFiles: ['historic_photo.jpg'],
        },
      ],
      manifestByFile,
    });
    expect(errs).toHaveLength(3);
    expect(errs.some((e) => e.includes('span-story'))).toBe(true);
    expect(errs.some((e) => e.includes('modern-old-story'))).toBe(true);
    expect(errs.some((e) => e.includes('map-only-story'))).toBe(true);
    expect(errs.some((e) => e.includes('valid-story'))).toBe(false);
  });

  it('validateStoryNarrativePolish rejects boilerplate whyItMatters and cross-story duplicate whyItMatters/whatItShows', () => {
    const manifestByFile = new Map([
      ['c1.jpg', { file: 'c1.jpg' }],
      ['c2.jpg', { file: 'c2.jpg' }],
      ['i1.jpg', { file: 'i1.jpg' }],
      ['i2.jpg', { file: 'i2.jpg' }],
      ['i3.jpg', { file: 'i3.jpg' }],
    ]);
    const errs = validateStoryNarrativePolish({
      stories: [
        { id: 'story-1', heroImageFile: 'c1.jpg', paragraphs: ['P0', 'P1'] },
        { id: 'story-2', heroImageFile: 'c2.jpg', paragraphs: ['P0', 'P1'] },
      ],
      manifestByFile,
      comparisonPairIds: new Set(),
      storyInlinePhotos: {
        'story-1': [
          {
            file: 'i1.jpg',
            paragraphIndex: 0,
            whatItShows: 'Shared inline caption.',
            whyItMatters: 'Shared cross-story reason.',
          },
          {
            file: 'i2.jpg',
            paragraphIndex: 1,
            whatItShows: 'Unique caption two.',
            whyItMatters:
              'Adds a verified 7 June 2009 visual record directly connected to the story.',
          },
        ],
        'story-2': [
          {
            file: 'i3.jpg',
            paragraphIndex: 0,
            whatItShows: '  shared  inline caption. ',
            whyItMatters: '  shared  cross-story reason. ',
          },
        ],
      },
    });
    expect(errs.some((e) => e.includes('boilerplate whyItMatters') && e.includes('i2.jpg'))).toBe(
      true
    );
    expect(
      errs.some((e) => e.includes('duplicate whyItMatters on "i3.jpg"') && e.includes('story-1'))
    ).toBe(true);
    expect(
      errs.some((e) => e.includes('duplicate whatItShows on "i3.jpg"') && e.includes('story-1'))
    ).toBe(true);
  });

  it('collectNonTestSourceFiles discovers nested map components and data modules while excluding test files', () => {
    const repoRoot = path.resolve(import.meta.dirname, '..');
    const dataFiles = collectNonTestSourceFiles(path.join(repoRoot, 'src', 'data'), repoRoot).map(
      ([rel]) => rel
    );
    const componentFiles = collectNonTestSourceFiles(
      path.join(repoRoot, 'src', 'components'),
      repoRoot
    ).map(([rel]) => rel);

    expect(dataFiles).toContain('src/data/storyNarrativePolish.ts');
    expect(dataFiles).toContain('src/data/walkthroughs.ts');
    expect(dataFiles.some((f) => f.endsWith('.test.ts') || f.endsWith('.test.tsx'))).toBe(false);

    expect(componentFiles).toContain('src/components/map/HistoricMapRightRail.tsx');
    expect(componentFiles).toContain('src/components/map/MobileMapPinCard.tsx');
    expect(componentFiles.some((f) => f.endsWith('.test.ts') || f.endsWith('.test.tsx'))).toBe(
      false
    );
  });

  it('validateStoryNarrativePolish enforces maximum 1 inline photo cue per paragraph', () => {
    const manifestByFile = new Map([
      ['c1.jpg', { file: 'c1.jpg' }],
      ['p1.jpg', { file: 'p1.jpg' }],
      ['p2.jpg', { file: 'p2.jpg' }],
    ]);
    const errs = validateStoryNarrativePolish({
      stories: [{ id: 'story-1', heroImageFile: 'c1.jpg', paragraphs: ['P0', 'P1'] }],
      manifestByFile,
      comparisonPairIds: new Set(),
      storyInlinePhotos: {
        'story-1': [
          {
            file: 'p1.jpg',
            paragraphIndex: 0,
            whatItShows: 'First photo for paragraph 0.',
            whyItMatters: 'First unique caption.',
          },
          {
            file: 'p2.jpg',
            paragraphIndex: 0,
            whatItShows: 'Second photo stacked on paragraph 0.',
            whyItMatters: 'Second unique caption.',
          },
        ],
      },
    });
    expect(
      errs.some((e) => e.includes('paragraphIndex 0 has 2 inline photo cues (maximum 1)'))
    ).toBe(true);
  });

  it('validatePublicIsolationAndWalkCopy checks public story audio segments and all nested publicLandmark string fields', () => {
    const errs = validatePublicIsolationAndWalkCopy({
      publicStories: [{ id: 'bucknall-canal', title: 'Caldon Canal', paragraphs: ['Clean copy.'] }],
      publicLandmarks: [
        {
          id: 'bucknall-station',
          title: 'Bucknall Station',
          shortTitle: 'Bucknall Station',
          summary: 'Clean summary.',
          extraNotes: 'Walk south toward 962 Leek Road.',
          nested: { details: ['Opposite Trent Terrace frontage.'] },
        },
      ],
      audioNarrationScripts: {
        tracks: {
          'story:bucknall-canal': {
            slug: 'story-bucknall-canal',
            segments: ['Caldon Canal.', 'Walk past Trent Terrace to reach the lock.'],
          },
          'story:962-leek-road-trent-terrace': {
            slug: 'story-962-leek-road-trent-terrace',
            segments: ['962 Leek Road and Trent Terrace private story is allowed.'],
          },
        },
      },
    });
    expect(
      errs.some((e) => e.includes('audioNarrationScripts:story:bucknall-canal.segments[1]'))
    ).toBe(true);
    expect(errs.some((e) => e.includes('962-leek-road-trent-terrace'))).toBe(false);
    expect(errs.some((e) => e.includes('landmark:bucknall-station extraNotes'))).toBe(true);
    expect(errs.some((e) => e.includes('landmark:bucknall-station nested.details[0]'))).toBe(true);
  });
});
