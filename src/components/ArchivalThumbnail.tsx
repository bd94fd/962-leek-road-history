import type { ImageVariant } from '../data/types';
import { shouldUseArchivalMatte } from '../utils/mediaFraming';
import { ResponsivePicture } from './ResponsivePicture';

export type ArchivalThumbnailTone = 'light' | 'dark';

export interface ArchivalThumbnailProps {
  file: string;
  alt: string;
  variant?: ImageVariant;
  width: number;
  height: number;
  sizes: string;
  tone?: ArchivalThumbnailTone;
  loading?: 'lazy' | 'eager';
  className?: string;
}

/**
 * Museum-grade thumbnail framing primitive wrapping `ResponsivePicture` (`mode="thumbnail"`).
 * Automatically evaluates `shouldUseArchivalMatte` against the target frame dimensions so
 * `document-lossless` scans, portraits, and panoramas render uncropped (`object-contain`)
 * inside a warm archival paper well (`light`) or charcoal well (`dark`), while standard
 * aspect-matched plates retain full-bleed `object-cover`.
 */
export default function ArchivalThumbnail({
  file,
  alt,
  variant,
  width,
  height,
  sizes,
  tone = 'light',
  loading,
  className = '',
}: ArchivalThumbnailProps) {
  const frameAspectRatio = width > 0 && height > 0 ? width / height : 4 / 3;
  const useMatte = shouldUseArchivalMatte(variant, frameAspectRatio);

  const wellClasses = useMatte
    ? tone === 'dark'
      ? 'flex items-center justify-center bg-ink-primary/90 ring-1 ring-inset ring-white/15 p-0.5'
      : 'flex items-center justify-center bg-surface-muted/80 ring-1 ring-inset ring-border-hairline/80 p-0.5'
    : tone === 'dark'
      ? 'block bg-ink-primary/90'
      : 'block bg-surface-muted';

  return (
    <span
      data-archival-matte={useMatte ? 'true' : 'false'}
      data-archival-tone={tone}
      className={`overflow-hidden shrink-0 ${wellClasses} ${className}`.trim()}
    >
      <ResponsivePicture
        file={file}
        alt={alt}
        variant={variant}
        mode="thumbnail"
        sizes={sizes}
        width={width}
        height={height}
        loading={loading}
        pictureClassName={
          useMatte ? 'flex items-center justify-center w-full h-full' : 'block w-full h-full'
        }
        className={
          useMatte
            ? 'max-w-full max-h-full w-auto h-auto object-contain'
            : 'w-full h-full object-cover'
        }
      />
    </span>
  );
}
