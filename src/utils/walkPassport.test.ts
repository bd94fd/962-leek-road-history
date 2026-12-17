import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LOCAL_STORIES, WALKING_ADVENTURES } from '../data/localStories';
import {
  isStorySpotted,
  readSpottedStoryIds,
  resetWalkPassport,
  toggleSpottedStory,
  useWalkPassport,
  WALK_PASSPORT_STORAGE_KEY,
} from './walkPassport';

describe('walkPassport persistence helper & useWalkPassport hook', () => {
  beforeEach(() => {
    localStorage.clear();
    resetWalkPassport();
  });

  it('persists stamped story IDs to localStorage, toggles cleanly, and ignores invalid IDs', () => {
    const firstId = LOCAL_STORIES[0].id;
    const secondId = LOCAL_STORIES[1].id;

    expect(readSpottedStoryIds()).toEqual([]);
    expect(isStorySpotted(firstId)).toBe(false);

    expect(toggleSpottedStory(firstId)).toBe(true);
    expect(isStorySpotted(firstId)).toBe(true);
    expect(JSON.parse(localStorage.getItem(WALK_PASSPORT_STORAGE_KEY) ?? '[]')).toEqual([firstId]);

    expect(toggleSpottedStory(secondId)).toBe(true);
    expect(readSpottedStoryIds()).toEqual([firstId, secondId]);

    // Invalid IDs are safely ignored
    expect(toggleSpottedStory('not-a-real-story')).toBe(false);
    expect(readSpottedStoryIds()).toEqual([firstId, secondId]);

    // Toggling an already spotted story removes it
    expect(toggleSpottedStory(firstId)).toBe(false);
    expect(isStorySpotted(firstId)).toBe(false);
    expect(readSpottedStoryIds()).toEqual([secondId]);

    // Reset clears both storage and snapshot
    resetWalkPassport();
    expect(readSpottedStoryIds()).toEqual([]);
    expect(localStorage.getItem(WALK_PASSPORT_STORAGE_KEY)).toBeNull();
  });

  it('tracks per-trail completion counts and allCompleted across all stories via useWalkPassport', () => {
    const { result } = renderHook(() => useWalkPassport());

    expect(result.current.totalCount).toBe(LOCAL_STORIES.length);
    expect(result.current.spottedCount).toBe(0);
    expect(result.current.allCompleted).toBe(false);
    expect(result.current.trailProgress).toHaveLength(WALKING_ADVENTURES.length);

    // Stamp all stories in the first trail ('trains-canal')
    const trainsStories = LOCAL_STORIES.filter((s) => s.adventureId === 'trains-canal');
    act(() => {
      for (const story of trainsStories) {
        result.current.toggleSpotted(story.id);
      }
    });

    expect(result.current.spottedCount).toBe(trainsStories.length);
    expect(result.current.getTrailCount('trains-canal')).toEqual({
      spotted: trainsStories.length,
      total: trainsStories.length,
      completed: true,
    });
    expect(result.current.getTrailCount('abbey-village').completed).toBe(false);
    expect(result.current.allCompleted).toBe(false);

    // Stamp all remaining stories
    act(() => {
      for (const story of LOCAL_STORIES) {
        if (!result.current.isSpotted(story.id)) {
          result.current.toggleSpotted(story.id);
        }
      }
    });

    expect(result.current.spottedCount).toBe(LOCAL_STORIES.length);
    expect(result.current.allCompleted).toBe(true);
    expect(result.current.trailProgress.every((t) => t.completed)).toBe(true);

    act(() => {
      result.current.resetPassport();
    });
    expect(result.current.spottedCount).toBe(0);
    expect(result.current.allCompleted).toBe(false);
  });

  it('recovers safely from corrupted localStorage payloads and falls back to memory if storage throws', () => {
    localStorage.setItem(WALK_PASSPORT_STORAGE_KEY, '{corrupt-json');
    expect(readSpottedStoryIds()).toEqual([]);

    localStorage.setItem(
      WALK_PASSPORT_STORAGE_KEY,
      JSON.stringify([LOCAL_STORIES[0].id, 'bogus-id', 42, LOCAL_STORIES[0].id])
    );
    expect(readSpottedStoryIds()).toEqual([LOCAL_STORIES[0].id]);

    // Simulate private browsing / blocked localStorage
    const getSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    const setSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });

    try {
      const targetId = LOCAL_STORIES[2].id;
      expect(toggleSpottedStory(targetId)).toBe(true);
      expect(isStorySpotted(targetId)).toBe(true);
      expect(toggleSpottedStory(targetId)).toBe(false);
      expect(isStorySpotted(targetId)).toBe(false);
    } finally {
      getSpy.mockRestore();
      setSpy.mockRestore();
    }
  });
});
