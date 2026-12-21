import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import ChecklistTab from '../components/ChecklistTab';
import ExploreBelowFold from '../components/ExploreBelowFold';
import { SavedItemAnnotations } from '../components/SavedItemAnnotations';
import SourcesTab from '../components/SourcesTab';
import StoryReaderModal from '../components/StoryReaderModal';
import { buildNavSectionLabel } from '../constants/navigationLabels';
import { EXCLUDED_HOMONYMS } from '../data/checklistData';
import { LOCAL_GLOSSARY_TERMS } from '../data/localGlossary';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import { ARCGIS_GEOJSON_OVERLAYS, CORRIDOR_HIGHLIGHTS } from '../data/mapData';
import { RESIDENTS } from '../data/residentsData';
import { STORY_RESIDENTS_BY_STORY_ID } from '../data/storyResidentsIndex';
import { STORY_THEMES } from '../data/storyThemes';
import { countHiddenResearchHits, searchArchive } from '../utils/archiveSearch';
import { hasDeepLinkItem } from '../utils/deepLinkResolvers';
import { buildHashState, parseHashStateWithDiagnostics } from '../utils/hashState';
import {
  buildRepositoryFamilyCatalog,
  normalizeRepositoryFamily,
  resolveCanonicalRepositoryFilter,
} from '../utils/repositoryFamilies';
import { getSourceBacklinkIndex } from '../utils/sourceBacklinks';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
  localStorage.clear();
});

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  localStorage.clear();
});

describe('Discoverability & Search + WCAG 2.2 A/AA Bundle', () => {
  describe('Fix 1: Global search handoffs, shared helpers, and hidden research notes', () => {
    it('never produces duplicated Stories · Stories labels', () => {
      expect(buildNavSectionLabel('explore', 'Stories')).toBe('Stories');
      expect(buildNavSectionLabel('explore', 'Walking Trails')).toBe('Stories · Walking Trails');
      const groups = searchArchive('Caldon Canal');
      expect(groups.some((g) => g.section === 'Stories · Stories')).toBe(false);
      expect(groups.some((g) => g.section === 'Stories')).toBe(true);
    });

    it('indexes Local Glossary terms, ArcGIS overlays, and Corridor Highlights', () => {
      const glossaryGroups = searchArchive(LOCAL_GLOSSARY_TERMS[0].term);
      expect(glossaryGroups.some((g) => g.providerId === 'local-glossary')).toBe(true);

      const arcgisGroups = searchArchive(ARCGIS_GEOJSON_OVERLAYS[0].label);
      expect(arcgisGroups.some((g) => g.hits.some((h) => h.id.startsWith('map-arcgis-')))).toBe(
        true
      );

      const corridorGroups = searchArchive(CORRIDOR_HIGHLIGHTS[0].label);
      expect(corridorGroups.some((g) => g.hits.some((h) => h.id.startsWith('map-corridor-')))).toBe(
        true
      );
    });

    it('counts hidden research-only hits when research notes are hidden', () => {
      const researchOnlyQuery = EXCLUDED_HOMONYMS[0].name;
      expect(countHiddenResearchHits(researchOnlyQuery)).toBeGreaterThan(0);
      expect(
        searchArchive(researchOnlyQuery, { includeResearchNotes: true }).length
      ).toBeGreaterThan(0);
      expect(countHiddenResearchHits('Ball Lane')).toBeGreaterThan(0);
    });

    it('returns all 32 audio-narrated stories in ExploreBelowFold when searching "audio"', async () => {
      render(
        <ExploreBelowFold
          selectedAdventure={null}
          setSelectedAdventure={vi.fn()}
          proximityFilter="all"
          setProximityFilter={vi.fn()}
          initialQuery="audio"
          focusRequestNonce={0}
          initialAdventureId={null}
          isOnline={true}
          offlineTrailStatus={{
            savedTrailCount: 0,
            savingTrailId: null,
            offlineError: null,
            saveTrail: vi.fn(),
            isTrailSaved: () => false,
          }}
          onSelectTab={vi.fn()}
          isPreparingPrint={false}
          onOpenStory={vi.fn()}
        />
      );

      await waitFor(() => {
        expect(screen.getByText(/32 of 32 stories/i)).toBeTruthy();
      });
    });

    it('keeps Archive Research Queue active in ChecklistTab when controlled queue resets to all', async () => {
      const { rerender } = render(
        <ChecklistTab queueTypeFilter="homonyms" initialQuery="Bucknall" />
      );
      expect(
        screen.getByRole('tab', { name: /Archive Research Queue/i }).getAttribute('aria-selected')
      ).toBe('true');

      rerender(<ChecklistTab queueTypeFilter="all" initialQuery="1910" />);
      await waitFor(() => {
        expect(
          screen.getByRole('tab', { name: /Archive Research Queue/i }).getAttribute('aria-selected')
        ).toBe('true');
      });
    });
  });

  describe('Fix 2: Canonical deep-link contract & filter resets', () => {
    it('enforces tab parity in hasDeepLinkItem for explore and gallery', async () => {
      expect(await hasDeepLinkItem('explore', 'family-stamp-book-heading')).toBe(true);
      expect(await hasDeepLinkItem('explore', 'story-narrowboats-caldon-canal')).toBe(false);
      expect(await hasDeepLinkItem('gallery', 'anything')).toBe(false);
    });

    it('emits invalid_explore_trail diagnostic for unknown Explore trail= params', () => {
      const parsed = parseHashStateWithDiagnostics('#tab=explore&trail=not-a-real-trail');
      expect(parsed.state.trail).toBeUndefined();
      expect(parsed.shouldRewrite).toBe(true);
      expect(parsed.diagnostics).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            kind: 'invalid_explore_trail',
            param: 'trail',
            rawValue: 'not-a-real-trail',
          }),
        ])
      );
    });
  });

  describe('Fix 4: Story themes, URL hash sync, and scored resident coverage', () => {
    it('covers all 32 stories across STORY_THEMES and all 6 historical residents in STORY_RESIDENTS_BY_STORY_ID', () => {
      expect(STORY_THEMES.map((t) => t.id)).toContain('pottery');
      for (const story of LOCAL_STORY_SUMMARIES) {
        expect(story.themeIds.length, `Missing themeIds on ${story.id}`).toBeGreaterThan(0);
      }

      const linkedResidentNames = new Set(
        Object.values(STORY_RESIDENTS_BY_STORY_ID)
          .flat()
          .map((r) => r.name)
      );
      for (const resident of RESIDENTS) {
        expect(
          linkedResidentNames.has(resident.name),
          `Expected resident ${resident.name} to be linked to at least one story`
        ).toBe(true);
      }
    });

    it('round-trips Explore theme= in hashState', () => {
      const hash = buildHashState({ tab: 'explore', cat: 'All', img: null, theme: 'pottery' });
      expect(hash).toBe('#tab=explore&theme=pottery');
      const parsed = parseHashStateWithDiagnostics(hash);
      expect(parsed.state.theme).toBe('pottery');
      expect(parsed.diagnostics).toHaveLength(0);
    });
  });

  describe('Fix 5: Sources repository normalization & single-source self-link suppression', () => {
    it('normalizes noisy repository labels into clean families and resolves legacy raw repo= URLs', () => {
      expect(normalizeRepositoryFamily('British Geological Survey (GeoIndex Onshore)')).toBe(
        'British Geological Survey'
      );
      expect(normalizeRepositoryFamily('BGS GeoIndex Onshore')).toBe('British Geological Survey');
      expect(normalizeRepositoryFamily('Historic England — National Heritage List')).toBe(
        'Historic England'
      );

      const catalog = buildRepositoryFamilyCatalog([
        { repository: 'Historic England — NHLE' },
        { repository: 'Historic England (Listed Buildings)' },
        { repository: 'Unique Local Pamphlet Archive' },
      ]);
      expect(catalog.options.map(([family]) => family)).toContain('Historic England');
      expect(catalog.options.map(([family]) => family)).toContain('Other repositories');
      expect(resolveCanonicalRepositoryFilter('Historic England — NHLE', catalog)).toBe(
        'Historic England'
      );
      expect(resolveCanonicalRepositoryFilter('Unique Local Pamphlet Archive', catalog)).toBe(
        'Other repositories'
      );
    });

    it('emits Archive backlinks with query context for single-source archive_slot records', () => {
      const backlinks = getSourceBacklinkIndex();
      const links = backlinks.get('sro_d3098_14_46') ?? [];
      expect(links.some((l) => l.section === 'Archive' && Boolean(l.q))).toBe(true);
    });
  });

  describe('Fix 6: Centralized overlay cleanup & replaceState on modal close', () => {
    it('closes SavedCollectionDrawer when popstate navigates away from col=', async () => {
      window.history.replaceState(null, '', '/#tab=explore');
      const user = userEvent.setup();
      render(<App />);

      const trigger = await screen.findByRole('button', { name: /Research Pack|Saved/i });
      await user.click(trigger);
      expect(await screen.findByRole('dialog')).toBeTruthy();

      window.history.pushState(null, '', '/#tab=sources');
      fireEvent(window, new PopStateEvent('popstate'));

      await waitFor(() => {
        expect(screen.queryByRole('dialog')).toBeNull();
      });
    });

    it('uses history.replaceState when closing StoryReaderModal so Back does not reopen it', async () => {
      window.history.replaceState(null, '', '/#tab=explore&story=narrowboats-caldon-canal');
      const replaceSpy = vi.spyOn(window.history, 'replaceState');
      const pushSpy = vi.spyOn(window.history, 'pushState');
      const user = userEvent.setup();
      render(<App />);

      const closeBtn = await screen.findByRole('button', { name: 'Close story' });
      replaceSpy.mockClear();
      pushSpy.mockClear();

      await user.click(closeBtn);

      await waitFor(() => {
        expect(screen.queryByRole('button', { name: 'Close story' })).toBeNull();
      });
      expect(replaceSpy).toHaveBeenCalled();
      expect(pushSpy).not.toHaveBeenCalled();
      replaceSpy.mockRestore();
      pushSpy.mockRestore();
    });
  });

  describe('Fixes 7–10: WCAG 2.2 A/AA labels, Wayback names, 24px targets, and contrast/focus tokens', () => {
    it('uses SC 2.5.3-compliant Share button accessible name in StoryReaderModal', async () => {
      render(
        <StoryReaderModal
          storyId="narrowboats-caldon-canal"
          storyIds={['narrowboats-caldon-canal']}
          onNavigateId={vi.fn()}
          onClose={vi.fn()}
          onShowOnMap={vi.fn()}
          onSelectImage={vi.fn()}
        />
      );

      const shareBtn = await screen.findByRole('button', { name: /^Share story:/i });
      expect(shareBtn.textContent?.trim()).toBe('Share');
    });

    it('gives Wayback links in SourcesTab source-distinguishing accessible names (SC 2.4.4 & 2.5.3)', async () => {
      render(<SourcesTab initialQuery="hmlr_price_paid" />);
      const waybackLink = await screen.findByRole('link', {
        name: /^Archived copy · .* for HM Land Registry Price Paid Data.*\(opens in new tab\)$/i,
      });
      expect(waybackLink.getAttribute('href')).toContain('web.archive.org');
    });

    it('enforces >= 24px target size on remove-tag buttons and mobile Leaflet attribution links (SC 2.5.8)', () => {
      render(
        <SavedItemAnnotations
          kind="story"
          id="narrowboats-caldon-canal"
          itemLabel="Narrowboats on the Caldon Canal"
          note=""
          tags={['canal']}
          tone="dark"
          onSaveNote={vi.fn()}
          onSaveTags={vi.fn()}
        />
      );

      const removeBtn = screen.getByRole('button', {
        name: 'Remove tag canal from Narrowboats on the Caldon Canal',
      });
      expect(removeBtn.className).toContain('min-w-[24px]');
      expect(removeBtn.className).toContain('min-h-[24px]');

      const input = screen.getByLabelText('Add tag for Narrowboats on the Caldon Canal');
      expect(input.className).toContain('archive-input-dark');
      expect(input.className).not.toContain('focus:outline-hidden');

      const css = readFileSync(resolve(process.cwd(), 'src/index.css'), 'utf8');
      expect(css).toContain('.archive-input-light');
      expect(css).toContain('.archive-input-dark');
      expect(css).toContain('.archive-thumb-dark');
      expect(css).toMatch(/\.leaflet-control-attribution a\s*\{[^}]*min-height:\s*24px/s);
    });
  });
});
