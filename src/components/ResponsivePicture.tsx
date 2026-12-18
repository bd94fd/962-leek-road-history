import {
  type CSSProperties,
  type MouseEventHandler,
  type ReactEventHandler,
  useContext,
} from 'react';
import type { ImageVariant } from '../data/types';
import { PrintModeContext } from './PrintModeContext';

export type PictureMode = 'thumbnail' | 'responsive' | 'display' | 'full';

export function buildWebpSrcSet(
  variant?: ImageVariant,
  mode: PictureMode = 'responsive'
): string | undefined {
  if (!variant) return undefined;
  if (mode === 'full') return variant.full;

  const entries: string[] = [];
  if (variant.w480) entries.push(`${variant.w480} 480w`);
  if (variant.w640) entries.push(`${variant.w640} 640w`);
  if (variant.w800) entries.push(`${variant.w800} 800w`);

  if (mode === 'thumbnail') {
    if (!variant.w800) {
      entries.push(`${variant.thumbNative ?? variant.full} ${variant.width}w`);
    }
    return entries.join(', ');
  }

  if (variant.w1200) entries.push(`${variant.w1200} 1200w`);
  if (variant.w1600) entries.push(`${variant.w1600} 1600w`);
  if (mode === 'display') {
    if (!variant.w1600) {
      entries.push(`${variant.thumbNative ?? variant.full} ${variant.width}w`);
    }
    return entries.join(', ');
  }

  entries.push(`${variant.full} ${variant.width}w`);
  return entries.join(', ');
}

export function buildAvifSrcSet(
  variant?: ImageVariant,
  mode: PictureMode = 'responsive'
): string | undefined {
  const avif = variant?.avif;
  if (!variant || !avif) return undefined;

  if (mode === 'full') {
    if (variant.profile === 'document-lossless') return undefined;
    return avif.full ?? avif.thumbNative;
  }

  const entries: string[] = [];
  if (avif.w480) entries.push(`${avif.w480} 480w`);
  if (avif.w640) entries.push(`${avif.w640} 640w`);
  if (avif.w800) entries.push(`${avif.w800} 800w`);

  if (mode === 'thumbnail') {
    if (!avif.w800) {
      const nativeCandidate = avif.thumbNative ?? avif.full;
      if (nativeCandidate) {
        entries.push(`${nativeCandidate} ${variant.width}w`);
      }
    }
    return entries.length > 0 ? entries.join(', ') : undefined;
  }

  if (avif.w1200) entries.push(`${avif.w1200} 1200w`);
  if (avif.w1600) entries.push(`${avif.w1600} 1600w`);
  if (mode === 'display') {
    if (!avif.w1600) {
      const nativeCandidate = avif.thumbNative ?? avif.full;
      if (nativeCandidate) {
        entries.push(`${nativeCandidate} ${variant.width}w`);
      }
    }
    return entries.length > 0 ? entries.join(', ') : undefined;
  }

  const nativeCandidate = avif.full ?? avif.thumbNative;
  if (nativeCandidate) {
    entries.push(`${nativeCandidate} ${variant.width}w`);
  }
  return entries.length > 0 ? entries.join(', ') : undefined;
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
  style?: CSSProperties;
  onClick?: MouseEventHandler<HTMLImageElement>;
  onLoad?: ReactEventHandler<HTMLImageElement>;
  onError?: ReactEventHandler<HTMLImageElement>;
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
  style,
  onClick,
  onLoad,
  onError,
}: ResponsivePictureProps) {
  const isPrinting = useContext(PrintModeContext);
  const resolvedLoading = isPrinting ? 'eager' : loading;
  const avifSrcSet = buildAvifSrcSet(variant, mode);
  const webpSrcSet = buildWebpSrcSet(variant, mode);
  const resolvedWidth = width ?? variant?.width;
  const resolvedHeight = height ?? variant?.height;
  const fallbackSrc = variant
    ? mode === 'full'
      ? variant.full
      : (variant.w800 ?? variant.thumbNative ?? variant.full)
    : `/images/${file}`;
  const resolvedStyle: CSSProperties | undefined =
    variant?.focalPosition || style
      ? {
          ...(variant?.focalPosition ? { objectPosition: variant.focalPosition } : {}),
          ...style,
        }
      : undefined;

  return (
    <picture className={pictureClassName}>
      {avifSrcSet && (
        <source type="image/avif" srcSet={avifSrcSet} sizes={mode === 'full' ? undefined : sizes} />
      )}
      {webpSrcSet && (
        <source type="image/webp" srcSet={webpSrcSet} sizes={mode === 'full' ? undefined : sizes} />
      )}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: keyboard zoom is provided by the companion toolbar button when onClick is passed */}
      <img
        src={fallbackSrc}
        alt={alt}
        width={resolvedWidth}
        height={resolvedHeight}
        loading={resolvedLoading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        className={className}
        style={resolvedStyle}
        onClick={onClick}
        onLoad={onLoad}
        onError={onError}
      />
    </picture>
  );
}
