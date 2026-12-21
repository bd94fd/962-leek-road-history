import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Copy,
  Download,
  ExternalLink,
  Info,
  LinkHorizontal,
  MapPin,
  RotateCcw,
  RotateCw,
  SlidersHorizontal,
  TriangleExclamationPoint,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  memo,
  type PointerEvent as ReactPointerEvent,
  type WheelEvent as ReactWheelEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AERIAL_INDEX, AERIAL_INDEX_BY_FILE } from '../data/aerialIndex';
import { findComparisonMetaForFile } from '../data/comparisonFileMatchIndex';
import { LANDMARK_INDEX, LANDMARK_INDEX_BY_ID } from '../data/landmarkIndex';
import { getCachedMapPlate, loadMapPlatesByFiles } from '../data/mapPlatesShards';
import type { GalleryItem } from '../data/types';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';
import { useCopyFeedback } from '../hooks/useCopyFeedback';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { detectAvifSupport, getCachedAvifSupport, markAvifSupported } from '../utils/avifSupport';
import { CITATION_STYLES, formatGalleryCitation, useCitationStyle } from '../utils/citationFormat';
import { LANDMARKS_BY_GALLERY_FILE } from '../utils/galleryFilters';
import { buildHashState } from '../utils/hashState';
import { getLightboxZoomAction, isLightboxRotateShortcut } from '../utils/keyboardShortcuts';
import {
  buildLightboxFilter,
  buildLightboxTransform,
  clampLightboxPan,
  clampLightboxScale,
  getLightboxDownloadFilename,
  getLightboxDownloadUrl,
  LIGHTBOX_DEFAULT_BRIGHTNESS,
  LIGHTBOX_DEFAULT_CONTRAST,
  LIGHTBOX_MAX_FILTER,
  LIGHTBOX_MAX_SCALE,
  LIGHTBOX_MIN_FILTER,
  LIGHTBOX_MIN_SCALE,
  type LightboxPan,
  type LightboxRotation,
  stepLightboxRotation,
  stepLightboxZoom,
} from '../utils/lightboxViewport';
import {
  DESKTOP_MODAL_RADIUS_CLASS,
  DISCLOSURE_REVEAL_CLASS,
  getRotatingChevronClass,
} from '../utils/overlayPrimitives';
import { getSavedItemKey, useSavedCollection } from '../utils/savedCollection';
import {
  computeBearingDegrees,
  computeDistanceMeters,
  formatCardinalDirection,
} from '../utils/walkingDistance';
import ArchivalThumbnail from './ArchivalThumbnail';
import { CopyActionButton } from './CopyActionButton';
import { buildAvifSrcSet, buildWebpSrcSet, ResponsivePicture } from './ResponsivePicture';
import { SavedItemAnnotations } from './SavedItemAnnotations';

interface LightboxModalProps {
  item: GalleryItem | null;
  items?: GalleryItem[];
  onNavigate?: (item: GalleryItem) => void;
  onViewOnMap?: (landmarkId: string) => void;
  onCompare?: (pairId: string, indices?: { beforeIndex?: number; afterIndex?: number }) => void;
  onCustomCompare?: (beforeFile: string) => void;
  onClose: () => void;
}

const LIGHTBOX_SIZES = '(min-width: 1024px) 960px, 92vw';
const PAN_STEP_PX = 60;
const SLOW_EFFECTIVE_TYPES = new Set(['slow-2g', '2g', '3g']);

function formatNearbyDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.max(10, Math.round(meters / 10) * 10)} m`;
  }
  return `${(meters / 1000).toFixed(1)} km`;
}

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

function shouldSkipNeighborPreload(): boolean {
  if (typeof navigator === 'undefined') return false;
  const connection = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (!connection) return false;
  if (connection.saveData) return true;
  if (connection.effectiveType && SLOW_EFFECTIVE_TYPES.has(connection.effectiveType)) return true;
  return false;
}

function selectNeighborPreloadUrl(
  item: GalleryItem,
  viewportWidth: number,
  preferAvif = false
): string {
  const variant = item.variant;
  const webpFallback =
    viewportWidth < 768
      ? (variant?.w800 ?? variant?.thumbNative ?? variant?.full ?? `/images/${item.file}`)
      : (variant?.w1600 ??
        variant?.w800 ??
        variant?.thumbNative ??
        variant?.full ??
        `/images/${item.file}`);

  if (preferAvif && variant?.avif) {
    const avif = variant.avif;
    if (viewportWidth < 768) {
      return avif.w800 ?? avif.thumbNative ?? avif.full ?? webpFallback;
    }
    return avif.w1600 ?? avif.w800 ?? avif.thumbNative ?? avif.full ?? webpFallback;
  }

  return webpFallback;
}

const LightboxModal = memo(function LightboxModal({
  item,
  items,
  onNavigate,
  onViewOnMap,
  onCompare,
  onCustomCompare,
  onClose,
}: LightboxModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const zoomGroupRef = useRef<HTMLDivElement | null>(null);
  const transformWrapperRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const pendingPanRef = useRef<LightboxPan>({ x: 0, y: 0 });
  const panRafIdRef = useRef<number | null>(null);

  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState<LightboxPan>({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<LightboxRotation>(0);
  const rotationRef = useRef<LightboxRotation>(0);
  const [brightness, setBrightness] = useState<number>(LIGHTBOX_DEFAULT_BRIGHTNESS);
  const [contrast, setContrast] = useState<number>(LIGHTBOX_DEFAULT_CONTRAST);
  const [inverted, setInverted] = useState(false);
  const brightnessRef = useRef<number>(LIGHTBOX_DEFAULT_BRIGHTNESS);
  const contrastRef = useRef<number>(LIGHTBOX_DEFAULT_CONTRAST);
  const invertedRef = useRef<boolean>(false);
  const brightnessInputRef = useRef<HTMLInputElement | null>(null);
  const contrastInputRef = useRef<HTMLInputElement | null>(null);
  const brightnessReadoutRef = useRef<HTMLSpanElement | null>(null);
  const contrastReadoutRef = useRef<HTMLSpanElement | null>(null);
  const filterRafIdRef = useRef<number | null>(null);
  const isDraggingFilterRef = useRef(false);
  const pinchRafIdRef = useRef<number | null>(null);
  const pendingPinchScaleRef = useRef<number>(1);
  const isPinchingRef = useRef(false);
  const [adjustPanelOpen, setAdjustPanelOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [loadedFile, setLoadedFile] = useState<string | null>(null);
  const [failedFile, setFailedFile] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const {
    copied: copiedLink,
    copy: copyLink,
    reset: resetLink,
  } = useCopyFeedback({ successDurationMs: 1800 });
  const [citationStyle, setCitationStyle] = useCitationStyle();
  const {
    copied: copiedCitation,
    copy: copyCitation,
    reset: resetCitation,
  } = useCopyFeedback({
    successDurationMs: 1800,
  });
  const [mobileDetailsOpen, setMobileDetailsOpen] = useState(false);
  const [citePanelOpen, setCitePanelOpen] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const isMobileViewport = useMediaQuery('(max-width: 639px)');

  const touchStartXRef = useRef<number | null>(null);
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartScaleRef = useRef<number>(1);
  const dragOriginRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const isOpen = Boolean(item);
  const zoomed = scale > 1;
  const zoomPercent = Math.round(scale * 100);

  const cancelPendingPanFrame = useCallback(() => {
    if (panRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(panRafIdRef.current);
      panRafIdRef.current = null;
    }
  }, []);

  const cancelPendingFilterFrame = useCallback(() => {
    if (filterRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(filterRafIdRef.current);
      filterRafIdRef.current = null;
    }
  }, []);

  const cancelPendingPinchFrame = useCallback(() => {
    if (pinchRafIdRef.current !== null && typeof window !== 'undefined') {
      window.cancelAnimationFrame?.(pinchRafIdRef.current);
      pinchRafIdRef.current = null;
    }
  }, []);

  const applyPanDomTransform = useCallback((nextPan: LightboxPan, activeScale: number) => {
    const wrapper = transformWrapperRef.current;
    if (wrapper) {
      wrapper.style.transform = buildLightboxTransform(nextPan, activeScale, rotationRef.current);
    }
  }, []);

  const applyFilterDom = useCallback(
    (nextBrightness: number, nextContrast: number, nextInverted: boolean) => {
      const wrapper = transformWrapperRef.current;
      if (wrapper) {
        wrapper.style.filter =
          buildLightboxFilter(nextBrightness, nextContrast, nextInverted) ?? '';
      }
      if (brightnessReadoutRef.current) {
        brightnessReadoutRef.current.textContent = `${nextBrightness}%`;
      }
      if (contrastReadoutRef.current) {
        contrastReadoutRef.current.textContent = `${nextContrast}%`;
      }
    },
    []
  );

  useEffect(() => {
    return () => {
      cancelPendingPanFrame();
      cancelPendingFilterFrame();
      cancelPendingPinchFrame();
    };
  }, [cancelPendingPanFrame, cancelPendingFilterFrame, cancelPendingPinchFrame]);

  useEffect(() => {
    if (!dragOriginRef.current) {
      pendingPanRef.current = pan;
    }
  }, [pan]);

  useEffect(() => {
    if (!isDraggingFilterRef.current) {
      brightnessRef.current = brightness;
      contrastRef.current = contrast;
      invertedRef.current = inverted;
      if (brightnessInputRef.current && brightnessInputRef.current.value !== String(brightness)) {
        brightnessInputRef.current.value = String(brightness);
      }
      if (contrastInputRef.current && contrastInputRef.current.value !== String(contrast)) {
        contrastInputRef.current.value = String(contrast);
      }
    }
  }, [brightness, contrast, inverted]);

  const commitFilterDrag = useCallback(() => {
    if (!isDraggingFilterRef.current) return;
    isDraggingFilterRef.current = false;
    cancelPendingFilterFrame();
    applyFilterDom(brightnessRef.current, contrastRef.current, invertedRef.current);
    setBrightness(brightnessRef.current);
    setContrast(contrastRef.current);
  }, [applyFilterDom, cancelPendingFilterFrame]);

  const resetAdjustments = useCallback(() => {
    cancelPendingFilterFrame();
    isDraggingFilterRef.current = false;
    rotationRef.current = 0;
    brightnessRef.current = LIGHTBOX_DEFAULT_BRIGHTNESS;
    contrastRef.current = LIGHTBOX_DEFAULT_CONTRAST;
    invertedRef.current = false;
    applyFilterDom(LIGHTBOX_DEFAULT_BRIGHTNESS, LIGHTBOX_DEFAULT_CONTRAST, false);
    setRotation(0);
    setBrightness(LIGHTBOX_DEFAULT_BRIGHTNESS);
    setContrast(LIGHTBOX_DEFAULT_CONTRAST);
    setInverted(false);
  }, [applyFilterDom, cancelPendingFilterFrame]);

  const rotateBy = useCallback(() => {
    setRotation((prev) => {
      const next = stepLightboxRotation(prev);
      rotationRef.current = next;
      return next;
    });
  }, []);

  const resetViewport = useCallback(() => {
    cancelPendingPanFrame();
    cancelPendingFilterFrame();
    cancelPendingPinchFrame();
    isDraggingFilterRef.current = false;
    isPinchingRef.current = false;
    pendingPinchScaleRef.current = 1;
    pendingPanRef.current = { x: 0, y: 0 };
    rotationRef.current = 0;
    brightnessRef.current = LIGHTBOX_DEFAULT_BRIGHTNESS;
    contrastRef.current = LIGHTBOX_DEFAULT_CONTRAST;
    invertedRef.current = false;
    applyPanDomTransform({ x: 0, y: 0 }, 1);
    applyFilterDom(LIGHTBOX_DEFAULT_BRIGHTNESS, LIGHTBOX_DEFAULT_CONTRAST, false);
    setScale(1);
    setPan({ x: 0, y: 0 });
    setRotation(0);
    setBrightness(LIGHTBOX_DEFAULT_BRIGHTNESS);
    setContrast(LIGHTBOX_DEFAULT_CONTRAST);
    setInverted(false);
    setAdjustPanelOpen(false);
    setMobileToolsOpen(false);
    setIsDragging(false);
    dragOriginRef.current = null;
  }, [
    applyFilterDom,
    applyPanDomTransform,
    cancelPendingFilterFrame,
    cancelPendingPanFrame,
    cancelPendingPinchFrame,
  ]);

  const applyScale = useCallback(
    (nextRaw: number) => {
      cancelPendingPanFrame();
      const next = clampLightboxScale(nextRaw);
      setScale(next);
      if (next <= 1) {
        pendingPanRef.current = { x: 0, y: 0 };
        setPan({ x: 0, y: 0 });
      } else {
        const stage = stageRef.current;
        const w = stage?.clientWidth || 800;
        const h = stage?.clientHeight || 500;
        setPan((prev) => {
          const clamped = clampLightboxPan(prev, next, w, h);
          pendingPanRef.current = clamped;
          return clamped;
        });
      }
    },
    [cancelPendingPanFrame]
  );

  const uniqueItems = useMemo(() => {
    if (!items || items.length === 0) return undefined;
    const seen = new Set<string>();
    const deduped: GalleryItem[] = [];
    for (const entry of items) {
      if (seen.has(entry.file)) continue;
      seen.add(entry.file);
      deduped.push(entry);
    }
    return deduped;
  }, [items]);

  const currentIndex =
    item && uniqueItems && uniqueItems.length > 0
      ? uniqueItems.findIndex((entry) => entry.file === item.file)
      : -1;
  const hasGalleryNav = Boolean(
    uniqueItems && uniqueItems.length > 1 && currentIndex !== -1 && onNavigate
  );

  const goPrev = useCallback(() => {
    if (!uniqueItems || uniqueItems.length < 2 || currentIndex === -1 || !onNavigate) return;
    const prevIdx = (currentIndex - 1 + uniqueItems.length) % uniqueItems.length;
    resetViewport();
    onNavigate(uniqueItems[prevIdx]);
  }, [uniqueItems, currentIndex, onNavigate, resetViewport]);

  const goNext = useCallback(() => {
    if (!uniqueItems || uniqueItems.length < 2 || currentIndex === -1 || !onNavigate) return;
    const nextIdx = (currentIndex + 1) % uniqueItems.length;
    resetViewport();
    onNavigate(uniqueItems[nextIdx]);
  }, [uniqueItems, currentIndex, onNavigate, resetViewport]);

  const goFirst = useCallback(() => {
    if (!uniqueItems || uniqueItems.length < 2 || !onNavigate) return;
    resetViewport();
    onNavigate(uniqueItems[0]);
  }, [uniqueItems, onNavigate, resetViewport]);

  const goLast = useCallback(() => {
    if (!uniqueItems || uniqueItems.length < 2 || !onNavigate) return;
    resetViewport();
    onNavigate(uniqueItems[uniqueItems.length - 1]);
  }, [uniqueItems, onNavigate, resetViewport]);

  const handleCopyLink = useCallback(async () => {
    if (!item || typeof window === 'undefined') return;
    const hash = buildHashState({ tab: 'gallery', cat: 'All', img: item.file });
    const url = `${window.location.origin}${window.location.pathname}${hash}`;
    await copyLink(url);
  }, [item, copyLink]);

  const handleCopyCitation = useCallback(async () => {
    if (!item) return;
    const text = formatGalleryCitation(item, citationStyle);
    await copyCitation(text);
  }, [item, citationStyle, copyCitation]);

  useBodyScrollLock(isOpen);

  // Open/close native <dialog> and manage & restore focus (StrictMode-safe)
  useEffect(() => {
    if (!isOpen) {
      resetViewport();
      return;
    }

    const dialog = dialogRef.current;
    const activeEl = document.activeElement;
    if (activeEl instanceof HTMLElement && !dialog?.contains(activeEl)) {
      previouslyFocusedRef.current = activeEl;
    }

    if (dialog && !dialog.open) {
      if (typeof dialog.showModal === 'function') {
        try {
          dialog.showModal();
        } catch {
          dialog.setAttribute('open', '');
        }
      } else {
        dialog.setAttribute('open', '');
      }
    }

    closeButtonRef.current?.focus();

    return () => {
      if (dialog?.open || dialog?.hasAttribute('open')) {
        if (typeof dialog.close === 'function') {
          try {
            dialog.close();
          } catch {
            dialog.removeAttribute('open');
          }
        } else {
          dialog.removeAttribute('open');
        }
      }

      const target = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      if (target && typeof target.focus === 'function' && target.isConnected) {
        target.focus();
      }
    };
  }, [isOpen, resetViewport]);

  // Fallback focus if gallery nav controls unmount while holding focus
  useEffect(() => {
    if (!isOpen || hasGalleryNav) return;
    const dialog = dialogRef.current;
    if (dialog && !dialog.contains(document.activeElement)) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen, hasGalleryNav]);

  // Keyboard navigation (Escape, Arrow keys / Home / End for pan when zoomed or gallery nav, +, -, 0)
  useEffect(() => {
    if (!item) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      const isEditingField =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        (target instanceof HTMLElement && target.isContentEditable);

      if (event.key === 'Escape') {
        if (isEditingField && target instanceof HTMLElement) {
          event.preventDefault();
          target.blur();
          return;
        }
        event.preventDefault();
        onClose();
        return;
      }

      if (isEditingField) {
        return;
      }

      const activeEl = document.activeElement;
      const isZoomControlFocused = Boolean(
        activeEl &&
          (zoomGroupRef.current?.contains(activeEl) || stageRef.current?.contains(activeEl))
      );
      const zoomAction = getLightboxZoomAction(event, isZoomControlFocused);
      if (zoomAction === 'in') {
        event.preventDefault();
        applyScale(stepLightboxZoom(scale, 'in'));
        return;
      }
      if (zoomAction === 'out') {
        event.preventDefault();
        applyScale(stepLightboxZoom(scale, 'out'));
        return;
      }
      if (zoomAction === 'reset') {
        event.preventDefault();
        resetViewport();
        return;
      }

      const rotateAction = isLightboxRotateShortcut(event, isZoomControlFocused);
      if (rotateAction) {
        event.preventDefault();
        rotateBy();
        return;
      }

      if (zoomed && !event.shiftKey) {
        const stage = stageRef.current;
        const w = stage?.clientWidth || 800;
        const h = stage?.clientHeight || 500;

        const panBy = (dx: number, dy: number) => {
          setPan((prev) => clampLightboxPan({ x: prev.x + dx, y: prev.y + dy }, scale, w, h));
          if (stage) {
            if (typeof stage.scrollBy === 'function') {
              stage.scrollBy({ left: -dx, top: -dy, behavior: 'auto' });
            } else {
              stage.scrollLeft -= dx;
              stage.scrollTop -= dy;
            }
          }
        };

        if (event.key === 'ArrowUp') {
          event.preventDefault();
          panBy(0, PAN_STEP_PX);
          return;
        }
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          panBy(0, -PAN_STEP_PX);
          return;
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          panBy(PAN_STEP_PX, 0);
          return;
        }
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          panBy(-PAN_STEP_PX, 0);
          return;
        }
        if (event.key === 'Home') {
          event.preventDefault();
          setPan({ x: 0, y: 0 });
          if (stage) {
            if (typeof stage.scrollTo === 'function') {
              stage.scrollTo({ left: 0, top: 0, behavior: 'auto' });
            } else {
              stage.scrollLeft = 0;
              stage.scrollTop = 0;
            }
          }
          return;
        }
        if (event.key === 'End') {
          event.preventDefault();
          const maxPan = clampLightboxPan({ x: -10000, y: -10000 }, scale, w, h);
          setPan(maxPan);
          if (stage) {
            if (typeof stage.scrollTo === 'function') {
              stage.scrollTo({
                left: stage.scrollWidth,
                top: stage.scrollHeight,
                behavior: 'auto',
              });
            } else {
              stage.scrollLeft = stage.scrollWidth;
              stage.scrollTop = stage.scrollHeight;
            }
          }
          return;
        }
      }

      if (event.key === 'ArrowLeft' && hasGalleryNav) {
        event.preventDefault();
        goPrev();
      } else if (event.key === 'ArrowRight' && hasGalleryNav) {
        event.preventDefault();
        goNext();
      } else if (event.key === 'Home' && hasGalleryNav) {
        event.preventDefault();
        goFirst();
      } else if (event.key === 'End' && hasGalleryNav) {
        event.preventDefault();
        goLast();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    item,
    scale,
    zoomed,
    hasGalleryNav,
    goPrev,
    goNext,
    goFirst,
    goLast,
    onClose,
    applyScale,
    resetViewport,
    rotateBy,
  ]);

  const handleStageWheel = useCallback(
    (event: ReactWheelEvent<HTMLDivElement>) => {
      if (!event.ctrlKey && !zoomed && Math.abs(event.deltaY) < 4) return;
      event.preventDefault();
      const direction = event.deltaY < 0 ? 'in' : 'out';
      applyScale(stepLightboxZoom(scale, direction));
    },
    [scale, zoomed, applyScale]
  );

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!zoomed || event.button !== 0) return;
      cancelPendingPanFrame();
      dragOriginRef.current = {
        clientX: event.clientX,
        clientY: event.clientY,
        panX: pendingPanRef.current.x,
        panY: pendingPanRef.current.y,
      };
      setIsDragging(true);
      event.currentTarget.setPointerCapture?.(event.pointerId);
    },
    [zoomed, cancelPendingPanFrame]
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const origin = dragOriginRef.current;
      if (!origin || !zoomed) return;
      const stage = stageRef.current;
      const w = stage?.clientWidth || 800;
      const h = stage?.clientHeight || 500;
      const next = clampLightboxPan(
        {
          x: origin.panX + (event.clientX - origin.clientX),
          y: origin.panY + (event.clientY - origin.clientY),
        },
        scale,
        w,
        h
      );
      pendingPanRef.current = next;
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        if (panRafIdRef.current === null) {
          panRafIdRef.current = window.requestAnimationFrame(() => {
            panRafIdRef.current = null;
            applyPanDomTransform(pendingPanRef.current, scale);
          });
        }
      } else {
        applyPanDomTransform(next, scale);
      }
    },
    [zoomed, scale, applyPanDomTransform]
  );

  const handlePointerUp = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (dragOriginRef.current) {
        dragOriginRef.current = null;
        cancelPendingPanFrame();
        const finalPan = pendingPanRef.current;
        applyPanDomTransform(finalPan, scale);
        setPan(finalPan);
        setIsDragging(false);
        event.currentTarget.releasePointerCapture?.(event.pointerId);
      }
    },
    [scale, applyPanDomTransform, cancelPendingPanFrame]
  );

  // Gate neighbor preloading behind active image load, idle callback, viewport tier, and NetworkInformation
  useEffect(() => {
    if (!item || !uniqueItems || uniqueItems.length < 2) return;
    if (currentIndex === -1) return;
    if (loadedFile !== item.file) return;
    if (shouldSkipNeighborPreload()) return;

    const neighbors: GalleryItem[] = [];
    if (currentIndex > 0) neighbors.push(uniqueItems[currentIndex - 1]);
    if (currentIndex < uniqueItems.length - 1) neighbors.push(uniqueItems[currentIndex + 1]);
    if (neighbors.length === 0) return;

    let cancelled = false;
    const preloaders: HTMLImageElement[] = [];

    const runPreload = () => {
      if (cancelled || shouldSkipNeighborPreload()) return;
      const viewportWidth = typeof window !== 'undefined' ? window.innerWidth : 1280;
      const startPreload = (preferAvif: boolean) => {
        if (cancelled || shouldSkipNeighborPreload()) return;
        for (const neighbor of neighbors) {
          const preloader = new Image();
          preloader.decoding = 'async';
          preloader.sizes = LIGHTBOX_SIZES;
          const srcset = preferAvif
            ? (buildAvifSrcSet(neighbor.variant, 'display') ??
              buildWebpSrcSet(neighbor.variant, 'display'))
            : buildWebpSrcSet(neighbor.variant, 'display');
          if (srcset) {
            preloader.srcset = srcset;
          }
          preloader.src = selectNeighborPreloadUrl(neighbor, viewportWidth, preferAvif);
          preloaders.push(preloader);
        }
      };

      const cached = getCachedAvifSupport();
      if (cached !== null) {
        startPreload(cached);
      } else {
        void detectAvifSupport().then(startPreload);
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (handle: number) => void;
    };

    let idleHandle: number | null = null;
    let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

    if (typeof win.requestIdleCallback === 'function') {
      idleHandle = win.requestIdleCallback(runPreload, { timeout: 1500 });
    } else {
      timeoutHandle = setTimeout(runPreload, 150);
    }

    return () => {
      cancelled = true;
      if (idleHandle !== null && typeof win.cancelIdleCallback === 'function') {
        win.cancelIdleCallback(idleHandle);
      }
      if (timeoutHandle !== null) {
        clearTimeout(timeoutHandle);
      }
      for (const preloader of preloaders) {
        preloader.srcset = '';
        preloader.src = '';
      }
    };
  }, [item, uniqueItems, currentIndex, loadedFile]);

  // Reset scroll position and image error state when zoom state or active image changes
  useEffect(() => {
    const stage = stageRef.current;
    if (stage && (zoomed || item?.file !== undefined)) {
      stage.scrollLeft = 0;
      stage.scrollTop = 0;
    }
  }, [zoomed, item?.file]);

  useEffect(() => {
    if (item?.file) {
      setFailedFile(null);
      setRetryCount(0);
      resetLink();
      resetCitation();
      setMobileDetailsOpen(false);
      cancelPendingFilterFrame();
      cancelPendingPinchFrame();
      isDraggingFilterRef.current = false;
      isPinchingRef.current = false;
      rotationRef.current = 0;
      brightnessRef.current = LIGHTBOX_DEFAULT_BRIGHTNESS;
      contrastRef.current = LIGHTBOX_DEFAULT_CONTRAST;
      invertedRef.current = false;
      setRotation(0);
      setBrightness(LIGHTBOX_DEFAULT_BRIGHTNESS);
      setContrast(LIGHTBOX_DEFAULT_CONTRAST);
      setInverted(false);
      setAdjustPanelOpen(false);
    }
  }, [item?.file, cancelPendingFilterFrame, cancelPendingPinchFrame, resetLink, resetCitation]);

  const [lazyGalleryByFile, setLazyGalleryByFile] = useState<ReadonlyMap<
    string,
    GalleryItem
  > | null>(null);

  const [shardedMapPlates, setShardedMapPlates] = useState<ReadonlyMap<string, GalleryItem>>(
    () => new Map()
  );

  const callerItemsByFile = useMemo(() => {
    const map = new Map<string, GalleryItem>();
    if (item) map.set(item.file, item);
    if (items) {
      for (const entry of items) {
        map.set(entry.file, entry);
      }
    }
    return map;
  }, [item, items]);

  const resolvePlateByFile = useCallback(
    (file: string): GalleryItem | undefined =>
      callerItemsByFile.get(file) ??
      shardedMapPlates.get(file) ??
      getCachedMapPlate(file) ??
      lazyGalleryByFile?.get(file),
    [callerItemsByFile, shardedMapPlates, lazyGalleryByFile]
  );

  const { collection, isPlateSaved, togglePlate, setItemNote, setItemTags } = useSavedCollection();
  const landmarkIds = useMemo(
    () => (item ? (LANDMARKS_BY_GALLERY_FILE.get(item.file) ?? []) : []),
    [item]
  );
  const siblingFiles = useMemo(() => {
    if (landmarkIds.length === 0) return [];
    const files: string[] = [];
    const seen = new Set<string>();
    for (const lmId of landmarkIds) {
      const landmark = LANDMARK_INDEX_BY_ID.get(lmId);
      if (!landmark) continue;
      if (landmark.imageFile && !seen.has(landmark.imageFile)) {
        seen.add(landmark.imageFile);
        files.push(landmark.imageFile);
      }
      if (landmark.secondaryImageFiles) {
        for (const secondary of landmark.secondaryImageFiles) {
          if (secondary && !seen.has(secondary)) {
            seen.add(secondary);
            files.push(secondary);
          }
        }
      }
    }
    return files.length >= 2 ? files : [];
  }, [landmarkIds]);

  const nearbyCandidatesMeta = useMemo(() => {
    if (!item || siblingFiles.length >= 2) return [];
    let origin: { lat: number; lon: number } | null = null;
    if (landmarkIds.length > 0) {
      const lm = LANDMARK_INDEX_BY_ID.get(landmarkIds[0]);
      if (lm) origin = { lat: lm.lat, lon: lm.lon };
    }
    if (!origin) {
      const aerial = AERIAL_INDEX_BY_FILE.get(item.file);
      if (aerial) origin = { lat: aerial.lat, lon: aerial.lon };
    }
    if (!origin) return [];

    const seen = new Set<string>([item.file]);
    const candidates: {
      file: string;
      meters: number;
      distanceBadge: string;
    }[] = [];

    const consider = (file: string, lat: number, lon: number) => {
      if (!file || seen.has(file)) return;
      seen.add(file);
      const meters = computeDistanceMeters(origin.lat, origin.lon, lat, lon);
      const bearing = computeBearingDegrees(origin.lat, origin.lon, lat, lon);
      const cardinal = formatCardinalDirection(bearing);
      candidates.push({
        file,
        meters,
        distanceBadge: `${formatNearbyDistance(meters)} ${cardinal}`,
      });
    };

    for (const lm of LANDMARK_INDEX) {
      consider(lm.imageFile, lm.lat, lm.lon);
    }
    for (const aerial of AERIAL_INDEX) {
      consider(aerial.imageFile, aerial.lat, aerial.lon);
    }

    candidates.sort((a, b) => a.meters - b.meters);
    return candidates.slice(0, 6);
  }, [item, landmarkIds, siblingFiles.length]);

  useEffect(() => {
    const filesToLoad = new Set<string>();
    for (const file of siblingFiles) {
      if (!resolvePlateByFile(file)) filesToLoad.add(file);
    }
    for (const candidate of nearbyCandidatesMeta) {
      if (!resolvePlateByFile(candidate.file)) filesToLoad.add(candidate.file);
    }
    if (filesToLoad.size === 0) return;

    let active = true;
    void loadMapPlatesByFiles([...filesToLoad])
      .then((loaded) => {
        if (!active) return;
        if (loaded.size > 0) {
          setShardedMapPlates((prev) => {
            const next = new Map(prev);
            for (const [k, v] of loaded.entries()) {
              next.set(k, v);
            }
            return next;
          });
        }
        if (lazyGalleryByFile || siblingFiles.length < 2) return;
        const stillMissingSibling = siblingFiles.some(
          (file) => !callerItemsByFile.has(file) && !loaded.has(file) && !getCachedMapPlate(file)
        );
        if (!stillMissingSibling) return;
        void import('../data/galleryData')
          .then((mod) => {
            if (active) setLazyGalleryByFile(mod.GALLERY_BY_FILE);
          })
          .catch(() => {
            // Non-fatal: already-indexed sibling plates remain visible
          });
      })
      .catch(() => {
        // Non-fatal: caller-provided plates remain visible
      });
    return () => {
      active = false;
    };
  }, [
    callerItemsByFile,
    lazyGalleryByFile,
    nearbyCandidatesMeta,
    resolvePlateByFile,
    siblingFiles,
  ]);

  const siblingPlates = useMemo(() => {
    if (siblingFiles.length < 2) return [];
    const resolved: GalleryItem[] = [];
    for (const file of siblingFiles) {
      const entry = resolvePlateByFile(file);
      if (entry) resolved.push(entry);
    }
    return resolved.length >= 2 ? resolved : [];
  }, [resolvePlateByFile, siblingFiles]);

  const nearbyPlates = useMemo(() => {
    if (!item || siblingPlates.length >= 2 || nearbyCandidatesMeta.length === 0) return [];
    const resolved: {
      item: GalleryItem;
      meters: number;
      distanceBadge: string;
    }[] = [];
    for (const candidate of nearbyCandidatesMeta) {
      const galleryItem = resolvePlateByFile(candidate.file);
      if (galleryItem) {
        resolved.push({
          item: galleryItem,
          meters: candidate.meters,
          distanceBadge: candidate.distanceBadge,
        });
      }
    }
    return resolved;
  }, [item, nearbyCandidatesMeta, resolvePlateByFile, siblingPlates.length]);

  if (!item) return null;

  const isSaved = isPlateSaved(item.file);
  const isImageFailed = failedFile === item.file;
  const downloadUrl = getLightboxDownloadUrl(item);
  const downloadFilename = getLightboxDownloadFilename(item);
  const comparisonMatch = findComparisonMetaForFile(item.file) ?? null;
  const detailsVisible = !isMobileViewport || mobileDetailsOpen;
  const plateFilterCss = isImageFailed
    ? undefined
    : buildLightboxFilter(brightness, contrast, inverted);
  const hasFilterAdjustments =
    brightness !== LIGHTBOX_DEFAULT_BRIGHTNESS ||
    contrast !== LIGHTBOX_DEFAULT_CONTRAST ||
    inverted;
  const hasAnyAdjustment = hasFilterAdjustments || rotation !== 0;

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: native <dialog> handles Escape via onCancel and document keydown; onClick closes on backdrop click
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby="lightbox-caption"
      aria-describedby={detailsVisible ? 'lightbox-meta' : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
      className="lightbox-dialog lightbox-surface fixed inset-0 z-50 m-0 h-full w-full max-h-none max-w-none bg-scrim-espresso/95 sm:bg-scrim-espresso/85 p-0 sm:p-6 flex items-center justify-center border-0"
    >
      <div
        data-testid="lightbox-panel"
        className={`lightbox-panel-reveal max-w-5xl w-full h-full sm:h-[88vh] sm:max-h-[92vh] bg-scrim-espresso rounded-none ${DESKTOP_MODAL_RADIUS_CLASS} overflow-hidden border-0 sm:border sm:border-white/20 shadow-modal flex flex-col`}
      >
        {/* Top bar: compact single-row 44px touch targets on mobile */}
        <div className="shrink-0 flex flex-nowrap items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 sm:py-3 border-b border-white/15 text-white">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <span className="hidden sm:inline text-xs font-mono-ref uppercase text-border-hairline truncate">
              {item.category}
            </span>
            {hasGalleryNav && uniqueItems && (
              <span className="text-xs font-mono-ref px-2 py-1 rounded bg-white/10 text-ink-primary shrink-0 whitespace-nowrap">
                <span className="sr-only">Image </span>
                <span>
                  {currentIndex + 1} of {uniqueItems.length}
                </span>
              </span>
            )}
          </div>

          <div className="flex flex-nowrap items-center gap-1 sm:gap-1.5 shrink-0">
            {!isMobileViewport ? (
              <>
                <div
                  ref={zoomGroupRef}
                  className="inline-flex flex-nowrap items-center gap-1 sm:gap-1.5"
                >
                  <button
                    type="button"
                    onClick={() => applyScale(stepLightboxZoom(scale, 'out'))}
                    disabled={scale <= LIGHTBOX_MIN_SCALE}
                    aria-label="Zoom out"
                    className="inline-flex items-center justify-center px-2 py-2 min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded text-xs font-mono-ref text-ink-primary bg-white/10 hover:bg-white/20 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                  >
                    <ZoomOut className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => (zoomed ? resetViewport() : applyScale(2))}
                    aria-pressed={zoomed}
                    className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-2 min-h-[44px] sm:min-h-[36px] rounded text-xs font-mono-ref text-ink-primary bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
                  >
                    {zoomed ? (
                      <>
                        <ZoomOut className="hidden sm:inline w-4 h-4" aria-hidden="true" />
                        <span>{zoomPercent}%</span>
                        <span className="sr-only">, reset zoom to 100%</span>
                      </>
                    ) : (
                      <>
                        <ZoomIn className="hidden sm:inline w-4 h-4" aria-hidden="true" />
                        <span>100%</span>
                        <span className="sr-only">, zoom image to 200%</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => applyScale(stepLightboxZoom(scale, 'in'))}
                    disabled={scale >= LIGHTBOX_MAX_SCALE}
                    aria-label="Zoom in"
                    className="inline-flex items-center justify-center px-2 py-2 min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded text-xs font-mono-ref text-ink-primary bg-white/10 hover:bg-white/20 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                  >
                    <ZoomIn className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    data-testid="lightbox-rotate-btn"
                    onClick={() => rotateBy()}
                    aria-label={
                      rotation === 0
                        ? 'Rotate 90° clockwise'
                        : `Rotate 90° clockwise (currently ${rotation}°)`
                    }
                    title="Rotate 90° (Alt+R)"
                    className={`inline-flex items-center justify-center gap-1 px-2 py-2 min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                      rotation !== 0
                        ? 'bg-potteries-brick text-scrim-espresso'
                        : 'text-ink-primary bg-white/10 hover:bg-white/20'
                    }`}
                  >
                    <RotateCw className="w-4 h-4" aria-hidden="true" />
                    {rotation !== 0 && <span className="hidden sm:inline">{rotation}°</span>}
                  </button>
                  <button
                    type="button"
                    data-testid="lightbox-adjust-toggle"
                    aria-expanded={adjustPanelOpen}
                    aria-controls="lightbox-adjust-bar"
                    aria-label="Adjust brightness, contrast, and invert"
                    onClick={() => setAdjustPanelOpen((prev) => !prev)}
                    className={`inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-2 min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                      adjustPanelOpen || hasFilterAdjustments
                        ? 'bg-potteries-brick text-scrim-espresso'
                        : 'text-ink-primary bg-white/10 hover:bg-white/20'
                    }`}
                  >
                    <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                    <span className="hidden md:inline">Adjust</span>
                  </button>
                </div>

                <button
                  type="button"
                  aria-pressed={isSaved}
                  onClick={() => togglePlate(item.file)}
                  className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-2.5 py-2 min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                    isSaved
                      ? 'bg-potteries-brick text-scrim-espresso'
                      : 'text-ink-primary bg-white/10 hover:bg-white/20'
                  }`}
                >
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
                </button>

                <a
                  href={downloadUrl}
                  download={downloadFilename}
                  aria-label={`Download ${item.caption}`}
                  className="inline-flex items-center justify-center gap-1.5 px-2 sm:px-2.5 py-2 min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded text-xs font-mono-ref text-ink-primary bg-white/10 hover:bg-white/20 transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Download</span>
                </a>

                <CopyActionButton
                  copied={copiedLink}
                  idleLabel="Copy link"
                  idleContext="to image"
                  copiedContext="link to image"
                  idleIcon={<LinkHorizontal className="w-4 h-4" aria-hidden="true" />}
                  copiedIcon={<Check className="w-4 h-4" aria-hidden="true" />}
                  labelClassName="hidden sm:inline"
                  onClick={() => void handleCopyLink()}
                  className={`inline-flex items-center justify-center gap-1.5 px-2 sm:px-2.5 py-2 min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                    copiedLink
                      ? 'bg-[#2B593F] text-white'
                      : 'text-ink-primary bg-white/10 hover:bg-white/20'
                  }`}
                />
              </>
            ) : (
              <>
                <button
                  type="button"
                  aria-pressed={isSaved}
                  onClick={() => togglePlate(item.file)}
                  className={`inline-flex items-center justify-center px-2 py-2 min-w-[44px] min-h-[44px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                    isSaved
                      ? 'bg-potteries-brick text-scrim-espresso'
                      : 'text-ink-primary bg-white/10 hover:bg-white/20'
                  }`}
                >
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                  <span className="sr-only">{isSaved ? 'Saved' : 'Save'}</span>
                </button>

                <CopyActionButton
                  copied={copiedLink}
                  idleLabel="Copy link"
                  idleContext="to image"
                  copiedContext="link to image"
                  idleIcon={<LinkHorizontal className="w-4 h-4" aria-hidden="true" />}
                  copiedIcon={<Check className="w-4 h-4" aria-hidden="true" />}
                  labelClassName="sr-only"
                  onClick={() => void handleCopyLink()}
                  className={`inline-flex items-center justify-center px-2 py-2 min-w-[44px] min-h-[44px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                    copiedLink
                      ? 'bg-[#2B593F] text-white'
                      : 'text-ink-primary bg-white/10 hover:bg-white/20'
                  }`}
                />

                <button
                  type="button"
                  data-testid="lightbox-mobile-tools-toggle"
                  aria-expanded={mobileToolsOpen}
                  aria-controls="lightbox-mobile-tools-tray"
                  aria-label="Image tools"
                  onClick={() => setMobileToolsOpen((prev) => !prev)}
                  className={`inline-flex items-center justify-center px-2 py-2 min-w-[44px] min-h-[44px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                    mobileToolsOpen || zoomed || rotation !== 0 || hasFilterAdjustments
                      ? 'bg-potteries-brick text-scrim-espresso'
                      : 'text-ink-primary bg-white/10 hover:bg-white/20'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                </button>
              </>
            )}

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              className="p-2 min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] rounded text-white hover:bg-white/15 cursor-pointer flex items-center justify-center focus-visible:outline-paper-bg"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile Image tools secondary tray */}
        {isMobileViewport && mobileToolsOpen && (
          <div
            id="lightbox-mobile-tools-tray"
            data-testid="lightbox-mobile-tools-tray"
            ref={zoomGroupRef}
            className={`${DISCLOSURE_REVEAL_CLASS} shrink-0 flex flex-wrap items-center justify-between gap-1.5 px-2.5 py-2 bg-[#1A1816] border-b border-white/15 text-xs font-mono-ref text-ink-primary`}
          >
            <a
              href={downloadUrl}
              download={downloadFilename}
              aria-label={`Download ${item.caption}`}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-2 min-w-[44px] min-h-[44px] rounded text-xs font-mono-ref text-ink-primary bg-white/10 hover:bg-white/20 transition-colors"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download</span>
            </a>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => applyScale(stepLightboxZoom(scale, 'out'))}
                disabled={scale <= LIGHTBOX_MIN_SCALE}
                aria-label="Zoom out"
                className="inline-flex items-center justify-center px-2 py-2 min-w-[44px] min-h-[44px] rounded text-xs font-mono-ref text-ink-primary bg-white/10 hover:bg-white/20 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                <ZoomOut className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => (zoomed ? resetViewport() : applyScale(2))}
                aria-pressed={zoomed}
                className="inline-flex items-center justify-center px-2.5 py-2 min-w-[44px] min-h-[44px] rounded text-xs font-mono-ref text-ink-primary bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
              >
                <span>{zoomed ? `${zoomPercent}%` : '100%'}</span>
                <span className="sr-only">
                  {zoomed ? ', reset zoom to 100%' : ', zoom image to 200%'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => applyScale(stepLightboxZoom(scale, 'in'))}
                disabled={scale >= LIGHTBOX_MAX_SCALE}
                aria-label="Zoom in"
                className="inline-flex items-center justify-center px-2 py-2 min-w-[44px] min-h-[44px] rounded text-xs font-mono-ref text-ink-primary bg-white/10 hover:bg-white/20 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
              >
                <ZoomIn className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                data-testid="lightbox-rotate-btn"
                onClick={() => rotateBy()}
                aria-label={
                  rotation === 0
                    ? 'Rotate 90° clockwise'
                    : `Rotate 90° clockwise (currently ${rotation}°)`
                }
                className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 min-w-[44px] min-h-[44px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                  rotation !== 0
                    ? 'bg-potteries-brick text-scrim-espresso'
                    : 'text-ink-primary bg-white/10 hover:bg-white/20'
                }`}
              >
                <RotateCw className="w-4 h-4" aria-hidden="true" />
                <span>{rotation !== 0 ? `${rotation}°` : 'Rotate 90°'}</span>
              </button>
              <button
                type="button"
                data-testid="lightbox-adjust-toggle"
                aria-expanded={adjustPanelOpen}
                aria-controls="lightbox-adjust-bar"
                onClick={() => setAdjustPanelOpen((prev) => !prev)}
                className={`inline-flex items-center justify-center gap-1 px-2.5 py-2 min-w-[44px] min-h-[44px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                  adjustPanelOpen || hasFilterAdjustments
                    ? 'bg-potteries-brick text-scrim-espresso'
                    : 'text-ink-primary bg-white/10 hover:bg-white/20'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>Adjust</span>
              </button>
            </div>
          </div>
        )}

        {/* Collapsible darkroom adjustment bar (brightness, contrast, invert, reset) */}
        {adjustPanelOpen && (
          <div
            id="lightbox-adjust-bar"
            data-testid="lightbox-adjust-bar"
            className={`${DISCLOSURE_REVEAL_CLASS} shrink-0 flex flex-wrap items-center gap-x-4 gap-y-2 px-3 sm:px-4 py-2 bg-[#1A1816] border-b border-white/15 text-xs font-mono-ref text-ink-primary`}
          >
            <label className="inline-flex items-center gap-2 min-h-[36px]">
              <span className="text-border-hairline">Brightness</span>
              <input
                ref={brightnessInputRef}
                type="range"
                min={LIGHTBOX_MIN_FILTER}
                max={LIGHTBOX_MAX_FILTER}
                step={5}
                defaultValue={brightness}
                aria-label="Brightness"
                onPointerDown={() => {
                  isDraggingFilterRef.current = true;
                }}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  brightnessRef.current = next;
                  if (isDraggingFilterRef.current) {
                    if (
                      typeof window !== 'undefined' &&
                      typeof window.requestAnimationFrame === 'function'
                    ) {
                      if (filterRafIdRef.current === null) {
                        filterRafIdRef.current = window.requestAnimationFrame(() => {
                          filterRafIdRef.current = null;
                          applyFilterDom(
                            brightnessRef.current,
                            contrastRef.current,
                            invertedRef.current
                          );
                        });
                      }
                    } else {
                      applyFilterDom(next, contrastRef.current, invertedRef.current);
                    }
                  } else {
                    cancelPendingFilterFrame();
                    setBrightness(next);
                  }
                }}
                onPointerUp={commitFilterDrag}
                onPointerCancel={commitFilterDrag}
                onBlur={commitFilterDrag}
                className="w-24 sm:w-28 accent-potteries-brick cursor-pointer"
              />
              <span ref={brightnessReadoutRef} className="w-10 text-right tabular-nums text-white">
                {brightness}%
              </span>
            </label>
            <label className="inline-flex items-center gap-2 min-h-[36px]">
              <span className="text-border-hairline">Contrast</span>
              <input
                ref={contrastInputRef}
                type="range"
                min={LIGHTBOX_MIN_FILTER}
                max={LIGHTBOX_MAX_FILTER}
                step={5}
                defaultValue={contrast}
                aria-label="Contrast"
                onPointerDown={() => {
                  isDraggingFilterRef.current = true;
                }}
                onChange={(e) => {
                  const next = Number(e.target.value);
                  contrastRef.current = next;
                  if (isDraggingFilterRef.current) {
                    if (
                      typeof window !== 'undefined' &&
                      typeof window.requestAnimationFrame === 'function'
                    ) {
                      if (filterRafIdRef.current === null) {
                        filterRafIdRef.current = window.requestAnimationFrame(() => {
                          filterRafIdRef.current = null;
                          applyFilterDom(
                            brightnessRef.current,
                            contrastRef.current,
                            invertedRef.current
                          );
                        });
                      }
                    } else {
                      applyFilterDom(brightnessRef.current, next, invertedRef.current);
                    }
                  } else {
                    cancelPendingFilterFrame();
                    setContrast(next);
                  }
                }}
                onPointerUp={commitFilterDrag}
                onPointerCancel={commitFilterDrag}
                onBlur={commitFilterDrag}
                className="w-24 sm:w-28 accent-potteries-brick cursor-pointer"
              />
              <span ref={contrastReadoutRef} className="w-10 text-right tabular-nums text-white">
                {contrast}%
              </span>
            </label>
            <button
              type="button"
              aria-pressed={inverted}
              onClick={() => setInverted((prev) => !prev)}
              className={`inline-flex items-center px-2.5 py-1.5 min-h-[36px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                inverted
                  ? 'bg-potteries-brick text-scrim-espresso'
                  : 'bg-white/10 text-ink-primary hover:bg-white/20'
              }`}
            >
              Invert
            </button>
            <button
              type="button"
              disabled={!hasAnyAdjustment}
              onClick={resetAdjustments}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded text-xs font-mono-ref bg-white/10 text-ink-primary hover:bg-white/20 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        )}

        {/* Stage wrapper with pinned flanking Previous/Next controls on sm+ */}
        <div className="relative flex-1 min-h-0 flex flex-col bg-scrim-espresso">
          {hasGalleryNav && !isMobileViewport && (
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-scrim-espresso/85 border border-white/60 text-ink-primary hover:bg-potteries-brick hover:text-scrim-espresso flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          {/* biome-ignore lint/a11y/noStaticElementInteractions: stage handles wheel zoom, drag pan, double-click zoom, and touch swipe navigation */}
          {/* biome-ignore lint/a11y/useAriaPropsSupportedByRole: aria-label is applied only when role="region" is active in zoomed mode */}
          <div
            ref={stageRef}
            data-testid="lightbox-stage"
            tabIndex={zoomed ? 0 : undefined}
            role={zoomed ? 'region' : undefined}
            aria-label={
              zoomed ? `Zoomed image stage: ${item.caption}. Use arrow keys to pan.` : undefined
            }
            onWheel={handleStageWheel}
            onDoubleClick={() => (zoomed ? resetViewport() : applyScale(2))}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onTouchStart={(e) => {
              if (e.touches.length === 2) {
                cancelPendingPinchFrame();
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                pinchStartDistRef.current = Math.hypot(dx, dy);
                pinchStartScaleRef.current = scale;
                pendingPinchScaleRef.current = scale;
                isPinchingRef.current = true;
                touchStartXRef.current = null;
              } else if (!zoomed && hasGalleryNav && e.touches.length === 1) {
                touchStartXRef.current = e.touches[0].clientX;
              }
            }}
            onTouchMove={(e) => {
              if (e.touches.length === 2 && pinchStartDistRef.current) {
                const dx = e.touches[0].clientX - e.touches[1].clientX;
                const dy = e.touches[0].clientY - e.touches[1].clientY;
                const dist = Math.hypot(dx, dy);
                if (dist > 0) {
                  const nextScale = clampLightboxScale(
                    (pinchStartScaleRef.current * dist) / pinchStartDistRef.current
                  );
                  pendingPinchScaleRef.current = nextScale;
                  if (
                    typeof window !== 'undefined' &&
                    typeof window.requestAnimationFrame === 'function'
                  ) {
                    if (pinchRafIdRef.current === null) {
                      pinchRafIdRef.current = window.requestAnimationFrame(() => {
                        pinchRafIdRef.current = null;
                        const wrapper = transformWrapperRef.current;
                        if (wrapper) {
                          wrapper.style.transition = 'none';
                          wrapper.style.transform = buildLightboxTransform(
                            pendingPanRef.current,
                            pendingPinchScaleRef.current,
                            rotationRef.current
                          );
                        }
                      });
                    }
                  } else {
                    const wrapper = transformWrapperRef.current;
                    if (wrapper) {
                      wrapper.style.transition = 'none';
                      wrapper.style.transform = buildLightboxTransform(
                        pendingPanRef.current,
                        nextScale,
                        rotationRef.current
                      );
                    }
                  }
                }
              }
            }}
            onTouchEnd={(e) => {
              if (e.touches.length < 2) {
                pinchStartDistRef.current = null;
                if (isPinchingRef.current) {
                  isPinchingRef.current = false;
                  cancelPendingPinchFrame();
                  if (transformWrapperRef.current) {
                    transformWrapperRef.current.style.transition = '';
                  }
                  applyScale(pendingPinchScaleRef.current);
                }
              }
              if (
                !zoomed &&
                hasGalleryNav &&
                touchStartXRef.current !== null &&
                e.changedTouches.length === 1
              ) {
                const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
                touchStartXRef.current = null;
                if (deltaX > 50) goPrev();
                else if (deltaX < -50) goNext();
              } else {
                touchStartXRef.current = null;
              }
            }}
            onTouchCancel={(e) => {
              if (e.touches.length < 2) {
                pinchStartDistRef.current = null;
                if (isPinchingRef.current) {
                  isPinchingRef.current = false;
                  cancelPendingPinchFrame();
                  if (transformWrapperRef.current) {
                    transformWrapperRef.current.style.transition = '';
                  }
                  applyScale(pendingPinchScaleRef.current);
                }
              }
              touchStartXRef.current = null;
            }}
            className={`flex-1 min-h-0 w-full overflow-hidden flex px-0 py-2 sm:px-16 sm:py-4 focus-visible:outline-2 focus-visible:outline-paper-bg focus-visible:outline-offset-[-2px] ${
              zoomed ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
            }`}
          >
            <div
              ref={transformWrapperRef}
              data-testid="lightbox-transform-wrapper"
              className="m-auto shrink-0 w-full h-full flex items-center justify-center select-none"
              style={{
                transform: isImageFailed ? undefined : buildLightboxTransform(pan, scale, rotation),
                filter: plateFilterCss,
                transformOrigin: 'center center',
                transition: isDragging ? 'none' : 'transform 140ms ease-out',
              }}
            >
              {isImageFailed ? (
                <div
                  role="alert"
                  className="max-w-md mx-auto rounded-xl bg-[#2B2723] border border-white/20 p-6 text-center space-y-3 text-ink-primary"
                >
                  <TriangleExclamationPoint
                    className="w-8 h-8 text-[#E07A5F] mx-auto"
                    aria-hidden="true"
                  />
                  <p className="text-base font-semibold text-white">
                    Unable to load archival photo
                  </p>
                  <p className="text-sm text-border-hairline">
                    The image file <span className="font-mono-ref">{item.file}</span> could not be
                    loaded. Check your connection and retry.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setFailedFile(null);
                      setRetryCount((c) => c + 1);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-lg text-sm font-semibold bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Retry image</span>
                  </button>
                </div>
              ) : (
                <ResponsivePicture
                  key={`${item.file}-${retryCount}`}
                  file={item.file}
                  alt={item.alt}
                  variant={item.variant}
                  mode={zoomed ? 'full' : 'display'}
                  sizes={LIGHTBOX_SIZES}
                  decoding="async"
                  fetchPriority="high"
                  onLoad={(event) => {
                    const activeSrc = event.currentTarget.currentSrc || event.currentTarget.src;
                    if (activeSrc.includes('.avif')) {
                      markAvifSupported();
                    }
                    setFailedFile(null);
                    setLoadedFile(item.file);
                  }}
                  onError={() => {
                    setFailedFile(item.file);
                  }}
                  pictureClassName="flex items-center justify-center w-full h-full max-h-full max-w-full"
                  className="max-h-full max-w-full w-auto h-auto object-contain block pointer-events-none"
                />
              )}
            </div>
          </div>

          {hasGalleryNav && !isMobileViewport && (
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-scrim-espresso/85 border border-white/60 text-ink-primary hover:bg-potteries-brick hover:text-scrim-espresso flex items-center justify-center cursor-pointer transition-colors"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Caption, Provenance, Academic Citation Copy & Keyboard Hint */}
        <div
          data-testid="lightbox-details-scroll"
          className="shrink-0 px-3.5 sm:px-4 py-2.5 sm:py-3 text-sm text-ink-primary border-t border-white/15 space-y-2 overflow-y-auto max-h-[42vh] sm:max-h-[30vh]"
        >
          <div className="flex items-start justify-between gap-2">
            <p
              id="lightbox-caption"
              className="text-copy-secondary sm:text-base leading-relaxed text-white"
            >
              {item.caption}
            </p>
            <button
              type="button"
              aria-expanded={mobileDetailsOpen}
              aria-controls="lightbox-details-drawer"
              onClick={() => setMobileDetailsOpen((prev) => !prev)}
              className="sm:hidden shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-lg bg-white/10 hover:bg-white/20 text-xs font-mono-ref text-ink-primary cursor-pointer transition-colors"
            >
              <Info className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Details</span>
              <ChevronDown
                className={getRotatingChevronClass(mobileDetailsOpen)}
                aria-hidden="true"
              />
            </button>
          </div>

          <div
            id="lightbox-details-drawer"
            className={`${mobileDetailsOpen ? 'block' : 'hidden sm:block'} space-y-2`}
          >
            <dl
              id="lightbox-meta"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4 gap-y-1 text-copy-meta font-mono-ref text-border-hairline"
            >
              <div className="min-w-0">
                <dt className="inline text-border-hairline/70">Source: </dt>
                <dd className="inline">{item.source}</dd>
              </div>
              {item.archiveRef && (
                <div className="min-w-0">
                  <dt className="inline text-border-hairline/70">Ref: </dt>
                  <dd className="inline">{item.archiveRef}</dd>
                </div>
              )}
              <div className="min-w-0">
                <dt className="inline text-border-hairline/70">Date: </dt>
                <dd className="inline">{item.date}</dd>
              </div>
              {item.creator && (
                <div className="min-w-0">
                  <dt className="inline text-border-hairline/70">Creator: </dt>
                  <dd className="inline">{item.creator}</dd>
                </div>
              )}
              <div className="min-w-0">
                <dt className="inline text-border-hairline/70">Licence: </dt>
                <dd className="inline">
                  {item.licenseUrl ? (
                    <a
                      href={item.licenseUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[24px] py-0.5 underline hover:text-white inline-flex items-center gap-1"
                    >
                      {item.license}
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      <span className="sr-only"> (opens in new tab)</span>
                    </a>
                  ) : (
                    item.license
                  )}
                </dd>
              </div>
            </dl>
            <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {landmarkIds.length === 1 && onViewOnMap && (
                  <button
                    type="button"
                    onClick={() => onViewOnMap(landmarkIds[0])}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[44px] sm:min-h-[32px] rounded-lg bg-[#1F4E5F] hover:bg-[#163B49] text-white text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>View on map</span>
                  </button>
                )}
                {landmarkIds.length > 1 &&
                  onViewOnMap &&
                  landmarkIds.map((lmId) => {
                    const shortTitle = LANDMARK_INDEX_BY_ID.get(lmId)?.shortTitle ?? lmId;
                    return (
                      <button
                        key={lmId}
                        type="button"
                        aria-label={`View ${shortTitle} on map`}
                        onClick={() => onViewOnMap(lmId)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[44px] sm:min-h-[32px] rounded-lg bg-[#1F4E5F] hover:bg-[#163B49] text-white text-xs font-semibold cursor-pointer transition-colors"
                      >
                        <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{shortTitle}</span>
                      </button>
                    );
                  })}
                {comparisonMatch && onCompare ? (
                  <button
                    type="button"
                    onClick={() =>
                      onCompare(comparisonMatch.pairId, {
                        beforeIndex: comparisonMatch.beforeIndex,
                        afterIndex: comparisonMatch.afterIndex,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-lg bg-potteries-brick hover:bg-potteries-brick-hover text-scrim-espresso text-xs font-semibold cursor-pointer transition-colors"
                  >
                    <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Compare Then &amp; Now</span>
                  </button>
                ) : (
                  onCustomCompare && (
                    <button
                      type="button"
                      onClick={() => onCustomCompare(item.file)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <Columns2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Compare with another photo</span>
                    </button>
                  )
                )}
                {item.sourceUrl && (
                  <a
                    href={item.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[24px] py-0.5 inline-flex items-center gap-1.5 text-xs font-mono-ref text-surface-muted underline hover:text-white"
                  >
                    View original record
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="sr-only"> (opens in new tab)</span>
                  </a>
                )}
                <button
                  type="button"
                  aria-expanded={citePanelOpen}
                  aria-controls="lightbox-citation-panel"
                  onClick={() => setCitePanelOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[32px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    citePanelOpen
                      ? 'bg-potteries-brick text-scrim-espresso'
                      : 'bg-white/15 hover:bg-white/25 text-white'
                  }`}
                >
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Cite photo</span>
                  <ChevronDown
                    className={getRotatingChevronClass(citePanelOpen)}
                    aria-hidden="true"
                  />
                </button>
                {citePanelOpen && (
                  <div
                    id="lightbox-citation-panel"
                    className="inline-flex flex-wrap items-center gap-1 rounded bg-white/10 p-1"
                  >
                    {/* biome-ignore lint/a11y/useSemanticElements: compact segmented citation format control uses ARIA group */}
                    <div
                      role="group"
                      aria-label="Citation format"
                      className="inline-flex flex-wrap items-center gap-0.5"
                    >
                      {CITATION_STYLES.map((style) => (
                        <button
                          key={style.id}
                          type="button"
                          aria-pressed={citationStyle === style.id}
                          onClick={() => setCitationStyle(style.id)}
                          className={`px-2 py-0.5 min-h-[24px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                            citationStyle === style.id
                              ? 'bg-potteries-brick text-scrim-espresso'
                              : 'text-border-hairline hover:text-white'
                          }`}
                        >
                          {style.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleCopyCitation()}
                      className={`inline-flex items-center gap-1 px-2 py-0.5 min-h-[24px] rounded text-xs font-mono-ref cursor-pointer transition-colors ${
                        copiedCitation
                          ? 'bg-[#2B593F] text-white'
                          : 'bg-white/15 text-white hover:bg-white/25'
                      }`}
                    >
                      {copiedCitation ? (
                        <>
                          <Check className="w-3 h-3" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" aria-hidden="true" />
                          <span>Copy citation</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              <span className="hidden sm:inline text-xs font-mono-ref text-border-hairline/80">
                {zoomed
                  ? hasGalleryNav
                    ? 'Alt + / - / 0 Zoom · Alt+R Rotate · Drag or Arrows Pan · Shift+←/→ Navigate · Esc Close'
                    : 'Alt + / - / 0 Zoom · Alt+R Rotate · Drag or Arrows Pan · Esc Close'
                  : hasGalleryNav
                    ? 'Alt + / - Zoom · Alt+R Rotate · ← / → Navigate · Esc Close'
                    : 'Alt + / - Zoom · Alt+R Rotate · Esc Close'}
              </span>
            </div>

            {/* Inline Research Note & Tags (auto-saves plate to active pack when edited) */}
            <div
              data-testid="lightbox-inline-annotations"
              className="pt-2 border-t border-white/15"
            >
              <SavedItemAnnotations
                kind="plate"
                id={item.file}
                tone="dark"
                note={collection.notes?.[getSavedItemKey('plate', item.file)] ?? ''}
                tags={collection.tags?.[getSavedItemKey('plate', item.file)] ?? []}
                itemLabel={item.caption}
                onSaveNote={(nextNote) => {
                  if (!isSaved && nextNote.trim()) {
                    togglePlate(item.file);
                  }
                  setItemNote('plate', item.file, nextNote);
                }}
                onSaveTags={(nextTags) => {
                  if (!isSaved && nextTags.length > 0) {
                    togglePlate(item.file);
                  }
                  setItemTags('plate', item.file, nextTags);
                }}
              />
            </div>

            {siblingPlates.length >= 2 && (
              <div
                data-testid="lightbox-sibling-strip"
                className="pt-2 border-t border-white/15 space-y-1.5"
              >
                <p className="text-copy-meta font-mono-ref uppercase tracking-wider text-border-hairline">
                  More photos at this location ({siblingPlates.length})
                </p>
                <ul
                  aria-label="More photos at this location"
                  className="flex items-stretch gap-2 overflow-x-auto pb-1 list-none m-0 p-0"
                >
                  {siblingPlates.map((sibling) => {
                    const isCurrent = sibling.file === item.file;
                    return (
                      <li key={sibling.file} className="shrink-0">
                        <button
                          type="button"
                          aria-current={isCurrent ? 'true' : undefined}
                          onClick={() => {
                            if (!isCurrent) {
                              onNavigate?.(sibling);
                            }
                          }}
                          className={`flex items-center gap-2 p-1.5 min-h-[44px] w-48 rounded-lg text-left transition-colors cursor-pointer ${
                            isCurrent ? 'archive-thumb-dark-active' : 'archive-thumb-dark'
                          }`}
                        >
                          <ArchivalThumbnail
                            file={sibling.file}
                            alt={sibling.alt}
                            variant={sibling.variant}
                            sizes="48px"
                            width={48}
                            height={36}
                            tone="dark"
                            loading="lazy"
                            className="w-12 h-9 rounded"
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-copy-meta font-mono-ref text-[#F4D39E] truncate">
                              {sibling.date}
                            </span>
                            <span className="block text-copy-secondary line-clamp-2">
                              {sibling.caption}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {siblingPlates.length < 2 && nearbyPlates.length > 0 && (
              <div
                data-testid="lightbox-nearby-strip"
                className="pt-2 border-t border-white/15 space-y-1.5"
              >
                <p className="text-copy-meta font-mono-ref uppercase tracking-wider text-border-hairline">
                  Nearby photos ({nearbyPlates.length})
                </p>
                <ul
                  aria-label="Nearby photos"
                  className="flex items-stretch gap-2 overflow-x-auto pb-1 list-none m-0 p-0"
                >
                  {nearbyPlates.map(({ item: nearby, distanceBadge }) => (
                    <li key={nearby.file} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => onNavigate?.(nearby)}
                        className="archive-thumb-dark flex items-center gap-2 p-1.5 min-h-[44px] w-52 rounded-lg text-left transition-colors cursor-pointer"
                      >
                        <ArchivalThumbnail
                          file={nearby.file}
                          alt={nearby.alt}
                          variant={nearby.variant}
                          sizes="48px"
                          width={48}
                          height={36}
                          tone="dark"
                          loading="lazy"
                          className="w-12 h-9 rounded"
                        />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-1 text-copy-meta font-mono-ref text-[#F4D39E]">
                            <span className="truncate">{nearby.date}</span>
                            <span className="shrink-0 px-1.5 py-0.5 rounded bg-white/15 text-white text-xs">
                              {distanceBadge}
                            </span>
                          </span>
                          <span className="block text-copy-secondary line-clamp-2">
                            {nearby.caption}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="sr-only" aria-live="polite" role="status">
            {copiedLink
              ? 'Image link copied to clipboard'
              : copiedCitation
                ? 'Formatted citation copied to clipboard'
                : hasGalleryNav && uniqueItems
                  ? `Showing image ${currentIndex + 1} of ${uniqueItems.length}: ${item.caption}`
                  : `Showing image: ${item.caption}`}
          </div>
        </div>

        {/* Pinned mobile Previous/Next footer outside scrollable Details drawer */}
        {hasGalleryNav && isMobileViewport && (
          <div
            data-testid="lightbox-mobile-nav-footer"
            className="shrink-0 px-3.5 py-2 border-t border-white/15 bg-scrim-espresso flex items-center justify-between gap-2"
          >
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous image"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next image"
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[44px] rounded-lg bg-potteries-brick hover:bg-potteries-brick-hover text-xs font-semibold text-scrim-espresso cursor-pointer transition-colors"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </dialog>
  );
});

export default LightboxModal;
