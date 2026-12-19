import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import type { ImageVariant } from '../data/types';
import ArchivalThumbnail from './ArchivalThumbnail';

afterEach(() => {
  cleanup();
});

const DOC_LOSSLESS_VARIANT: ImageVariant = {
  width: 1200,
  height: 900,
  profile: 'document-lossless',
  full: 'full/doc.png',
  thumbNative: 'thumb/doc.png',
};

const TALL_PORTRAIT_VARIANT: ImageVariant = {
  width: 600,
  height: 1200,
  profile: 'photo',
  full: 'full/tall.webp',
  thumbNative: 'thumb/tall.webp',
};

const WIDE_PANORAMA_VARIANT: ImageVariant = {
  width: 2000,
  height: 600,
  profile: 'photo',
  full: 'full/pano.webp',
  thumbNative: 'thumb/pano.webp',
};

const STANDARD_PHOTO_VARIANT: ImageVariant = {
  width: 1200,
  height: 900,
  profile: 'photo',
  full: 'full/std.webp',
  thumbNative: 'thumb/std.webp',
};

describe('ArchivalThumbnail', () => {
  it('applies uncropped archival matte (object-contain) for document-lossless plates in light tone', () => {
    const { container } = render(
      <ArchivalThumbnail
        file="sample-doc.png"
        alt="Sample archival document"
        variant={DOC_LOSSLESS_VARIANT}
        width={64}
        height={48}
        sizes="64px"
        tone="light"
      />
    );
    const frame = container.querySelector('[data-archival-matte]');
    expect(frame?.getAttribute('data-archival-matte')).toBe('true');
    expect(frame?.getAttribute('data-archival-tone')).toBe('light');
    expect(frame?.className).toContain('bg-surface-muted');
    const img = container.querySelector('img');
    expect(img?.className).toContain('object-contain');
    expect(img?.className).not.toContain('object-cover');
  });

  it('applies dark archival charcoal matte for tall portraits and wide panoramas when tone="dark"', () => {
    for (const variant of [TALL_PORTRAIT_VARIANT, WIDE_PANORAMA_VARIANT]) {
      cleanup();
      const { container } = render(
        <ArchivalThumbnail
          file="sample-plate.jpg"
          alt="Aspect-mismatched plate"
          variant={variant}
          width={48}
          height={36}
          sizes="48px"
          tone="dark"
        />
      );
      const frame = container.querySelector('[data-archival-matte]');
      expect(frame?.getAttribute('data-archival-matte')).toBe('true');
      expect(frame?.getAttribute('data-archival-tone')).toBe('dark');
      expect(frame?.className).toContain('bg-ink-primary/90');
      const img = container.querySelector('img');
      expect(img?.className).toContain('object-contain');
    }
  });

  it('retains full-bleed object-cover for standard 4:3 photographs', () => {
    const { container } = render(
      <ArchivalThumbnail
        file="sample-photo.jpg"
        alt="Standard 4:3 plate"
        variant={STANDARD_PHOTO_VARIANT}
        width={64}
        height={48}
        sizes="64px"
      />
    );
    const frame = container.querySelector('[data-archival-matte]');
    expect(frame?.getAttribute('data-archival-matte')).toBe('false');
    const img = container.querySelector('img');
    expect(img?.className).toContain('object-cover');
  });
});
