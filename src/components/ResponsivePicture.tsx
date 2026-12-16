import type { MouseEventHandler, ReactEventHandler } from 'react';
import type { ImageVariant } from '../data/types';

export type PictureMode = 'responsive' | 'display' | 'full';

export function buildWebpSrcSet(
  variant?: ImageVariant,
  mode: PictureMode = 'responsive'
): string | undefined {
  if (!variant) return undefined;
  if (mode === 'full') return variant.full;

  const entries: string[] = [];
  if (variant.w480) entries.push(`${variant.w480} 480w`);
  if (variant.w800) entries.push(`${variant.w800} 800w`);
  if (variant.w1600) entries.push(`${variant.w1600} 1600w`);
  if (mode === 'responsive' || !variant.w1600) {
    entries.push(`${variant.full} ${variant.width}w`);
  }
  return entries.join(', ');
}

interface ResponsivePictureProps {
  file: string;
  alt: string;
  variant?: ImageVariant;
  mode?: PictureMode;
  sizes?: string;
  width?: number;
  height?: number;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  className?: string;
  pictureClassName?: string;
  onClick?: MouseEventHandler<HTMLImageElement>;
  onLoad?: ReactEventHandler<HTMLImageElement>;
}

export function ResponsivePicture({
  file,
  alt,
  variant,
  mode = 'responsive',
  sizes,
  width,
  height,
  loading,
  decoding = 'async',
  fetchPriority,
  className,
  pictureClassName,
  onClick,
  onLoad,
}: ResponsivePictureProps) {
  const srcSet = buildWebpSrcSet(variant, mode);
  const resolvedWidth = width ?? variant?.width;
  const resolvedHeight = height ?? variant?.height;

  return (
    <picture className={pictureClassName}>
      {srcSet && (
        <source type="image/webp" srcSet={srcSet} sizes={mode === 'full' ? undefined : sizes} />
      )}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: keyboard zoom is provided by the companion toolbar button when onClick is passed */}
      <img
        src={`/images/${file}`}
        alt={alt}
        width={resolvedWidth}
        height={resolvedHeight}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        className={className}
        onClick={onClick}
        onLoad={onLoad}
      />
    </picture>
  );
}
