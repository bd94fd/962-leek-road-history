import { describe, expect, it } from 'vitest';
import { GALLERY_ITEMS } from './galleryData';
import {
  ENRICHED_LOCAL_STORIES,
  getStoryForLandmark,
  LOCAL_STORIES,
  WALKING_ADVENTURES,
} from './localStories';
import { MAP_LANDMARKS } from './mapData';
import { SOURCES } from './sources';

describe('localStories verified archive dataset', () => {
  it('provides 12–16 captivating stories across 3 curated walking adventures with valid landmarks, images, and sources', () => {
    expect(WALKING_ADVENTURES).toHaveLength(3);
    expect(LOCAL_STORIES.length).toBeGreaterThanOrEqual(12);
    expect(LOCAL_STORIES.length).toBeLessThanOrEqual(16);

    const adventureIds = new Set(WALKING_ADVENTURES.map((a) => a.id));
    const landmarkById = new Map(MAP_LANDMARKS.map((l) => [l.id, l]));
    const galleryFiles = new Set(GALLERY_ITEMS.map((item) => item.file));
    const sourceIds = new Set(Object.keys(SOURCES));
    const seenIds = new Set<string>();

    for (const adventure of WALKING_ADVENTURES) {
      expect(galleryFiles.has(adventure.heroImageFile)).toBe(true);
    }

    for (const story of LOCAL_STORIES) {
      expect(seenIds.has(story.id)).toBe(false);
      seenIds.add(story.id);

      expect(adventureIds.has(story.adventureId)).toBe(true);
      expect(landmarkById.has(story.landmarkId)).toBe(true);
      // Exclude house-specific/terrace-bay pins from default local history story feed
      const landmark = landmarkById.get(story.landmarkId);
      expect(landmark).toBeDefined();
      expect(landmark?.isTarget).not.toBe(true);
      expect(landmark?.category).not.toBe('Terrace & Architecture');

      expect(galleryFiles.has(story.heroImageFile)).toBe(true);
      for (const extra of story.galleryImageFiles ?? []) {
        expect(galleryFiles.has(extra)).toBe(true);
      }

      expect(story.paragraphs.length).toBeGreaterThanOrEqual(2);
      expect(story.paragraphs.length).toBeLessThanOrEqual(3);
      for (const para of story.paragraphs) {
        expect(para.trim().length).toBeGreaterThanOrEqual(60);
      }

      expect(story.spotToday.trim().length).toBeGreaterThanOrEqual(30);
      expect(story.didYouKnow.trim().length).toBeGreaterThanOrEqual(30);
      expect(story.sourceIds.length).toBeGreaterThan(0);
      for (const sid of story.sourceIds) {
        expect(sourceIds.has(sid)).toBe(true);
      }
    }
  });

  it('enriches every story with computed walking distance and resolves stories by landmarkId', () => {
    expect(ENRICHED_LOCAL_STORIES).toHaveLength(LOCAL_STORIES.length);
    for (const story of ENRICHED_LOCAL_STORIES) {
      expect(story.walk.shortLabel).toMatch(/min walk|Right outside/i);
      expect(story.walk.meters).toBeGreaterThan(0);
    }

    const stationStory = getStoryForLandmark('bucknall-northwood-station');
    expect(stationStory?.id).toBe('steam-trains-down-the-road');
    expect(getStoryForLandmark('nonexistent-landmark')).toBeUndefined();
  });
});
