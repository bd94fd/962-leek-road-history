// @vitest-environment node
import { describe, expect, it } from 'vitest';
import exploreMedia from '../data/exploreMedia.json';
import { LOCAL_STORY_SUMMARIES } from '../data/localStoriesIndex';
import {
  getVariantAspectRatio,
  shouldUseArchivalMatte,
  shouldUseExploreCardMatte,
} from './mediaFraming';

describe('mediaFraming — aspect-aware archival matte framing', () => {
  it('returns contain/matte for document-lossless plates regardless of aspect ratio', () => {
    expect(
      shouldUseArchivalMatte({ width: 800, height: 600, profile: 'document-lossless' }, 4 / 3)
    ).toBe(true);
    expect(
      shouldUseArchivalMatte({ width: 1264, height: 457, profile: 'document-lossless' }, 4 / 3)
    ).toBe(true);
  });

  it('keeps standard 4:3 and 3:2 landscape photographs full-bleed in 4:3 and 16:10 frames', () => {
    // 4:3 (1.333) against 4:3 (1.333) => 1.0x
    expect(shouldUseArchivalMatte({ width: 800, height: 600, profile: 'photo' }, 4 / 3)).toBe(
      false
    );
    // 3:2 (1.5) against 4:3 (1.333) => 1.125x <= 1.25x
    expect(shouldUseArchivalMatte({ width: 720, height: 480, profile: 'photo' }, 4 / 3)).toBe(
      false
    );
    // 4:3 (1.333) against 16:10 (1.6) => 1.20x <= 1.25x
    expect(shouldUseArchivalMatte({ width: 800, height: 600, profile: 'photo' }, 16 / 10)).toBe(
      false
    );
    // 3:2 (1.5) against 16:10 (1.6) => 1.067x <= 1.25x
    expect(shouldUseArchivalMatte({ width: 720, height: 480, profile: 'photo' }, 16 / 10)).toBe(
      false
    );
  });

  it('switches portrait, square, and panoramic photographs exceeding 1.25x to archival matte', () => {
    // Caldon Canal milemarker portrait (1138x1712 => 0.665 vs 4:3 => 2.01x)
    expect(shouldUseArchivalMatte({ width: 1138, height: 1712, profile: 'photo' }, 4 / 3)).toBe(
      true
    );
    // Square 1:1 Ivy House Lift Bridge (1.0 vs 4:3 => 1.33x > 1.25x)
    expect(shouldUseArchivalMatte({ width: 1024, height: 1024, profile: 'photo' }, 4 / 3)).toBe(
      true
    );
    // Square 1:1 against 16:10 => 1.60x > 1.25x
    expect(shouldUseArchivalMatte({ width: 1024, height: 1024, profile: 'photo' }, 16 / 10)).toBe(
      true
    );
    // Panoramic 2.58:1 aerial (852x330 vs 4:3 => 1.94x > 1.25x)
    expect(shouldUseArchivalMatte({ width: 852, height: 330, profile: 'photo' }, 4 / 3)).toBe(true);
    // Wide 1.90:1 station photo (640x337 vs 4:3 => 1.42x > 1.25x)
    expect(shouldUseArchivalMatte({ width: 640, height: 337, profile: 'photo' }, 4 / 3)).toBe(true);
    // 1836 OS drawing portrait (1920x2575 => 0.746 vs 4:3 => 1.79x > 1.25x)
    expect(shouldUseArchivalMatte({ width: 1920, height: 2575, profile: 'photo' }, 4 / 3)).toBe(
      true
    );
  });

  it('handles missing or invalid dimensions safely and enforces the inclusive 1.25x mismatch threshold', () => {
    // Slightly below 1.25x stays full-bleed; exact 1.25x and above use archival matte
    expect(shouldUseArchivalMatte({ width: 1240, height: 1000, profile: 'photo' }, 1)).toBe(false);
    expect(shouldUseArchivalMatte({ width: 1250, height: 1000, profile: 'photo' }, 1)).toBe(true);
    expect(shouldUseArchivalMatte({ width: 1260, height: 1000, profile: 'photo' }, 1)).toBe(true);
    expect(getVariantAspectRatio(undefined)).toBeNull();
    expect(getVariantAspectRatio({ width: 0, height: 400, profile: 'photo' })).toBeNull();
    expect(shouldUseArchivalMatte(undefined, 4 / 3)).toBe(false);
    expect(shouldUseArchivalMatte({ width: 800, height: 600, profile: 'photo' }, 0)).toBe(false);
  });

  it('shouldUseExploreCardMatte enforces the shared 1.25x mismatch threshold across 4:3 desktop and 16:9 mobile frames', () => {
    // Near-square (1.068:1 Adderley Green Colliery) stays full-bleed on desktop 4:3 (1.248x <= 1.25x)
    // but switches to archival matte on mobile 16:9 (1.665x > 1.25x)
    expect(shouldUseExploreCardMatte({ width: 502, height: 470, profile: 'photo' }, 4 / 3)).toBe(
      false
    );
    expect(shouldUseExploreCardMatte({ width: 502, height: 470, profile: 'photo' }, 16 / 9)).toBe(
      true
    );

    // Wide 16:9 and 1.90:1 covers switch to archival matte in 4:3 frames (1.334x / 1.424x > 1.25x)
    // while remaining full-bleed in 16:9 frames (1.000x / 1.068x <= 1.25x)
    expect(shouldUseExploreCardMatte({ width: 2800, height: 1575, profile: 'photo' }, 4 / 3)).toBe(
      true
    );
    expect(shouldUseExploreCardMatte({ width: 2800, height: 1575, profile: 'photo' }, 16 / 9)).toBe(
      false
    );
    expect(shouldUseExploreCardMatte({ width: 640, height: 337, profile: 'photo' }, 4 / 3)).toBe(
      true
    );
    expect(shouldUseExploreCardMatte({ width: 640, height: 337, profile: 'photo' }, 16 / 9)).toBe(
      false
    );

    // Document scans, extreme panoramas, and tall portraits remain matted
    expect(
      shouldUseExploreCardMatte({ width: 1200, height: 900, profile: 'document-lossless' })
    ).toBe(true);
    expect(shouldUseExploreCardMatte({ width: 2050, height: 1000, profile: 'photo' })).toBe(true);
    expect(shouldUseExploreCardMatte({ width: 852, height: 330, profile: 'photo' })).toBe(true);
    expect(shouldUseExploreCardMatte({ width: 600, height: 900, profile: 'photo' })).toBe(true);

    // Missing or invalid dimensions default safely to cover
    expect(shouldUseExploreCardMatte(undefined)).toBe(false);
    expect(shouldUseExploreCardMatte({ width: 0, height: 400, profile: 'photo' })).toBe(false);
  });

  it('keeps all exploreMedia story covers within 1.25x crop mismatch on both desktop 4:3 and mobile 16:9 frames', () => {
    const entries = Object.values(exploreMedia);
    expect(entries).toHaveLength(LOCAL_STORY_SUMMARIES.length);
    expect(entries.length).toBeGreaterThanOrEqual(70);

    for (const entry of entries) {
      const { width, height, profile } = entry.variant;
      const aspect = width / height;
      const variant = { width, height, profile: profile as 'photo' | 'document-lossless' };

      for (const frameAspect of [4 / 3, 16 / 9, 16 / 10]) {
        const mismatch = Math.max(aspect / frameAspect, frameAspect / aspect);
        const matte = shouldUseExploreCardMatte(variant, frameAspect);
        if (!matte) {
          expect(mismatch).toBeLessThan(1.25);
        }
      }
    }
  });
});
