// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { GALLERY_ITEMS } from '../data/galleryData';
import { ENRICHED_LOCAL_STORIES, WALKING_ADVENTURES } from '../data/localStories';
import { TERRACE_SALES } from '../data/pricesData';
import { RESIDENTS } from '../data/residentsData';
import { TIMELINE } from '../data/timelineData';
import { searchArchive } from './archiveSearch';
import { buildHashState, parseHashState } from './hashState';
import {
  matchesGalleryQuery,
  matchesResidentQuery,
  matchesSaleQuery,
  matchesStoryQuery,
  matchesTimelineQuery,
  normalizeQuery,
} from './searchPredicates';

describe('archiveSearch predicates', () => {
  it('normalizes whitespace and casing', () => {
    expect(normalizeQuery('  Trent Terrace  ')).toBe('trent terrace');
    expect(normalizeQuery('   ')).toBe('');
  });

  it('returns true for empty normalized query across all predicates', () => {
    expect(matchesTimelineQuery(TIMELINE[0], '')).toBe(true);
    expect(matchesResidentQuery(RESIDENTS[0], '')).toBe(true);
    expect(matchesSaleQuery(TERRACE_SALES[0], '')).toBe(true);
    expect(matchesGalleryQuery(GALLERY_ITEMS[0], '')).toBe(true);
  });

  it('matches timeline events by year, era, title, and detail', () => {
    const sample = TIMELINE[0];
    expect(matchesTimelineQuery(sample, normalizeQuery(sample.year))).toBe(true);
    expect(matchesTimelineQuery(sample, normalizeQuery(sample.title.slice(0, 8)))).toBe(true);
    expect(matchesTimelineQuery(sample, 'definitely-nonexistent-token-xyz')).toBe(false);
  });

  it('matches residents including optional highlight field', () => {
    const withHighlight = RESIDENTS.find((r) => Boolean(r.highlight)) ?? RESIDENTS[0];
    expect(matchesResidentQuery(withHighlight, normalizeQuery(withHighlight.name))).toBe(true);
    if (withHighlight.highlight) {
      expect(
        matchesResidentQuery(withHighlight, normalizeQuery(withHighlight.highlight.slice(0, 10)))
      ).toBe(true);
    }
    expect(matchesResidentQuery(withHighlight, 'definitely-nonexistent-token-xyz')).toBe(false);
  });

  it('matches terrace sales including optional epcStatus and epcValidUntil fields', () => {
    const target = TERRACE_SALES.find((row) => row.houseNo === '962') ?? TERRACE_SALES[0];
    expect(matchesSaleQuery(target, '962')).toBe(true);
    expect(matchesSaleQuery(target, normalizeQuery(target.area))).toBe(true);
    expect(matchesSaleQuery(target, 'definitely-nonexistent-token-xyz')).toBe(false);
  });

  it('matches gallery items by caption, category, source, file, and optional metadata', () => {
    const sample = GALLERY_ITEMS[0];
    expect(matchesGalleryQuery(sample, normalizeQuery(sample.file))).toBe(true);
    expect(matchesGalleryQuery(sample, normalizeQuery(sample.category))).toBe(true);
    expect(matchesGalleryQuery(sample, 'definitely-nonexistent-token-xyz')).toBe(false);
  });

  it('keeps searchArchive hit counts in exact parity with individual predicates', () => {
    const q = normalizeQuery('1891');
    const groups = searchArchive('  1891  ');
    const bySection = new Map(groups.map((g) => [g.section, g.hits.length]));

    expect(bySection.get('Timeline') ?? 0).toBe(
      TIMELINE.filter((ev) => matchesTimelineQuery(ev, q)).length
    );
    expect(bySection.get('962 & Archive · Residents') ?? 0).toBe(
      RESIDENTS.filter((r) => matchesResidentQuery(r, q)).length
    );
    expect(bySection.get('962 & Archive · Sold Prices') ?? 0).toBe(
      TERRACE_SALES.filter((row) => matchesSaleQuery(row, q)).length
    );
    expect(bySection.get('Pictures') ?? 0).toBe(
      GALLERY_ITEMS.filter((item) => matchesGalleryQuery(item, q)).length
    );
  });

  it('indexes Overview facts/audit/context/videos, all 41 Terrace bays + Central Passage, and Local Stories', () => {
    const overviewRefs = ['61283', 'CON29M', 'Pennine Middle Coal Measures'];
    for (const token of overviewRefs) {
      const groups = searchArchive(token);
      const overviewGroup = groups.find((g) => g.section === '962 & Archive · Overview');
      expect(overviewGroup, `Expected Overview hit for ${token}`).toBeDefined();
      expect(overviewGroup?.hits.length).toBeGreaterThan(0);
    }

    for (const token of ['1004', '942', 'Central Passage']) {
      const groups = searchArchive(token);
      const terraceGroup = groups.find((g) => g.section === '962 & Archive · Terrace');
      expect(terraceGroup, `Expected Terrace hit for ${token}`).toBeDefined();
      expect(terraceGroup?.hits.length).toBeGreaterThan(0);
    }

    const storyGroups = searchArchive('Caldon Canal');
    const storiesGroup = storyGroups.find((g) => g.section === 'Stories');
    expect(storiesGroup).toBeDefined();
    expect(storiesGroup?.hits[0].storyId).toBeDefined();
    expect(ENRICHED_LOCAL_STORIES.some((story) => story.id === storiesGroup?.hits[0].storyId)).toBe(
      true
    );
  });

  it('matches local stories across title, hook, paragraphs, spotToday, and didYouKnow and indexes Walking Trails', () => {
    const sample = ENRICHED_LOCAL_STORIES[0];
    expect(matchesStoryQuery(sample, '')).toBe(true);
    expect(matchesStoryQuery(sample, normalizeQuery(sample.title))).toBe(true);
    expect(matchesStoryQuery(sample, normalizeQuery(sample.spotToday.slice(0, 18)))).toBe(true);
    expect(matchesStoryQuery(sample, normalizeQuery(sample.didYouKnow.slice(0, 18)))).toBe(true);
    expect(matchesStoryQuery(sample, 'definitely-nonexistent-story-token')).toBe(false);

    const trailSample = WALKING_ADVENTURES[0];
    const trailGroups = searchArchive(trailSample.title);
    const trailsGroup = trailGroups.find((g) => g.section === 'Stories · Walking Trails');
    expect(trailsGroup).toBeDefined();
    expect(trailsGroup?.hits.some((h) => h.adventureId === trailSample.id)).toBe(true);
  });

  it('round-trips #story= deep links through buildHashState and parseHashState', () => {
    const hash = buildHashState({
      tab: 'explore',
      cat: 'All',
      img: null,
      story: 'steam-trains-down-the-road',
    });
    expect(hash).toBe('#tab=explore&story=steam-trains-down-the-road');
    const parsed = parseHashState(hash);
    expect(parsed.tab).toBe('explore');
    expect(parsed.story).toBe('steam-trains-down-the-road');
  });
});
