import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import archivalRecords from '../data/archivalRecords.json';
import { SOURCES_COUNT, STORIES_COUNT } from '../data/landingData';
import limeKilnIncidents from '../data/limeKilnIncidents.json';
import { LOCAL_STORIES } from '../data/localStories';
import { SOURCES } from '../data/sources';
import { PUBLIC_HIDDEN_STORY_COUNT } from '../utils/publicVisibility';

const RAIKES_ID = 'ia_b21358278_raikes_1908_hanley_sewage_works' as const;
const RAIKES_URL = 'https://archive.org/details/b21358278/page/n404/mode/1up';

const EASDALE_ID = 'gutenberg_56735_easdale_1910_hanley_sewage_works' as const;
const EASDALE_URL = 'https://www.gutenberg.org/cache/epub/56735/pg56735-images.html';

const BELOUD_URL = 'https://www.beloud.com/city/350751';

describe('Notion Sync #138 — Hanley Sewage Works Treatises (Raikes 1908 & Easdale 1910), Story Enrichment & Housekeeping', () => {
  it('registers Hugh Percival Raikes (1908) and W. C. Easdale (1910) with proposed-scheme and treatise distinctions and keeps SOURCES_COUNT synced', () => {
    const raikes = SOURCES[RAIKES_ID];
    expect(raikes).toBeDefined();
    expect(raikes.url).toBe(RAIKES_URL);
    expect(raikes.sourceTier).toBe('primary');
    expect(raikes.archiveRef).toContain('b21358278');
    expect(raikes.archiveRef).toContain('Figs. 60–63, 70–72');
    expect(raikes.accessNote).toContain('Willcox & Raikes');
    expect(raikes.accessNote).toContain('Hartley & Co.');
    expect(raikes.accessNote).toContain('Hartley & Son');
    expect(raikes.accessNote).toContain('Scott-Moncrieff');
    expect(raikes.accessNote).toContain('General Plan of Hanley Sewage Works');
    expect(raikes.accessNote).toContain('four-weekly record forms');
    expect(raikes.accessNote).toContain('Laboratory and Recorder House');
    expect(raikes.accessNote).toMatch(
      /proposed central-control scheme, not proven as-built drawings/i
    );

    const easdale = SOURCES[EASDALE_ID];
    expect(easdale).toBeDefined();
    expect(easdale.url).toBe(EASDALE_URL);
    expect(easdale.sourceTier).toBe('primary');
    expect(easdale.archiveRef).toContain('56735');
    expect(easdale.archiveRef).toContain('Figs. 99a & 105');
    expect(easdale.accessNote).toContain('Hartley, Causton & Richmond');
    expect(easdale.accessNote).toContain('Blakeborough & Sons');
    expect(easdale.accessNote).toContain('200-foot filter beds');
    expect(easdale.accessNote).toContain('~7 minutes per journey');
    expect(easdale.accessNote).toContain('1,000,000 gallons per acre per day');
    expect(easdale.accessNote).toMatch(
      /contemporary technical treatise.*not original municipal plant drawings/i
    );

    expect(Object.keys(SOURCES).length).toBe(SOURCES_COUNT);
    expect(SOURCES_COUNT).toBeGreaterThanOrEqual(6202);

    const rec = archivalRecords.transcriptions.find(
      (r) => r.id === 'rec-hanley-sewage-works-trent-hay-engineering-1881-1999'
    );
    expect(rec).toBeDefined();
    expect(rec?.sourceIds).toContain(RAIKES_ID);
    expect(rec?.sourceIds).toContain(EASDALE_ID);
    expect(rec?.transcriptionText).toContain('proposed central-control scheme');
    expect(rec?.transcriptionText).toContain('contemporary technical treatise');
  });

  it('enriches corridor-sewage-destructor-baths prose without altering its 14-paragraph structure and cites both new treatises', () => {
    const story = LOCAL_STORIES.find((s) => s.id === 'corridor-sewage-destructor-baths');
    expect(story).toBeDefined();
    expect(story?.paragraphs).toHaveLength(14);
    expect(story?.sourceIds).toContain(RAIKES_ID);
    expect(story?.sourceIds).toContain(EASDALE_ID);

    const prose = story?.paragraphs.join(' ') ?? '';
    expect(prose).toContain('Hartley and Son of Stoke');
    expect(prose).toContain('two-hundred-foot beds in seven minutes');
    expect(prose).toContain('proposed central recorder house');
    expect(prose).toContain('four-weekly logbooks');
  });

  it('expands single unverified lead lkj-lead-2026-12-31 with Beloud snippet without adding a second collision or promoting it', () => {
    const dec2026 = limeKilnIncidents.incidents.filter((inc) => inc.date === '2026-12-31');
    expect(dec2026).toHaveLength(1);

    const lead = dec2026[0];
    expect(lead.id).toBe('lkj-lead-2026-12-31');
    expect(lead.reliabilityTier).toBe('unverified_lead');
    expect(lead.severity).toBe('unknown');
    expect(lead.casualties).toBe(0);
    expect(limeKilnIncidents.summary.unverifiedLeads).toBe(1);
    expect(limeKilnIncidents.summary.byReliabilityTier.unverified_lead).toBe(1);

    expect(lead.summary).toContain('999 call');
    expect(lead.summary).toContain('12:07 p.m.');
    expect(lead.summary).toContain('Royal Stoke University Hospital');
    expect(lead.summary).toMatch(
      /Staffordshire Police and West Midlands Ambulance Service confirmation remains pending/i
    );

    const beloudEvidence = lead.evidence.find((e) => e.url === BELOUD_URL);
    expect(beloudEvidence).toBeDefined();
    expect(beloudEvidence?.reliabilityTier).toBe('unverified_lead');
    const beloudNotes = beloudEvidence && 'notes' in beloudEvidence ? beloudEvidence.notes : '';
    expect(beloudNotes).toContain('12:07 p.m.');
    expect(beloudNotes).toContain('Royal Stoke University Hospital');
  });

  it('keeps README.md public story count in parity with STORIES_COUNT and PUBLIC_HIDDEN_STORY_COUNT', () => {
    const readme = fs.readFileSync(path.resolve(process.cwd(), 'README.md'), 'utf8');
    const publicStoryCount = STORIES_COUNT - PUBLIC_HIDDEN_STORY_COUNT;
    expect(publicStoryCount).toBe(70);
    expect(STORIES_COUNT).toBe(71);
    expect(readme).not.toContain('65 photo-forward local stories');
    expect(readme).toContain(`${publicStoryCount} public photo-forward local stories`);
    expect(readme).toContain(`${STORIES_COUNT} total including the unlisted \`#private/962\``);
  });
});
