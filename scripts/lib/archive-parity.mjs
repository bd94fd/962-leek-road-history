/**
 * Pure parity validators shared by scripts/validate-archive.mjs and unit tests.
 */

export function validateLandingCounts(
  landingDataContent,
  { sourcesCount, galleryCount, videosCount, storiesCount }
) {
  const errors = [];
  if (!landingDataContent) return errors;

  const checks = [
    {
      name: 'SOURCES_COUNT',
      expected: sourcesCount,
      label: 'live SOURCES count',
    },
    {
      name: 'GALLERY_COUNT',
      expected: galleryCount,
      label: 'imageManifest.json count',
    },
    {
      name: 'VIDEOS_COUNT',
      expected: videosCount,
      label: 'overviewData.ts VIDEOS count',
      skipIfZero: true,
    },
    {
      name: 'STORIES_COUNT',
      expected: storiesCount,
      label: 'localStories.ts LOCAL_STORIES count',
      skipIfZero: true,
    },
  ];

  for (const check of checks) {
    const match = landingDataContent.match(
      new RegExp(`export\\s+const\\s+${check.name}\\s*=\\s*(\\d+)\\s*;`)
    );
    if (!match) {
      errors.push(`src/data/landingData.ts: missing numeric ${check.name} export`);
    } else if (!(check.skipIfZero && check.expected === 0) && Number(match[1]) !== check.expected) {
      errors.push(
        `src/data/landingData.ts: ${check.name} (${match[1]}) does not match ${check.label} (${check.expected})`
      );
    }
  }

  return errors;
}

/**
 * Parse Section 9 rows from docs/962_leek_road_dossier.md and verify date, title,
 * and count parity against src/data/timelineData.ts.
 */
export function validateDossierSection9Parity(dossierContent, timelineEntries) {
  const errors = [];
  const section9Match = dossierContent.match(
    /## 9\. (?:Chronological Timeline|Timeline of the Site[^\n]*)([\s\S]*?)(?:\n## \d+\.|\n---)/
  );
  if (!section9Match) {
    errors.push('docs/962_leek_road_dossier.md: could not locate Section 9 timeline table');
    return errors;
  }

  const section9Body = section9Match[1];
  const headerCountMatch = section9Body.match(/all\s+\*\*(\d+)\s+verified timeline entries\*\*/i);
  if (headerCountMatch && Number(headerCountMatch[1]) !== timelineEntries.length) {
    errors.push(
      `docs/962_leek_road_dossier.md: Section 9 header states ${headerCountMatch[1]} verified timeline entries, expected ${timelineEntries.length}`
    );
  }

  const dossierRows = [];
  for (const line of section9Body.split(/\r?\n/)) {
    if (!line.trim().startsWith('|')) continue;
    const cells = line
      .trim()
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((cell) => cell.trim());
    if (cells.length < 2) continue;
    const dateMatch = cells[0].match(/^\*\*(.+?)\*\*$/);
    if (!dateMatch) continue;
    const titleMatch = cells[1].match(/^\*\*(.+?)\*\*\s*:/);
    dossierRows.push({
      year: dateMatch[1].trim(),
      title: titleMatch ? titleMatch[1].trim() : '',
    });
  }

  if (dossierRows.length !== timelineEntries.length) {
    errors.push(
      `docs/962_leek_road_dossier.md: Section 9 has ${dossierRows.length} rows, expected ${timelineEntries.length} to match src/data/timelineData.ts`
    );
  }

  const minLen = Math.min(dossierRows.length, timelineEntries.length);
  for (let i = 0; i < minLen; i++) {
    const row = dossierRows[i];
    const ev = timelineEntries[i];
    if (row.year !== ev.year) {
      errors.push(
        `docs/962_leek_road_dossier.md: Section 9 row #${i + 1} date "${row.year}" does not match timelineData.ts "${ev.year}" (${ev.id})`
      );
    }
    if (row.title !== ev.title) {
      errors.push(
        `docs/962_leek_road_dossier.md: Section 9 row #${i + 1} title "${row.title}" does not match timelineData.ts "${ev.title}" (${ev.id})`
      );
    }
  }

  return errors;
}

/**
 * Verify live-summary counts in docs/962_leek_road_dossier.md Section 11 without
 * false-failing on historical Wave changelog bullets.
 */
export function validateDossierLiveSummaryParity(
  dossierContent,
  {
    storiesCount,
    audioTracksCount,
    audioFilesCount,
    verifiedResidentsCount,
    statutoryTotal,
    conservationAreaCount,
    registeredParkCount,
    gradeIIStarCount,
    gradeIICount,
    scheduledMonumentCount,
  }
) {
  const errors = [];

  const liveBlockMatch = dossierContent.match(
    /- \*\*Live Archive Scale, Deduplicated Source Ledger & Interactive Guides[\s\S]*?(?=\n- \*\*Wave |\n- \*\*Statutory Heritage|\n## )/
  );
  if (!liveBlockMatch) {
    errors.push(
      'docs/962_leek_road_dossier.md: missing "Live Archive Scale, Deduplicated Source Ledger & Interactive Guides" summary block'
    );
  } else {
    const block = liveBlockMatch[0];
    const storiesBulletMatch = block.match(/^\s*-\s+\*\*(\d+)\s+Local Stories\b[^\n]*/m);
    if (!storiesBulletMatch) {
      errors.push(
        `docs/962_leek_road_dossier.md: live summary block is missing the "**${storiesCount} Local Stories" bullet line`
      );
    } else if (Number(storiesBulletMatch[1]) !== storiesCount) {
      errors.push(
        `docs/962_leek_road_dossier.md: Local Stories bullet line states "${storiesBulletMatch[1]} Local Stories", expected "${storiesCount} Local Stories"`
      );
    }
    if (
      !new RegExp(
        `\\b${audioTracksCount}\\s+Audio Tour Tracks\\s*\\(${audioFilesCount}\\s+MP3 narrations\\b`
      ).test(block)
    ) {
      errors.push(
        `docs/962_leek_road_dossier.md: live summary block does not state "${audioTracksCount} Audio Tour Tracks (${audioFilesCount} MP3 narrations"`
      );
    }
    if (!new RegExp(`\\b${verifiedResidentsCount}\\s+verified resident records\\b`).test(block)) {
      errors.push(
        `docs/962_leek_road_dossier.md: live summary block does not state "${verifiedResidentsCount} verified resident records"`
      );
    }
  }

  const statutoryLineMatch = dossierContent.match(
    /- \*\*Statutory Heritage & Planning Designations[^\n]*/
  );
  if (!statutoryLineMatch) {
    errors.push(
      'docs/962_leek_road_dossier.md: missing "Statutory Heritage & Planning Designations" live summary line'
    );
  } else {
    const line = statutoryLineMatch[0];
    const statutoryChecks = [
      {
        pattern: new RegExp(`\\b${statutoryTotal}\\s+statutory heritage records\\b`),
        expected: `${statutoryTotal} statutory heritage records`,
      },
      {
        pattern: new RegExp(`\\*\\*${conservationAreaCount}\\s+Conservation Areas\\*\\*`),
        expected: `**${conservationAreaCount} Conservation Areas**`,
      },
      {
        pattern: new RegExp(
          `\\*\\*${registeredParkCount}\\s+Grade II\\* Registered Park and Garden\\*\\*`
        ),
        expected: `**${registeredParkCount} Grade II* Registered Park and Garden**`,
      },
      {
        pattern: new RegExp(`\\*\\*${gradeIIStarCount}\\s+Grade II\\* Listed Buildings\\*\\*`),
        expected: `**${gradeIIStarCount} Grade II* Listed Buildings**`,
      },
      {
        pattern: new RegExp(`\\*\\*${gradeIICount}\\s+Grade II Listed Buildings\\*\\*`),
        expected: `**${gradeIICount} Grade II Listed Buildings**`,
      },
      {
        pattern: new RegExp(`\\*\\*${scheduledMonumentCount}\\s+Scheduled Monuments\\*\\*`),
        expected: `**${scheduledMonumentCount} Scheduled Monuments**`,
      },
    ];
    for (const check of statutoryChecks) {
      if (!check.pattern.test(line)) {
        errors.push(
          `docs/962_leek_road_dossier.md: Statutory Heritage summary line does not state "${check.expected}"`
        );
      }
    }
  }

  return errors;
}

const RETIRED_3DOOR_DOC_PATTERNS = [
  { pattern: /\b3-door\b/i, label: '3-door' },
  { pattern: /\b3 clear primary doors\b/i, label: '3 clear primary doors' },
  { pattern: /\bFamily Walk Stamp Book\b/i, label: 'Family Walk Stamp Book' },
  { pattern: /\bLook Around You\b/i, label: 'Look Around You' },
  { pattern: /\bTrails & Passport\b/i, label: 'Trails & Passport' },
];

/**
 * Enforce 2-tab Stories-first public navigation + unlisted #private/962 documentation
 * parity across DESIGN.md, README.md, and AGENTS.md while rejecting regressions back
 * to retired 3-door public UI claims.
 */
export function validateTwoTabDocsParity({ designContent, readmeContent, agentsContent }) {
  const errors = [];

  const navLineMatch = designContent.match(/^.*sticky top navigation bar.*$/im);
  if (!navLineMatch) {
    errors.push('DESIGN.md: missing sticky top navigation bar description');
  } else {
    const navLine = navLineMatch[0];
    if (/(?:,\s*|\b)Videos(?:\s*,|\b)/.test(navLine)) {
      errors.push('DESIGN.md: sticky navigation bar must not list a standalone "Videos" tab');
    }
    for (const requiredPublicDoor of ['Stories', 'Map']) {
      if (!navLine.includes(requiredPublicDoor)) {
        errors.push(
          `DESIGN.md: sticky navigation bar description is missing public door "${requiredPublicDoor}"`
        );
      }
    }
    if (!/#private\/962/.test(navLine) || !/unlisted/i.test(navLine)) {
      errors.push(
        'DESIGN.md: navigation description must explicitly document unlisted "#private/962"'
      );
    }
  }

  for (const [docLabel, content] of [
    ['DESIGN.md', designContent],
    ['README.md', readmeContent],
    ['AGENTS.md', agentsContent],
  ]) {
    if (!content) continue;
    for (const requiredToken of ['Stories', 'Map', '#private/962', '962 & Archive']) {
      if (!content.includes(requiredToken)) {
        errors.push(
          `${docLabel}: missing required 2-tab / unlisted private route reference "${requiredToken}"`
        );
      }
    }
    if (!/unlisted/i.test(content)) {
      errors.push(`${docLabel}: must describe #private/962 (962 & Archive) as unlisted`);
    }
    for (const { pattern, label } of RETIRED_3DOOR_DOC_PATTERNS) {
      if (pattern.test(content)) {
        errors.push(
          `${docLabel}: contains retired 3-door public UI claim "${label}" (site is 2-tab Stories + Map plus unlisted #private/962)`
        );
      }
    }
  }

  return errors;
}

/**
 * Enforce global uniqueness of heroImageFile covers across all stories and landingHeroMedia.json.
 */
export function validateCrossStoryUniqueCovers({ stories, landingHeroFile }) {
  const errors = [];
  const seen = new Map();
  if (landingHeroFile) {
    seen.set(landingHeroFile, 'landingHeroMedia.json');
  }
  for (const story of stories || []) {
    const file = story?.heroImageFile;
    if (!file) continue;
    if (seen.has(file)) {
      errors.push(
        `Story cover uniqueness guardrail (${story.id}): duplicate heroImageFile "${file}" already used by "${seen.get(file)}"`
      );
    } else {
      seen.set(file, story.id);
    }
  }
  return errors;
}

/**
 * Enforce wider_potteries_unpinned isolation from mapCoords and localStories.ts.
 */
export function validateWiderPotteriesIsolation({ manifestEntries, storyFiles }) {
  const errors = [];
  for (const entry of manifestEntries || []) {
    if (entry?.linkageScope !== 'wider_potteries_unpinned') continue;
    if (entry.mapCoords !== undefined && entry.mapCoords !== null) {
      errors.push(
        `src/data/imageManifest.json (${entry.file}): linkageScope "wider_potteries_unpinned" must not carry mapCoords`
      );
    }
    if (storyFiles?.has(entry.file)) {
      errors.push(
        `src/data/imageManifest.json (${entry.file}): linkageScope "wider_potteries_unpinned" must not appear in src/data/localStories.ts`
      );
    }
  }
  return errors;
}

/**
 * Collect actively cited source IDs across all primary data modules for Check 13f
 * secondary-lead leak scanning (excluding UNCONFIRMED_LEADS).
 */
export function collectActiveSourceIds({
  timeline = [],
  stories = [],
  mapLandmarks = [],
  historicAerialViews = [],
  bgsBoreholes = [],
  statutoryHeritageRecords = [],
  keyFacts = [],
  auditCorrections = [],
  overviewContextItems = [],
  geologySourceIds = [],
  videos = [],
  soldPrices962 = [],
  terraceSales = [],
  terraceEpcOnly = [],
  comparisonPairs = [],
  residents = [],
  modernResidents = [],
  checklist = [],
  followUpTasks = [],
  terraceBays = [],
}) {
  const active = new Set();
  const collectFrom = (items) => {
    for (const item of items || []) {
      for (const sid of item?.sourceIds || []) {
        if (typeof sid === 'string' && sid) active.add(sid);
      }
      if (typeof item?.sourceId === 'string' && item.sourceId) {
        active.add(item.sourceId);
      }
    }
  };

  collectFrom(timeline);
  collectFrom(stories);
  collectFrom(mapLandmarks);
  collectFrom(historicAerialViews);
  collectFrom(bgsBoreholes);
  collectFrom(statutoryHeritageRecords);
  collectFrom(keyFacts);
  collectFrom(auditCorrections);
  collectFrom(overviewContextItems);
  collectFrom(videos);
  for (const sid of geologySourceIds || []) {
    if (typeof sid === 'string' && sid) active.add(sid);
  }
  collectFrom(soldPrices962);
  collectFrom(terraceSales);
  collectFrom(terraceEpcOnly);
  collectFrom(comparisonPairs);
  collectFrom(residents);
  collectFrom(modernResidents);
  collectFrom(checklist);
  collectFrom(followUpTasks);
  collectFrom(terraceBays);
  return active;
}

const PR176_FORBIDDEN_STORIES_UI_PATTERNS = [
  { pattern: /Local Words Explained/i, label: 'Local Words Explained' },
  { pattern: /Who Lived Nearby\?/i, label: 'Who Lived Nearby?' },
  { pattern: /\bwalking stories\b/i, label: 'walking stories' },
  {
    pattern: /\bStop\s+(?:\d+|\$\{[^}]+\}|\{[^}]+\})\s+of\s+(?:\d+|\$\{[^}]+\}|\{[^}]+\})/i,
    label: 'Stop X of Y',
    allowlistedFiles: new Set(['src/components/map/HistoricMapRightRail.tsx']),
  },
];

/**
 * PR #176 regression guard: block re-introducing removed Stories UI sections and framing
 * across public Stories UI files.
 */
export function validatePr176StoriesUiRegressions(filesMap) {
  const errors = [];
  for (const [relPath, content] of Object.entries(filesMap || {})) {
    if (!content) continue;
    const stripped = content
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
    for (const { pattern, label, allowlistedFiles } of PR176_FORBIDDEN_STORIES_UI_PATTERNS) {
      if (allowlistedFiles?.has(relPath)) continue;
      if (pattern.test(stripped)) {
        errors.push(
          `PR #176 Stories regression guard (${relPath}): forbidden retired Stories UI phrase "${label}"`
        );
      }
    }
  }
  return errors;
}

/**
 * Validate PR #176 inline Story photos and strict same-place Then & Now entries.
 */
export function validateStoryNarrativePolish({
  stories,
  manifestByFile,
  comparisonPairIds,
  storyInlinePhotos,
  storySamePlaceComparisons,
  getInlinePhotosForStory,
  filterSamePlaceComparisonIdsForStory,
  getSamePlaceComparisonExplanation,
}) {
  const errors = [];
  const validStoryIds = new Set((stories || []).map((story) => story.id));

  if (storyInlinePhotos && typeof storyInlinePhotos === 'object') {
    for (const storyId of Object.keys(storyInlinePhotos)) {
      if (!validStoryIds.has(storyId)) {
        errors.push(
          `src/data/storyNarrativePolish.ts (${storyId}): orphan STORY_INLINE_PHOTOS key does not match any story in LOCAL_STORIES`
        );
      }
    }
  }

  if (storySamePlaceComparisons && typeof storySamePlaceComparisons === 'object') {
    for (const [storyId, entries] of Object.entries(storySamePlaceComparisons)) {
      if (!validStoryIds.has(storyId)) {
        errors.push(
          `src/data/storyNarrativePolish.ts (${storyId}): orphan STORY_SAME_PLACE_COMPARISONS key does not match any story in LOCAL_STORIES`
        );
        continue;
      }
      for (const entry of entries || []) {
        const pairId = entry?.pairId;
        if (!comparisonPairIds.has(pairId)) {
          errors.push(
            `src/data/storyNarrativePolish.ts (${storyId}): same-place comparison "${pairId}" not found in COMPARISON_PAIRS`
          );
        }
        if (
          !String(entry?.whatYouAreLookingAt ?? '').trim() ||
          !String(entry?.whyItChanged ?? '').trim()
        ) {
          errors.push(
            `src/data/storyNarrativePolish.ts (${storyId}): same-place comparison "${pairId}" is missing whatYouAreLookingAt or whyItChanged`
          );
        }
      }
    }
  }

  const allPairIds = [...comparisonPairIds];

  for (const story of stories || []) {
    const inlinePhotos =
      storyInlinePhotos?.[story.id] ||
      (typeof getInlinePhotosForStory === 'function' ? getInlinePhotosForStory(story.id) : []) ||
      [];
    const seenInlineFiles = new Set();
    const paragraphCount = Array.isArray(story.paragraphs) ? story.paragraphs.length : 0;

    for (const cue of inlinePhotos) {
      const entry = manifestByFile.get(cue.file);
      if (!entry) {
        errors.push(
          `src/data/storyNarrativePolish.ts (${story.id}): inline photo "${cue.file}" not found in imageManifest.json`
        );
      } else if (entry.linkageScope === 'wider_potteries_unpinned') {
        errors.push(
          `src/data/storyNarrativePolish.ts (${story.id}): inline photo "${cue.file}" has linkageScope "wider_potteries_unpinned"`
        );
      }
      if (seenInlineFiles.has(cue.file)) {
        errors.push(
          `src/data/storyNarrativePolish.ts (${story.id}): duplicate inline photo "${cue.file}"`
        );
      }
      seenInlineFiles.add(cue.file);
      if (
        !Number.isInteger(cue.paragraphIndex) ||
        cue.paragraphIndex < 0 ||
        (paragraphCount > 0 && cue.paragraphIndex >= paragraphCount)
      ) {
        errors.push(
          `src/data/storyNarrativePolish.ts (${story.id}): inline photo "${cue.file}" has out-of-range paragraphIndex ${cue.paragraphIndex}`
        );
      }
      if (!String(cue.whatItShows ?? '').trim() || !String(cue.whyItMatters ?? '').trim()) {
        errors.push(
          `src/data/storyNarrativePolish.ts (${story.id}): inline photo "${cue.file}" must have non-empty whatItShows and whyItMatters`
        );
      }
    }

    if (!storySamePlaceComparisons && typeof filterSamePlaceComparisonIdsForStory === 'function') {
      const samePlaceIds = filterSamePlaceComparisonIdsForStory(story.id, allPairIds) || [];
      for (const pairId of samePlaceIds) {
        if (!comparisonPairIds.has(pairId)) {
          errors.push(
            `src/data/storyNarrativePolish.ts (${story.id}): same-place comparison "${pairId}" not found in COMPARISON_PAIRS`
          );
        }
        const explanation =
          typeof getSamePlaceComparisonExplanation === 'function'
            ? getSamePlaceComparisonExplanation(story.id, pairId)
            : null;
        if (
          !explanation ||
          !String(explanation.whatYouAreLookingAt ?? '').trim() ||
          !String(explanation.whyItChanged ?? '').trim()
        ) {
          errors.push(
            `src/data/storyNarrativePolish.ts (${story.id}): same-place comparison "${pairId}" is missing whatYouAreLookingAt or whyItChanged`
          );
        }
      }
    }
  }

  return errors;
}
