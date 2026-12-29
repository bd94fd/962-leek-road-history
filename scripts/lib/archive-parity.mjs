import fs from 'node:fs';
import path from 'node:path';

/**
 * Pure parity validators shared by scripts/validate-archive.mjs and unit tests.
 */

/**
 * Recursively collect all non-test .ts/.tsx files under `dir`, returning `[relPosixPath, content]` pairs
 * sorted deterministically. Excludes `*.test.ts`, `*.test.tsx`, `test/`, and `__tests__/`.
 */
export function collectNonTestSourceFiles(dir, rootDir) {
  if (!dir || !fs.existsSync(dir)) return [];
  const results = [];
  const walk = (currentDir) => {
    for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === 'test' || entry.name === '__tests__') continue;
        walk(fullPath);
      } else if (
        (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) &&
        !entry.name.endsWith('.test.ts') &&
        !entry.name.endsWith('.test.tsx')
      ) {
        const rel = path.relative(rootDir, fullPath).replaceAll('\\', '/');
        results.push([rel, fs.readFileSync(fullPath, 'utf8')]);
      }
    }
  };
  walk(dir);
  results.sort(([a], [b]) => a.localeCompare(b));
  return results;
}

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

const LEGITIMATE_PHOTO_PRINT_PHRASES_RE =
  /\b(?:gelatin\s+silver\s+print|albumen\s+print|bromide\s+print|press\s+print|produced\s+from\s+a\s+(?:\w+\s+)?print|prints\s*&\s*photographs\s+division|photograph\s+or\s+print|film\s+poster\s+still)\b/gi;

const NON_PHOTOGRAPHIC_MEDIUM_RE =
  /\b(engraving|woodcut|wood engraving|lithograph|etching|etchings|aquatint|mezzotint|print|illustration|drawing|sketch|caricature|cartoon|oil painting|painting|watercolour|watercolor|water colour|poster|playbill|diagram|floorplan|floor plan)\b/i;

const NON_PHOTOGRAPHIC_MAP_PLAN_RE = /\b(map|plan)\b/i;

const BOILERPLATE_WHY_IT_MATTERS_RE = /^Adds a verified\b/i;

/**
 * Detect whether an imageManifest entry describes a non-photographic medium
 * (engraving, woodcut, painting, watercolour, poster, playbill, diagram, map, or plan)
 * while allowing legitimate photographic print terms.
 */
function detectNonPhotographicMedium(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const captionAlt = `${entry.caption ?? ''} ${entry.alt ?? ''}`.replace(
    LEGITIMATE_PHOTO_PRINT_PHRASES_RE,
    ' '
  );
  const combined = `${captionAlt} ${entry.category ?? ''} ${entry.source ?? ''}`.replace(
    LEGITIMATE_PHOTO_PRINT_PHRASES_RE,
    ' '
  );
  const mediumMatch = combined.match(NON_PHOTOGRAPHIC_MEDIUM_RE);
  if (mediumMatch) return mediumMatch[0];
  // Check bounded map/plan terms against caption and alt (excluding the "Maps & Aerials" category used by aerial photographs)
  const mapPlanMatch = captionAlt.match(NON_PHOTOGRAPHIC_MAP_PLAN_RE);
  if (mapPlanMatch) return mapPlanMatch[0];
  return null;
}

/**
 * Parse a strict pre-2000 capture year from an imageManifest entry date.
 * Strips parenthetical notes and rejects any date containing a year >= 2000
 * (e.g. "1998-2005" or "2024 photo of 1880 bridge") while allowing pre-2000 decades like "c.1950s".
 */
function extractPre2000CaptureYear(dateValue) {
  const cleaned = String(dateValue ?? '').replace(/\([^)]*\)/g, ' ');
  const matches = [...cleaned.matchAll(/(?<!\d)(1[789]\d{2}|20\d{2})(?!\d)/g)].map((m) =>
    Number(m[1])
  );
  if (matches.length === 0) return null;
  if (matches.some((year) => year >= 2000)) return null;
  return Math.min(...matches);
}

/**
 * Enforce that every Story heroImageFile (and optional landingHeroFile) is a photographic plate.
 */
export function validateStoryCoverPhotographicMedium({
  stories,
  manifestByFile,
  landingHeroFile = null,
}) {
  const errors = [];
  if (landingHeroFile) {
    const heroEntry = manifestByFile?.get(landingHeroFile);
    const heroMatch = detectNonPhotographicMedium(heroEntry);
    if (heroMatch) {
      errors.push(
        `Story cover medium guardrail (landingHeroMedia.json): heroImageFile "${landingHeroFile}" appears to be a non-photographic "${heroMatch}" in imageManifest.json — use a verified photograph as landing hero`
      );
    }
  }
  for (const story of stories || []) {
    const file = story?.heroImageFile;
    if (!file) continue;
    const entry = manifestByFile?.get(file);
    if (!entry) continue;
    const match = detectNonPhotographicMedium(entry);
    if (match) {
      errors.push(
        `Story cover medium guardrail (${story.id}): heroImageFile "${file}" appears to be a non-photographic "${match}" in imageManifest.json — use a verified photograph as Story cover`
      );
    }
  }
  return errors;
}

/**
 * Enforce that every Story-linked map landmark pairs at least one pre-2000 historic photograph
 * in imageFile or secondaryImageFiles.
 */
export function validateStoryLandmarkHistoricPhotoPairing({ stories, landmarks, manifestByFile }) {
  const errors = [];
  const landmarkById = new Map((landmarks || []).map((lm) => [lm.id, lm]));
  for (const story of stories || []) {
    const lm = landmarkById.get(story?.landmarkId);
    if (!lm) continue;
    const files = [lm.imageFile, ...(lm.secondaryImageFiles ?? [])].filter(Boolean);
    const hasPre2000Photo = files.some((file) => {
      const entry = manifestByFile?.get(file);
      if (!entry) return false;
      if (detectNonPhotographicMedium(entry) !== null) return false;
      const year = extractPre2000CaptureYear(entry.date);
      return year !== null && year < 2000;
    });
    if (!hasPre2000Photo) {
      errors.push(
        `Story pin era guardrail (${story.id}): linked landmark "${lm.id}" has no pre-2000 historic photograph in imageFile or secondaryImageFiles`
      );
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
  const globalStoryPhotoOwners = new Map();
  const seenWhyItMatters = new Map();
  const seenWhatItShows = new Map();

  for (const story of stories || []) {
    if (story.heroImageFile) {
      const priorOwner = globalStoryPhotoOwners.get(story.heroImageFile);
      if (priorOwner && priorOwner !== story.id) {
        errors.push(
          `src/data/storyNarrativePolish.ts (${story.id}): hero photo "${story.heroImageFile}" is reused across stories (already used by "${priorOwner}")`
        );
      } else {
        globalStoryPhotoOwners.set(story.heroImageFile, story.id);
      }
    }

    const inlinePhotos =
      storyInlinePhotos?.[story.id] ||
      (typeof getInlinePhotosForStory === 'function' ? getInlinePhotosForStory(story.id) : []) ||
      [];
    const seenInlineFiles = new Set();
    const paragraphCount = Array.isArray(story.paragraphs) ? story.paragraphs.length : 0;
    const cueCountByParagraph = new Map();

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
      const priorOwner = globalStoryPhotoOwners.get(cue.file);
      if (priorOwner && priorOwner !== story.id) {
        errors.push(
          `src/data/storyNarrativePolish.ts (${story.id}): inline photo "${cue.file}" is reused across stories (already used by "${priorOwner}")`
        );
      } else {
        globalStoryPhotoOwners.set(cue.file, story.id);
      }
      if (
        !Number.isInteger(cue.paragraphIndex) ||
        cue.paragraphIndex < 0 ||
        (paragraphCount > 0 && cue.paragraphIndex >= paragraphCount)
      ) {
        errors.push(
          `src/data/storyNarrativePolish.ts (${story.id}): inline photo "${cue.file}" has out-of-range paragraphIndex ${cue.paragraphIndex}`
        );
      } else {
        cueCountByParagraph.set(
          cue.paragraphIndex,
          (cueCountByParagraph.get(cue.paragraphIndex) ?? 0) + 1
        );
      }
      const trimmedWhat = String(cue.whatItShows ?? '').trim();
      const trimmedWhy = String(cue.whyItMatters ?? '').trim();
      if (!trimmedWhat || !trimmedWhy) {
        errors.push(
          `src/data/storyNarrativePolish.ts (${story.id}): inline photo "${cue.file}" must have non-empty whatItShows and whyItMatters`
        );
      } else {
        if (BOILERPLATE_WHY_IT_MATTERS_RE.test(trimmedWhy)) {
          errors.push(
            `src/data/storyNarrativePolish.ts (${story.id}): boilerplate whyItMatters on "${cue.file}" — write a specific historical explanation`
          );
        }
        const normalizedWhat = trimmedWhat.toLowerCase().replace(/\s+/g, ' ');
        const priorWhat = seenWhatItShows.get(normalizedWhat);
        if (priorWhat) {
          const priorRef =
            priorWhat.storyId === story.id
              ? `"${priorWhat.file}"`
              : `"${priorWhat.file}" in "${priorWhat.storyId}"`;
          errors.push(
            `src/data/storyNarrativePolish.ts (${story.id}): duplicate whatItShows on "${cue.file}" (matches ${priorRef})`
          );
        } else {
          seenWhatItShows.set(normalizedWhat, { storyId: story.id, file: cue.file });
        }

        const normalizedWhy = trimmedWhy.toLowerCase().replace(/\s+/g, ' ');
        const priorWhy = seenWhyItMatters.get(normalizedWhy);
        if (priorWhy) {
          const priorRef =
            priorWhy.storyId === story.id
              ? `"${priorWhy.file}"`
              : `"${priorWhy.file}" in "${priorWhy.storyId}"`;
          errors.push(
            `src/data/storyNarrativePolish.ts (${story.id}): duplicate whyItMatters on "${cue.file}" (matches ${priorRef})`
          );
        } else {
          seenWhyItMatters.set(normalizedWhy, { storyId: story.id, file: cue.file });
        }
      }
    }

    for (const [paragraphIndex, count] of cueCountByParagraph.entries()) {
      if (count > 1) {
        errors.push(
          `src/data/storyNarrativePolish.ts (${story.id}): paragraphIndex ${paragraphIndex} has ${count} inline photo cues (maximum 1)`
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

const PUBLIC_PRIVATE_LEAK_RE =
  /(?:\b(?:Trent Terrace|962 Leek Road)\b|#\/*private\/962\b|[?&]view=private-962\b|\bview=private-962\b)/i;
const PUBLIC_WALK_PROMPT_RE = /\b(?:walk|walking|stroll|strolling)\b/i;
const PUBLIC_ARTIFACT_RETIRED_WALK_COPY_RE =
  /\b(?:Local History on Foot|family walking trails|walking stories)\b/i;

/**
 * Validate a public build artifact (such as a public `dist/data/stories/*.json`
 * manifest, `dist/index.html`, or `manifest.webmanifest`) against private `#private/962`
 * leaks (`Trent Terrace`, `962 Leek Road`, `#private/962`, `#/private/962`,
 * `view=private-962`) and retired walking-trail framing.
 */
export function validatePublicArtifactIsolation({ label, content, checkRetiredWalkCopy = true }) {
  const errors = [];
  if (typeof content !== 'string' || !content) return errors;
  if (PUBLIC_PRIVATE_LEAK_RE.test(content)) {
    errors.push(
      `Public isolation guard (${label}): must not mention "Trent Terrace", "962 Leek Road", or unlisted private routes ("#private/962", "#/private/962", "view=private-962")`
    );
  }
  if (checkRetiredWalkCopy && PUBLIC_ARTIFACT_RETIRED_WALK_COPY_RE.test(content)) {
    errors.push(
      `Public walk-copy guard (${label}): contains retired walking-trail copy ("Local History on Foot", "family walking trails", or "walking stories")`
    );
  }
  return errors;
}

const SPOTLIGHT_ERA_YEAR_LABELS = [
  '1836',
  '1837',
  '1845',
  '1848',
  '1849',
  '1880s',
  '1890',
  '1897',
  '1900',
  '1902',
  '1920s',
  '1930s',
  '1945',
  '1950s',
  '1967',
];

const PUBLIC_UI_WALK_FORBIDDEN_RULES = [
  {
    file: 'src/App.tsx',
    pattern: /True Local Stories Within Walking Distance/i,
    label: 'TAB_TITLES.explore retired walking title',
  },
  {
    file: 'src/components/map/usePrimaryMapOverlays.ts',
    pattern: /\bwalk\.(?:shortLabel|label)\b/,
    label: 'walk.shortLabel/walk.label in public map tooltips',
  },
  {
    file: 'src/components/map/HistoricMapDirectories.tsx',
    pattern: /\bwalk\.(?:shortLabel|label)\b/,
    label: 'walk.shortLabel/walk.label in map landmark directory',
  },
  {
    file: 'src/components/map/HistoricMapBanners.tsx',
    pattern: /\bwalk\.(?:shortLabel|label)\b/,
    label: 'walk.shortLabel/walk.label in map banners',
  },
  {
    file: 'src/components/map/HistoricMapBanners.tsx',
    pattern: /Live walking controls/i,
    label: 'aria-label="Live walking controls"',
  },
  {
    file: 'src/components/map/HistoricMapRightRail.tsx',
    pattern: /opens walking directions|tour walking route/i,
    label: 'retired walking directions screen-reader copy',
  },
];

/**
 * Enforce full #private/962 isolation (zero Trent Terrace / 962 Leek Road leaks)
 * and zero retired walking framing across all public stories, spotlight banners,
 * public map landmark summaries, and public UI titles/labels.
 */
export function validatePublicIsolationAndWalkCopy({
  publicStories = [],
  publicLandmarks = [],
  storyInlinePhotos = {},
  storySamePlaceComparisons = {},
  audioNarrationScripts = null,
  getInlinePhotosForStory,
  getStoryMapSpotlightContext,
  uiFilesMap = {},
}) {
  const errors = [];
  const publicStoryIds = new Set(publicStories.map((story) => story.id));

  for (const story of publicStories) {
    const checkPrivate = (fieldLabel, value) => {
      if (typeof value === 'string' && PUBLIC_PRIVATE_LEAK_RE.test(value)) {
        errors.push(
          `Public isolation guard (story:${story.id} ${fieldLabel}): must not mention "Trent Terrace" or "962 Leek Road"`
        );
      }
    };

    checkPrivate('title', story.title);
    checkPrivate('hook', story.hook);
    if (Array.isArray(story.paragraphs)) {
      story.paragraphs.forEach((p, idx) => {
        checkPrivate(`paragraphs[${idx}]`, p);
      });
    }
    checkPrivate('spotToday', story.spotToday);
    checkPrivate('didYouKnow', story.didYouKnow);
    if (Array.isArray(story.openQuestions)) {
      story.openQuestions.forEach((q, idx) => {
        checkPrivate(`openQuestions[${idx}].question`, q?.question);
        checkPrivate(`openQuestions[${idx}].clue`, q?.clue);
      });
    }
    if (Array.isArray(story.matchedFilms)) {
      story.matchedFilms.forEach((f, idx) => {
        checkPrivate(`matchedFilms[${idx}].matchNote`, f?.matchNote);
      });
    }

    const inlinePhotos =
      storyInlinePhotos?.[story.id] ||
      (typeof getInlinePhotosForStory === 'function' ? getInlinePhotosForStory(story.id) : []) ||
      [];
    inlinePhotos.forEach((cue, idx) => {
      checkPrivate(`inlinePhotos[${idx}].whatItShows`, cue?.whatItShows);
      checkPrivate(`inlinePhotos[${idx}].whyItMatters`, cue?.whyItMatters);
    });

    if (typeof story.hook === 'string' && PUBLIC_WALK_PROMPT_RE.test(story.hook)) {
      errors.push(
        `Public walk-copy guard (story:${story.id} hook): contains retired walking framing`
      );
    }
    if (typeof story.spotToday === 'string' && PUBLIC_WALK_PROMPT_RE.test(story.spotToday)) {
      errors.push(
        `Public walk-copy guard (story:${story.id} spotToday): contains retired walking framing`
      );
    }
  }

  for (const [storyId, entries] of Object.entries(storySamePlaceComparisons || {})) {
    if (!publicStoryIds.has(storyId)) continue;
    (entries || []).forEach((entry, idx) => {
      if (
        typeof entry?.whatYouAreLookingAt === 'string' &&
        PUBLIC_PRIVATE_LEAK_RE.test(entry.whatYouAreLookingAt)
      ) {
        errors.push(
          `Public isolation guard (storySamePlaceComparisons:${storyId}[${idx}].whatYouAreLookingAt): must not mention "Trent Terrace" or "962 Leek Road"`
        );
      }
      if (
        typeof entry?.whyItChanged === 'string' &&
        PUBLIC_PRIVATE_LEAK_RE.test(entry.whyItChanged)
      ) {
        errors.push(
          `Public isolation guard (storySamePlaceComparisons:${storyId}[${idx}].whyItChanged): must not mention "Trent Terrace" or "962 Leek Road"`
        );
      }
    });
  }

  if (typeof getStoryMapSpotlightContext === 'function') {
    for (const yearLabel of SPOTLIGHT_ERA_YEAR_LABELS) {
      const ctx = getStoryMapSpotlightContext(
        {
          id: 'public-sample-story',
          title: 'Sample Public Story',
          era: yearLabel,
          spotToday: 'Look along Leek Road in Bucknall.',
          landmark: { title: 'Bucknall & Northwood Station', shortTitle: 'Bucknall Station' },
        },
        {
          yearLabel,
          eraTitle: `${yearLabel} Historic Map`,
          mapId: `map-${yearLabel}`,
          defaultOpacity: 0.7,
        }
      );
      if (typeof ctx?.eraWhy === 'string' && PUBLIC_PRIVATE_LEAK_RE.test(ctx.eraWhy)) {
        errors.push(
          `Public isolation guard (getStoryMapSpotlightContext:${yearLabel}): eraWhy must not mention "Trent Terrace" or "962 Leek Road"`
        );
      }
    }
  }

  const scriptTracks = audioNarrationScripts?.tracks || {};
  for (const storyId of publicStoryIds) {
    const track = scriptTracks[`story:${storyId}`];
    if (track && Array.isArray(track.segments)) {
      track.segments.forEach((seg, idx) => {
        if (typeof seg === 'string' && PUBLIC_PRIVATE_LEAK_RE.test(seg)) {
          errors.push(
            `Public isolation guard (audioNarrationScripts:story:${storyId}.segments[${idx}]): must not mention "Trent Terrace" or "962 Leek Road"`
          );
        }
      });
    }
  }

  const scanLandmarkStrings = (landmarkId, value, fieldPath) => {
    if (typeof value === 'string') {
      if (PUBLIC_PRIVATE_LEAK_RE.test(value)) {
        errors.push(
          `Public isolation guard (landmark:${landmarkId} ${fieldPath}): must not mention "Trent Terrace" or "962 Leek Road"`
        );
      }
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item, idx) => {
        scanLandmarkStrings(landmarkId, item, `${fieldPath}[${idx}]`);
      });
      return;
    }
    if (value && typeof value === 'object') {
      for (const [k, v] of Object.entries(value)) {
        const nextPath = fieldPath ? `${fieldPath}.${k}` : k;
        scanLandmarkStrings(landmarkId, v, nextPath);
      }
    }
  };

  for (const landmark of publicLandmarks) {
    if (!landmark || typeof landmark !== 'object') continue;
    scanLandmarkStrings(landmark.id, landmark, '');
  }

  for (const rule of PUBLIC_UI_WALK_FORBIDDEN_RULES) {
    const content = uiFilesMap?.[rule.file];
    if (!content) continue;
    const stripped = content
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
    if (rule.pattern.test(stripped)) {
      errors.push(`Public walk-copy guard (${rule.file}): forbidden ${rule.label}`);
    }
  }

  return errors;
}

const DISAMBIGUATION_CAVEAT_RE =
  /\((?:[^)]*\b(?:exclud(?:e|ed|ing)|distinct\s+from|not\s+(?:the\s+)?(?:Lincolnshire|Lindsey|Shropshire|Cambridgeshire|Kent|Lancashire|Essex|Nottinghamshire|Bristol|Warwickshire|Norton\s+Green|Baddeley\s+Green|Stockton\s+Brook)|homonym)[^)]*)\)/gi;

/**
 * Screens imageManifest.json entries, sources.ts entries, and localStories.ts stories
 * against all homonym patterns in src/data/homonymExclusions.json, honoring
 * corridorExceptions (e.g. Caldon Canal Stockton Brook lock flight) and explicit
 * disambiguation caveats.
 */
export function validateArchiveHomonymScreening({
  manifestEntries = [],
  sources = [],
  stories = [],
  storyNarrativePolish = null,
  timeline = [],
  mapData = null,
  comparisonPairs = [],
  overviewData = null,
  audioNarrationScripts = null,
  homonymPolicy,
}) {
  const errors = [];
  const patterns = Array.isArray(homonymPolicy?.homonymPatterns)
    ? homonymPolicy.homonymPatterns
    : [];
  if (patterns.length === 0) return errors;

  const homonymRe = new RegExp(patterns.join('|'), 'i');
  const exceptions = (homonymPolicy?.corridorExceptions || []).map((exc) => ({
    id: exc.id,
    patternRe: new RegExp(exc.pattern, 'gi'),
    requiredContextRe: new RegExp(exc.requiredContext, 'i'),
  }));

  const STOCKTON_BROOK_CORRIDOR_CONTEXT_RE =
    /\b(?:Caldon\s+Canal|upper\s+Caldon\s+valley|Stockton\s+Brook\s+(?:(?:Top\s+)?Lock|Pumping\s+Station|Waterworks)|Trent\s+valley\s+between\s+Bucknall\s+(?:&|and)\s+Stockton\s+Brook|Stoke\s+to\s+Leek\s+railway\s+line|Canal\s+maintenance\b[^.\n]*\bStockton\s+Brook|Moorlands\s+valley\s+at\s+Stockton\s+Brook)\b/i;

  const findHomonymMatch = (rawText) => {
    if (!rawText || typeof rawText !== 'string') return null;
    let cleaned = rawText.replace(DISAMBIGUATION_CAVEAT_RE, ' ');
    for (const exc of exceptions) {
      if (
        exc.requiredContextRe.test(rawText) ||
        (exc.id === 'caldon-canal-stockton-brook-flight' &&
          STOCKTON_BROOK_CORRIDOR_CONTEXT_RE.test(rawText))
      ) {
        cleaned = cleaned.replace(exc.patternRe, ' ');
      }
    }
    const match = cleaned.match(homonymRe);
    return match ? match[0] : null;
  };

  for (const entry of manifestEntries) {
    const text = [entry.caption, entry.alt, entry.archiveRef].filter(Boolean).join(' ');
    const hit = findHomonymMatch(text);
    if (hit) {
      errors.push(
        `src/data/imageManifest.json (${entry.file}): contains excluded homonym reference ("${hit}")`
      );
    }
  }

  for (const src of sources) {
    const text = [src.label, src.archiveRef, src.accessNote].filter(Boolean).join(' ');
    const hit = findHomonymMatch(text);
    if (hit) {
      errors.push(
        `src/data/sources.ts (${src.id}): contains excluded homonym reference ("${hit}")`
      );
    }
  }

  for (const story of stories) {
    const text = [
      story.title,
      story.hook,
      story.didYouKnow,
      story.spotToday,
      ...(story.paragraphs || []),
    ]
      .filter(Boolean)
      .join(' ');
    const hit = findHomonymMatch(text);
    if (hit) {
      errors.push(
        `src/data/localStories.ts (${story.id}): contains excluded homonym reference ("${hit}")`
      );
    }
  }

  if (storyNarrativePolish && typeof storyNarrativePolish === 'object') {
    const inlinePhotos =
      storyNarrativePolish.STORY_INLINE_PHOTOS || storyNarrativePolish.inlinePhotos || {};
    for (const [storyId, cues] of Object.entries(inlinePhotos)) {
      if (!Array.isArray(cues)) continue;
      for (const cue of cues) {
        const text = [cue?.whatItShows, cue?.whyItMatters].filter(Boolean).join(' ');
        const hit = findHomonymMatch(text);
        if (hit) {
          errors.push(
            `src/data/storyNarrativePolish.ts (${storyId}/${cue?.file ?? 'inline'}): contains excluded homonym reference ("${hit}")`
          );
        }
      }
    }
    const samePlace =
      storyNarrativePolish.STORY_SAME_PLACE_COMPARISONS ||
      storyNarrativePolish.samePlaceComparisons ||
      {};
    for (const [storyId, entries] of Object.entries(samePlace)) {
      if (!Array.isArray(entries)) continue;
      for (const entry of entries) {
        const text = [entry?.whatYouAreLookingAt, entry?.whyItChanged].filter(Boolean).join(' ');
        const hit = findHomonymMatch(text);
        if (hit) {
          errors.push(
            `src/data/storyNarrativePolish.ts (${storyId}/${entry?.pairId ?? 'comparison'}): contains excluded homonym reference ("${hit}")`
          );
        }
      }
    }
  }

  for (const ev of timeline || []) {
    const text = [ev?.title, ev?.detail, ev?.era].filter(Boolean).join(' ');
    const hit = findHomonymMatch(text);
    if (hit) {
      errors.push(
        `src/data/timelineData.ts (${ev?.id ?? ev?.year ?? 'event'}): contains excluded homonym reference ("${hit}")`
      );
    }
  }

  if (mapData && typeof mapData === 'object') {
    for (const lm of mapData.MAP_LANDMARKS || mapData.landmarks || []) {
      const text = [lm?.title, lm?.shortTitle, lm?.summary, lm?.era].filter(Boolean).join(' ');
      const hit = findHomonymMatch(text);
      if (hit) {
        errors.push(
          `src/data/mapData.ts (landmark:${lm?.id ?? 'unknown'}): contains excluded homonym reference ("${hit}")`
        );
      }
    }
    for (const ov of mapData.HISTORIC_OVERLAYS || mapData.historicOverlays || []) {
      const text = [ov?.label, ov?.shortLabel, ov?.description, ov?.attribution]
        .filter(Boolean)
        .join(' ');
      const hit = findHomonymMatch(text);
      if (hit) {
        errors.push(
          `src/data/mapData.ts (overlay:${ov?.id ?? 'unknown'}): contains excluded homonym reference ("${hit}")`
        );
      }
    }
    for (const tour of mapData.GUIDED_TOURS || mapData.guidedTours || []) {
      const tourText = [tour?.title, tour?.subtitle, tour?.description].filter(Boolean).join(' ');
      const tourHit = findHomonymMatch(tourText);
      if (tourHit) {
        errors.push(
          `src/data/mapData.ts (tour:${tour?.id ?? 'unknown'}): contains excluded homonym reference ("${tourHit}")`
        );
      }
      for (const stop of tour?.stops || []) {
        const stopText = [stop?.title, stop?.era, stop?.narrative, stop?.whatToLookFor]
          .filter(Boolean)
          .join(' ');
        const stopHit = findHomonymMatch(stopText);
        if (stopHit) {
          errors.push(
            `src/data/mapData.ts (tour:${tour?.id ?? 'unknown'}/${stop?.id ?? 'stop'}): contains excluded homonym reference ("${stopHit}")`
          );
        }
      }
    }
    for (const hi of mapData.CORRIDOR_HIGHLIGHTS || mapData.corridorHighlights || []) {
      const text = [hi?.title, hi?.summary, hi?.detail].filter(Boolean).join(' ');
      const hit = findHomonymMatch(text);
      if (hit) {
        errors.push(
          `src/data/mapData.ts (highlight:${hi?.id ?? hi?.title ?? 'unknown'}): contains excluded homonym reference ("${hit}")`
        );
      }
    }
    for (const sh of mapData.STATUTORY_HERITAGE_RECORDS || mapData.statutoryHeritage || []) {
      const text = [sh?.name, sh?.designation, sh?.distanceNote, sh?.authority]
        .filter(Boolean)
        .join(' ');
      const hit = findHomonymMatch(text);
      if (hit) {
        errors.push(
          `src/data/mapData.ts (heritage:${sh?.id ?? 'unknown'}): contains excluded homonym reference ("${hit}")`
        );
      }
    }
  }

  for (const pair of comparisonPairs || []) {
    const text = [
      pair?.title,
      pair?.shortLabel,
      pair?.location,
      pair?.beforeLabel,
      pair?.afterLabel,
      pair?.notes,
    ]
      .filter(Boolean)
      .join(' ');
    const hit = findHomonymMatch(text);
    if (hit) {
      errors.push(
        `src/data/comparisonPairs.ts (${pair?.id ?? 'pair'}): contains excluded homonym reference ("${hit}")`
      );
    }
  }

  if (overviewData && typeof overviewData === 'object') {
    for (const kf of overviewData.KEY_FACTS || overviewData.keyFacts || []) {
      const text = [kf?.label, kf?.value, kf?.detail].filter(Boolean).join(' ');
      const hit = findHomonymMatch(text);
      if (hit) {
        errors.push(
          `src/data/overviewData.ts (keyFact:${kf?.label ?? 'unknown'}): contains excluded homonym reference ("${hit}")`
        );
      }
    }
    for (const ac of overviewData.AUDIT_CORRECTIONS || overviewData.auditCorrections || []) {
      const text = [ac?.premise, ac?.verdict, ac?.reality].filter(Boolean).join(' ');
      const hit = findHomonymMatch(text);
      if (hit) {
        errors.push(
          `src/data/overviewData.ts (auditCorrection:${ac?.premise?.slice(0, 32) ?? 'unknown'}): contains excluded homonym reference ("${hit}")`
        );
      }
    }
    for (const vid of overviewData.VIDEOS || overviewData.videos || []) {
      const text = [vid?.title, vid?.channel, vid?.description].filter(Boolean).join(' ');
      const hit = findHomonymMatch(text);
      if (hit) {
        errors.push(
          `src/data/overviewData.ts (video:${vid?.title ?? 'unknown'}): contains excluded homonym reference ("${hit}")`
        );
      }
    }
    for (const item of overviewData.OVERVIEW_CONTEXT_ITEMS ||
      overviewData.overviewContextItems ||
      []) {
      const text = [item?.title, item?.summary, item?.detail, item?.label]
        .filter(Boolean)
        .join(' ');
      const hit = findHomonymMatch(text);
      if (hit) {
        errors.push(
          `src/data/overviewData.ts (contextItem:${item?.title ?? item?.id ?? 'unknown'}): contains excluded homonym reference ("${hit}")`
        );
      }
    }
  }

  const audioTracks = audioNarrationScripts?.tracks || audioNarrationScripts || {};
  if (audioTracks && typeof audioTracks === 'object' && !Array.isArray(audioTracks)) {
    for (const [trackId, spec] of Object.entries(audioTracks)) {
      const segments = Array.isArray(spec?.segments) ? spec.segments : [];
      if (segments.length === 0) continue;
      const text = segments.filter((s) => typeof s === 'string').join(' ');
      const hit = findHomonymMatch(text);
      if (hit) {
        errors.push(
          `src/data/audioNarrationScripts.json (${trackId}): contains excluded homonym reference ("${hit}")`
        );
      }
    }
  }

  return errors;
}

const STALE_STATUTORY_PATTERNS = [
  /\b22\s+Grade\s+II\b/i,
  /\bthree\s+Scheduled\s+Monuments\b/i,
  /\b29\s+(?:protected\s+sites|designations)\b/i,
];

const CITES_STATUTORY_TOTAL_RE =
  /\b\d+\s+(?:statutory\s+heritage\s+(?:records|designations|sites)|protected\s+sites|designations)\b/i;
const CITES_GRADE_II_COUNT_RE = /\b\d+\s+Grade\s+II(?:\s+Listed\s+Buildings?)?\b/i;

/**
 * Check 13g: Validates statutory-heritage-caldon-and-abbey by story ID unconditionally.
 * Rejects stale statutory sub-counts unconditionally, and asserts totalStatutory /
 * gradeIICount parity whenever the story text or hook cites statutory counts.
 */
export function validateStatutoryHeritageStoryParity({
  story,
  storySummary,
  statutoryRecords = [],
}) {
  const errors = [];
  if (!story && !storySummary) return errors;

  const totalStatutory = statutoryRecords.length;
  const gradeIICount = statutoryRecords.filter(
    (r) => r.designation === 'Grade II Listed Building'
  ).length;

  if (story && story.id === 'statutory-heritage-caldon-and-abbey') {
    const storyText = [story.hook, story.didYouKnow, story.spotToday, ...(story.paragraphs || [])]
      .filter(Boolean)
      .join(' ');

    for (const pat of STALE_STATUTORY_PATTERNS) {
      if (pat.test(storyText)) {
        errors.push(
          `Story 5 (statutory-heritage-caldon-and-abbey): contains stale statutory heritage sub-count matching ${pat}`
        );
      }
    }

    const totalRe = new RegExp(`\\b${totalStatutory}\\b`);
    const gradeIIRe = new RegExp(`\\b${gradeIICount}\\b`);

    if (CITES_STATUTORY_TOTAL_RE.test(storyText) && !totalRe.test(storyText)) {
      errors.push(
        `Story 5 (statutory-heritage-caldon-and-abbey): prose cites a statutory total but does not state current STATUTORY_HERITAGE_RECORDS total (${totalStatutory})`
      );
    }
    if (CITES_GRADE_II_COUNT_RE.test(storyText) && !gradeIIRe.test(storyText)) {
      errors.push(
        `Story 5 (statutory-heritage-caldon-and-abbey): prose cites a Grade II count but does not state current Grade II count (${gradeIICount})`
      );
    }
  }

  if (storySummary && storySummary.id === 'statutory-heritage-caldon-and-abbey') {
    const hookText = String(storySummary.hook ?? '');
    const totalRe = new RegExp(`\\b${totalStatutory}\\b`);
    for (const pat of STALE_STATUTORY_PATTERNS) {
      if (pat.test(hookText)) {
        errors.push(
          `src/data/localStoriesIndex.ts (statutory-heritage-caldon-and-abbey): hook contains stale statutory heritage sub-count matching ${pat}`
        );
      }
    }
    if (CITES_STATUTORY_TOTAL_RE.test(hookText) && !totalRe.test(hookText)) {
      errors.push(
        `src/data/localStoriesIndex.ts (statutory-heritage-caldon-and-abbey): hook cites a statutory total but does not state current STATUTORY_HERITAGE_RECORDS total (${totalStatutory})`
      );
    }
  }

  return errors;
}
