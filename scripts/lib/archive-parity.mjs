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
    if (!new RegExp(`\\b${storiesCount}\\s+Local Stories\\b`).test(block)) {
      errors.push(
        `docs/962_leek_road_dossier.md: live summary block does not state "${storiesCount} Local Stories"`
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
