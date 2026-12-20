import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ChecklistTab from '../components/ChecklistTab';
import { FOLLOW_UP_TASKS, UNCONFIRMED_LEADS } from '../data/checklistData';
import { CORRIDOR_CENTER } from '../data/corridorCenter';
import { ARCHIVAL_DATASET, deriveUnconfirmedLeads } from '../data/deriveHistory';
import { MAP_LANDMARKS } from '../data/mapData';
import { SECONDARY_LEADS } from '../data/secondaryLeadsData';
import { searchArchive } from '../utils/archiveSearch';
import { wgs84ToOsGrid, wgs84ToOsgb36EastNorth, wgs84ToOsgb36GridRef } from '../utils/osgb';

const REPO_ROOT = path.resolve(__dirname, '..', '..');

async function importScript(relPath: string) {
  return import(pathToFileURL(path.join(REPO_ROOT, relPath)).href);
}

describe('Phase 2A — OSGB36 grid conversion, quarantined leads UI, Firecrawl corridor extraction & TNA ID gate', () => {
  it('computes accurate OSGB36 6-figure grid references for CORRIDOR_CENTER and all MAP_LANDMARKS', () => {
    const center = wgs84ToOsGrid(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon);
    expect(center.gridRef).toBe('SJ 898 477');
    expect(center.gridSquare).toBe('SJ8947');
    expect(center.gridRef).toBe(wgs84ToOsgb36GridRef(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon, 6));
    const centerEn = wgs84ToOsgb36EastNorth(CORRIDOR_CENTER.lat, CORRIDOR_CENTER.lon);
    expect(center.easting).toBe(Math.round(centerEn.easting));
    expect(center.northing).toBe(Math.round(centerEn.northing));

    const outOfBounds = wgs84ToOsGrid(0, 0);
    expect(outOfBounds.gridRef).toMatch(/^\?\? \d{3} \d{3}$/);
    expect(outOfBounds.gridSquare).toMatch(/^\?\?\d{4}$/);

    const sawMills = MAP_LANDMARKS.find((lm) => lm.id === 'bucknall-saw-mills-gas-depot');
    expect(sawMills).toBeDefined();
    expect(sawMills?.gridRef).toBe('SJ 901 479');
    expect(sawMills?.gridSquare).toBe('SJ9047');

    for (const lm of MAP_LANDMARKS) {
      expect(lm.gridRef).toMatch(/^(?:SJ|SK) \d{3} \d{3}$/);
      expect(lm.gridSquare).toMatch(/^(?:SJ|SK)\d{4}$/);
    }
  });

  it('quarantines Matthews and Proctor in deriveUnconfirmedLeads and surfaces them under Unverified Leads in archiveSearch', () => {
    const leads = deriveUnconfirmedLeads(ARCHIVAL_DATASET);
    const titles = leads.map((l) => l.title).join(' | ');
    expect(titles).toContain('Matthews');
    expect(titles).toContain('Proctor');

    // Default search hides unverified research notes; opting in surfaces them under checklist
    expect(searchArchive('Proctor').some((g) => g.section === '962 & Archive · Residents')).toBe(
      false
    );
    const proctorGroups = searchArchive('Proctor', { includeResearchNotes: true });
    expect(proctorGroups.some((g) => g.section === '962 & Archive · Residents')).toBe(false);
    const leadGroup = proctorGroups.find(
      (g) => g.section === '962 & Archive · Research Leads to Check'
    );
    expect(leadGroup).toBeDefined();
    expect(leadGroup?.tab).toBe('checklist');
    expect(leadGroup?.hits.length).toBeGreaterThan(0);

    const matthewsGroups = searchArchive('Matthews', { includeResearchNotes: true });
    expect(matthewsGroups.some((g) => g.section === '962 & Archive · Residents')).toBe(false);
    expect(
      matthewsGroups.some((g) => g.section === '962 & Archive · Research Leads to Check')
    ).toBe(true);
  });

  it('renders quarantined Unverified Leads & Follow-Up Queue inside ChecklistTab with type filters and badges', async () => {
    const user = userEvent.setup();
    render(<ChecklistTab />);

    await user.click(screen.getByRole('tab', { name: /Archive Research Queue/i }));

    expect(screen.getByRole('heading', { level: 2, name: /Archive Research Queue/i })).toBeTruthy();
    expect(screen.getAllByText(/^Research in progress$/i).length).toBe(
      UNCONFIRMED_LEADS.length + 1
    );
    expect(screen.getAllByText(/^Open archive check$/i).length).toBe(FOLLOW_UP_TASKS.length);

    await user.click(
      screen.getByRole('button', {
        name: new RegExp(`Leads to Check \\(${UNCONFIRMED_LEADS.length}\\)`),
      })
    );
    expect(screen.queryAllByText(/^Open archive check$/i)).toHaveLength(0);
    expect(screen.getAllByText(/^Research in progress$/i).length).toBe(
      UNCONFIRMED_LEADS.length + 1
    );

    await user.click(
      screen.getByRole('button', {
        name: new RegExp(`Open Checks \\(${FOLLOW_UP_TASKS.length}\\)`),
      })
    );
    expect(screen.getAllByText(/^Research in progress$/i)).toHaveLength(1);
    expect(screen.getAllByText(/^Open archive check$/i).length).toBe(FOLLOW_UP_TASKS.length);

    // Community Mentions filter chip & explicit unverified badge
    await user.click(
      screen.getByRole('button', {
        name: new RegExp(`Community Mentions \\(${SECONDARY_LEADS.length}\\)`),
      })
    );
    expect(screen.getAllByText(/^Unverified — Secondary Lead Only$/i).length).toBe(
      Math.min(24, SECONDARY_LEADS.length)
    );
    expect(screen.getByText(new RegExp(`Showing 1–24 of ${SECONDARY_LEADS.length}`))).toBeTruthy();

    // Locality filter narrows displayed community mentions
    await user.click(screen.getByRole('button', { name: /^Foxley$/i }));
    const foxleyCount = SECONDARY_LEADS.filter((l) => l.localityTags.includes('Foxley')).length;
    expect(foxleyCount).toBeGreaterThan(0);
    expect(screen.getAllByText(/^Unverified — Secondary Lead Only$/i).length).toBe(
      Math.min(24, foxleyCount)
    );

    // Archive search surfaces Secondary Leads under checklist tab only when research notes are enabled
    const secondarySearch = searchArchive('Velodromes', { includeResearchNotes: true });
    const secondaryGroup = secondarySearch.find(
      (g) => g.section === '962 & Archive · Unverified Community Leads'
    );
    expect(secondaryGroup).toBeDefined();
    expect(secondaryGroup?.tab).toBe('checklist');
    expect(secondarySearch.some((g) => g.section === '962 & Archive · Residents')).toBe(false);
    expect(secondarySearch.some((g) => g.section === 'Timeline')).toBe(false);

    // Physical isolation from verified datasets and HF export
    for (const rel of [
      'src/data/deriveHistory.ts',
      'src/data/residentsData.ts',
      'src/data/timelineData.ts',
      'src/utils/sourceBacklinks.ts',
    ]) {
      const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
      expect(content).not.toContain('secondaryLeads');
    }
    const hfExport = fs.readFileSync(path.join(REPO_ROOT, 'scripts/export-hf-dataset.mjs'), 'utf8');
    expect(hfExport).not.toMatch(/import\s+.*secondaryLeads|readFile.*secondaryLeads/);
  });

  it('falls back to WEB_SECONDARY, validates sourceIds against sources.ts, formats structured Firecrawl extractions, and blocks excluded TNA IDs', async () => {
    const {
      inferRepositoryCode,
      buildFirecrawlDraft,
      buildSecondaryLeadDraft,
      DEFAULT_CORRIDOR_EXTRACT_PROMPT,
      DEFAULT_CORRIDOR_EXTRACT_SCHEMA,
    } = await importScript('scripts/lib/firecrawl/index.mjs');
    const { isExcludedTnaId, validateCandidateTranscription } = await importScript(
      'scripts/lib/ingestion-gate.mjs'
    );
    const { loadDefinedSourceIds } = await importScript('scripts/validate-records.mjs');

    expect(inferRepositoryCode('https://localblog.example.org/bucknall')).toBe('WEB_SECONDARY');
    expect(inferRepositoryCode('not-a-valid-url')).toBe('WEB_SECONDARY');
    expect(inferRepositoryCode('https://www.thegazette.co.uk/London/issue/29000')).toBe('GAZETTE');

    for (const loc of [
      '962 Leek Road',
      'Trent Terrace',
      'Bucknall',
      'Hanley',
      'Abbey Hulton',
      'Caldon Canal',
      'Milton',
      'Birches Head',
      'Carmountside',
      'Foxley',
      'ST6 8PE',
    ]) {
      expect(DEFAULT_CORRIDOR_EXTRACT_PROMPT).toContain(loc);
    }
    expect(DEFAULT_CORRIDOR_EXTRACT_SCHEMA.properties).toHaveProperty('claims');
    expect(DEFAULT_CORRIDOR_EXTRACT_SCHEMA.properties).toHaveProperty('primaryCitations');

    const definedSourceIds = loadDefinedSourceIds();
    const okDraft = buildFirecrawlDraft(
      {
        canonicalUrl: 'https://localblog.example.org/caldon-canal',
        mode: 'extract',
        title: 'Caldon Canal & Bucknall Notes',
        extracted: {
          claims: ['Caldon Canal opened in 1777 serving Bucknall and Milton wharves.'],
          dates: ['1777'],
          names: ['John Rennie'],
          localities: ['Caldon Canal', 'Bucknall', 'Milton'],
          primaryCitations: ['Staffs RO D4452/2/3/1/1'],
        },
      },
      { definedSourceIds }
    );
    expect(okDraft.accepted).toBe(true);
    expect(okDraft.draft.repositoryCode).toBe('WEB_SECONDARY');
    expect(okDraft.draft.transcriptionText).toContain('Claims:');
    expect(okDraft.draft.transcriptionText).toContain('Primary Citations:');

    const badSourceDraft = buildFirecrawlDraft(
      {
        canonicalUrl: 'https://localblog.example.org/custom-bad',
        mode: 'scrape',
        title: 'Unregistered Source Test',
        markdown: 'Bucknall local history extract.',
      },
      { sourceIds: ['nonexistent_source_id_xyz'], definedSourceIds }
    );
    expect(badSourceDraft.accepted).toBe(false);
    expect(badSourceDraft.schemaErrors.join(' ')).toContain('nonexistent_source_id_xyz');

    const secondaryLead = buildSecondaryLeadDraft({
      canonicalUrl: 'https://localblog.example.org/milton-notes',
      mode: 'extract',
      title: 'Milton & Foxley Notes',
      extracted: {
        claims: ['Milton wharf linked the Caldon Canal to Foxley coal seams.'],
        dates: ['1859'],
        names: [],
        localities: ['Milton', 'Foxley', 'Caldon Canal'],
        primaryCitations: ['TNA RAIL 1057/3039'],
      },
    });
    expect(secondaryLead.accepted).toBe(true);
    expect(secondaryLead.lead.evidenceConfidence).toBe('unconfirmed');

    // Excluded Lincolnshire TNA IDs & WEB_SECONDARY schema acceptance
    expect(isExcludedTnaId('https://discovery.nationalarchives.gov.uk/details/r/C6284245')).toBe(
      true
    );
    expect(isExcludedTnaId('C5083351')).toBe(true);
    expect(isExcludedTnaId('C1657094')).toBe(false);

    const webSecValidation = validateCandidateTranscription(okDraft.draft, { definedSourceIds });
    expect(webSecValidation.valid).toBe(true);
  });
});
