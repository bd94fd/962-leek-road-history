// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getVariantAspectRatio, shouldUseArchivalMatte } from './mediaFraming';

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

  it('handles missing or invalid dimensions safely and enforces the 1.25x mismatch threshold', () => {
    // Exact 1.25x mismatch stays full-bleed; slightly above 1.25x uses archival matte
    expect(shouldUseArchivalMatte({ width: 1250, height: 1000, profile: 'photo' }, 1)).toBe(false);
    expect(shouldUseArchivalMatte({ width: 1260, height: 1000, profile: 'photo' }, 1)).toBe(true);
    expect(getVariantAspectRatio(undefined)).toBeNull();
    expect(getVariantAspectRatio({ width: 0, height: 400, profile: 'photo' })).toBeNull();
    expect(shouldUseArchivalMatte(undefined, 4 / 3)).toBe(false);
    expect(shouldUseArchivalMatte({ width: 800, height: 600, profile: 'photo' }, 0)).toBe(false);
  });
});
