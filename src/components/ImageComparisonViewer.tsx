import { ArrowLeftRight, Columns2, Layers, MapPin, SplitSquareHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { COMPARISON_PAIRS } from '../data/comparisonPairs';
import { GALLERY_BY_FILE } from '../data/galleryData';
import { SOURCES } from '../data/sources';
import type { ComparisonPair, GalleryItem } from '../data/types';
import { CitationList } from './CitationList';
import { ResponsivePicture } from './ResponsivePicture';

type CompareMode = 'wipe' | 'side-by-side' | 'toggle';

interface ImageComparisonViewerProps {
  selectedPairId: string;
  onSelectPair: (pairId: string) => void;
  onSelectImage?: (item: GalleryItem, contextItems: GalleryItem[]) => void;
  onJumpToMap?: (landmarkId: string) => void;
}

const COMPARE_SIZES = '(min-width: 1024px) 840px, 94vw';

export default function ImageComparisonViewer({
  selectedPairId,
  onSelectPair,
  onSelectImage,
  onJumpToMap,
}: ImageComparisonViewerProps) {
  const activePair: ComparisonPair = useMemo(
    () => COMPARISON_PAIRS.find((p) => p.id === selectedPairId) ?? COMPARISON_PAIRS[0],
    [selectedPairId]
  );

  const [mode, setMode] = useState<CompareMode>('wipe');
  const [sliderPos, setSliderPos] = useState(50);
  const [showAfterInToggle, setShowAfterInToggle] = useState(false);
  const [beforeFile, setBeforeFile] = useState(activePair.beforeFile);
  const [afterFile, setAfterFile] = useState(activePair.afterFile);

  useEffect(() => {
    setBeforeFile(activePair.beforeFile);
    setAfterFile(activePair.afterFile);
    setSliderPos(50);
    setShowAfterInToggle(false);
  }, [activePair]);

  const beforeItem = GALLERY_BY_FILE.get(beforeFile) ?? GALLERY_BY_FILE.get(activePair.beforeFile);
  const afterItem = GALLERY_BY_FILE.get(afterFile) ?? GALLERY_BY_FILE.get(activePair.afterFile);

  const beforeAlternates = activePair.alternates?.before ?? [activePair.beforeFile];
  const afterAlternates = activePair.alternates?.after ?? [activePair.afterFile];

  const handleSliderKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Home') {
      event.preventDefault();
      setSliderPos(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setSliderPos(100);
    }
  };

  return (
    <div className="space-y-5">
      {/* Location Pair Selector */}
      <div className="bg-white rounded-2xl border border-[#E6DFD3] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-lg font-bold text-[#1E1C1A]">
              Then &amp; Now Location Comparisons ({COMPARISON_PAIRS.length} Sites)
            </h3>
            <p className="text-xs text-[#57524C]">
              Compare verified historic photographs and OS maps against modern Bucknall views.
            </p>
          </div>

          {/* Mode Toggle */}
          {/* biome-ignore lint/a11y/useSemanticElements: segmented mode switcher uses ARIA group */}
          <div
            className="print-hidden inline-flex items-center gap-1 rounded-xl bg-[#EFEAE0] p-1 border border-[#DFD8CC]"
            role="group"
            aria-label="Comparison display mode"
          >
            {(
              [
                { id: 'wipe', label: 'Wipe Slider', icon: SplitSquareHorizontal },
                { id: 'side-by-side', label: 'Side-by-Side', icon: Columns2 },
                { id: 'toggle', label: 'Toggle', icon: Layers },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = mode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMode(opt.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[34px] rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    active ? 'bg-[#1E1C1A] text-white' : 'text-[#1E1C1A] hover:bg-white/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pair Pills */}
        {/* biome-ignore lint/a11y/useSemanticElements: location pair buttons use ARIA group */}
        <div
          className="print-hidden flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5"
          role="group"
          aria-label="Select Bucknall comparison location"
        >
          {COMPARISON_PAIRS.map((pair) => {
            const active = pair.id === activePair.id;
            return (
              <button
                key={pair.id}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectPair(pair.id)}
                className={`shrink-0 whitespace-nowrap px-3 py-1.5 min-h-[36px] rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                    : 'bg-[#FAF8F4] text-[#1E1C1A] border-[#D6CEC2] hover:bg-[#EFEAE0]'
                }`}
              >
                {pair.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Comparison Stage */}
      <article className="bg-white rounded-2xl border border-[#E6DFD3] p-4 sm:p-5 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-mono-ref uppercase tracking-wider text-[#9E3B2E]">
              {activePair.location}
            </p>
            <h4 className="text-xl font-bold text-[#1E1C1A]">{activePair.title}</h4>
          </div>
          {activePair.landmarkId && onJumpToMap && (
            <button
              type="button"
              onClick={() => onJumpToMap(activePair.landmarkId as string)}
              className="print-hidden inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-xl bg-[#1F4E5F] text-white hover:bg-[#163B49] text-xs font-semibold cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View on map</span>
            </button>
          )}
        </div>

        {/* Interactive Stage (Screen) */}
        {beforeItem && afterItem && (
          <div className="print-hidden">
            {mode === 'wipe' && (
              <div className="space-y-2.5">
                <div className="relative aspect-[4/3] w-full max-w-4xl mx-auto rounded-xl overflow-hidden bg-[#1E1C1A] border border-[#DFD8CC] select-none">
                  {/* After (Right / Base) */}
                  <div className="absolute inset-0 flex items-center justify-center bg-[#EFEAE0]">
                    <ResponsivePicture
                      file={afterItem.file}
                      alt={afterItem.alt}
                      variant={afterItem.variant}
                      mode="display"
                      sizes={COMPARE_SIZES}
                      loading="eager"
                      decoding="sync"
                      fetchPriority="high"
                      pictureClassName="w-full h-full block"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Before (Left / Clipped Overlay) */}
                  <div
                    className="absolute inset-0 flex items-center justify-center bg-[#EFEAE0]"
                    style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
                  >
                    <ResponsivePicture
                      file={beforeItem.file}
                      alt={beforeItem.alt}
                      variant={beforeItem.variant}
                      mode="display"
                      sizes={COMPARE_SIZES}
                      loading="eager"
                      decoding="sync"
                      fetchPriority="high"
                      pictureClassName="w-full h-full block"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  {/* Divider Line */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_6px_rgba(0,0,0,0.7)]"
                    style={{ left: `${sliderPos}%` }}
                  >
                    <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#9E3B2E] text-white border-2 border-white shadow flex items-center justify-center">
                      <ArrowLeftRight className="w-4 h-4" />
                    </span>
                  </div>
                  {/* Labels */}
                  <span className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-1 rounded bg-[#1E1C1A]/85 text-white text-xs font-mono-ref">
                    Then: {beforeItem.date}
                  </span>
                  <span className="pointer-events-none absolute top-2.5 right-2.5 px-2.5 py-1 rounded bg-[#1E1C1A]/85 text-white text-xs font-mono-ref">
                    Now: {afterItem.date}
                  </span>
                </div>

                {/* Accessible Range Slider */}
                <div className="max-w-4xl mx-auto flex items-center gap-3 px-1">
                  <label
                    htmlFor="comparison-wipe-slider"
                    className="text-xs font-mono-ref text-[#57524C] shrink-0"
                  >
                    Wipe position
                  </label>
                  <input
                    id="comparison-wipe-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={sliderPos}
                    onChange={(e) => setSliderPos(Number(e.target.value))}
                    onKeyDown={handleSliderKeyDown}
                    aria-valuetext={`${sliderPos}% historic view, ${100 - sliderPos}% modern view`}
                    className="flex-1 accent-[#9E3B2E] cursor-pointer"
                  />
                  <span className="text-xs font-mono-ref text-[#1E1C1A] tabular-nums w-10 text-right">
                    {sliderPos}%
                  </span>
                </div>
              </div>
            )}

            {mode === 'side-by-side' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <figure className="rounded-xl border border-[#DFD8CC] overflow-hidden bg-[#F7F4EE]">
                  <button
                    type="button"
                    onClick={() => onSelectImage?.(beforeItem, [beforeItem, afterItem])}
                    className="w-full aspect-[4/3] flex items-center justify-center bg-[#EFEAE0] p-2 cursor-pointer"
                    aria-label={`Open full-screen historic plate: ${beforeItem.caption}`}
                  >
                    <ResponsivePicture
                      file={beforeItem.file}
                      alt={beforeItem.alt}
                      variant={beforeItem.variant}
                      mode="display"
                      sizes="(min-width: 768px) 46vw, 92vw"
                      pictureClassName="w-full h-full flex items-center justify-center"
                      className="max-h-full max-w-full object-contain"
                    />
                  </button>
                  <figcaption className="p-3 text-xs space-y-1 border-t border-[#DFD8CC]">
                    <span className="font-mono-ref font-semibold text-[#9E3B2E]">
                      Then · {beforeItem.date}
                    </span>
                    <p className="text-[#1E1C1A]">{beforeItem.caption}</p>
                  </figcaption>
                </figure>
                <figure className="rounded-xl border border-[#DFD8CC] overflow-hidden bg-[#F7F4EE]">
                  <button
                    type="button"
                    onClick={() => onSelectImage?.(afterItem, [beforeItem, afterItem])}
                    className="w-full aspect-[4/3] flex items-center justify-center bg-[#EFEAE0] p-2 cursor-pointer"
                    aria-label={`Open full-screen modern plate: ${afterItem.caption}`}
                  >
                    <ResponsivePicture
                      file={afterItem.file}
                      alt={afterItem.alt}
                      variant={afterItem.variant}
                      mode="display"
                      sizes="(min-width: 768px) 46vw, 92vw"
                      pictureClassName="w-full h-full flex items-center justify-center"
                      className="max-h-full max-w-full object-contain"
                    />
                  </button>
                  <figcaption className="p-3 text-xs space-y-1 border-t border-[#DFD8CC]">
                    <span className="font-mono-ref font-semibold text-[#2B3A4A]">
                      Now · {afterItem.date}
                    </span>
                    <p className="text-[#1E1C1A]">{afterItem.caption}</p>
                  </figcaption>
                </figure>
              </div>
            )}

            {mode === 'toggle' && (
              <div className="space-y-3 max-w-4xl mx-auto">
                <div className="flex items-center justify-center gap-2">
                  <button
                    type="button"
                    aria-pressed={!showAfterInToggle}
                    onClick={() => setShowAfterInToggle(false)}
                    className={`px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-semibold border cursor-pointer ${
                      !showAfterInToggle
                        ? 'bg-[#9E3B2E] text-white border-[#9E3B2E]'
                        : 'bg-[#FAF8F4] text-[#1E1C1A] border-[#D6CEC2]'
                    }`}
                  >
                    Then ({beforeItem.date})
                  </button>
                  <button
                    type="button"
                    aria-pressed={showAfterInToggle}
                    onClick={() => setShowAfterInToggle(true)}
                    className={`px-3.5 py-1.5 min-h-[36px] rounded-full text-xs font-semibold border cursor-pointer ${
                      showAfterInToggle
                        ? 'bg-[#2B3A4A] text-white border-[#2B3A4A]'
                        : 'bg-[#FAF8F4] text-[#1E1C1A] border-[#D6CEC2]'
                    }`}
                  >
                    Now ({afterItem.date})
                  </button>
                </div>
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#EFEAE0] border border-[#DFD8CC] flex items-center justify-center p-2">
                  <ResponsivePicture
                    file={(showAfterInToggle ? afterItem : beforeItem).file}
                    alt={(showAfterInToggle ? afterItem : beforeItem).alt}
                    variant={(showAfterInToggle ? afterItem : beforeItem).variant}
                    mode="display"
                    sizes={COMPARE_SIZES}
                    pictureClassName="w-full h-full flex items-center justify-center"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Print-Friendly Side-by-Side Output */}
        {beforeItem && afterItem && (
          <div className="hidden print:grid grid-cols-2 gap-4">
            <div className="border border-[#DFD8CC] p-2">
              <p className="text-xs font-mono-ref font-bold mb-1">Then: {beforeItem.date}</p>
              <ResponsivePicture
                file={beforeItem.file}
                alt={beforeItem.alt}
                variant={beforeItem.variant}
                mode="display"
                sizes="45vw"
                className="w-full h-auto object-contain"
              />
              <p className="text-xs mt-1">{beforeItem.caption}</p>
            </div>
            <div className="border border-[#DFD8CC] p-2">
              <p className="text-xs font-mono-ref font-bold mb-1">Now: {afterItem.date}</p>
              <ResponsivePicture
                file={afterItem.file}
                alt={afterItem.alt}
                variant={afterItem.variant}
                mode="display"
                sizes="45vw"
                className="w-full h-auto object-contain"
              />
              <p className="text-xs mt-1">{afterItem.caption}</p>
            </div>
          </div>
        )}

        {/* Alternate Plate Pickers */}
        {(beforeAlternates.length > 1 || afterAlternates.length > 1) && (
          <div className="print-hidden grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-[#EFEAE0]">
            {beforeAlternates.length > 1 && (
              <div className="space-y-1">
                <label
                  htmlFor="compare-before-select"
                  className="block text-xs font-mono-ref text-[#57524C]"
                >
                  Historic (“Then”) plate:
                </label>
                <select
                  id="compare-before-select"
                  value={beforeFile}
                  onChange={(e) => setBeforeFile(e.target.value)}
                  className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#D6CEC2] text-xs text-[#1E1C1A]"
                >
                  {beforeAlternates.map((file) => {
                    const entry = GALLERY_BY_FILE.get(file);
                    return (
                      <option key={file} value={file}>
                        {entry ? `${entry.date} — ${entry.caption}` : file}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
            {afterAlternates.length > 1 && (
              <div className="space-y-1">
                <label
                  htmlFor="compare-after-select"
                  className="block text-xs font-mono-ref text-[#57524C]"
                >
                  Modern (“Now”) plate:
                </label>
                <select
                  id="compare-after-select"
                  value={afterFile}
                  onChange={(e) => setAfterFile(e.target.value)}
                  className="w-full min-h-[36px] px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#D6CEC2] text-xs text-[#1E1C1A]"
                >
                  {afterAlternates.map((file) => {
                    const entry = GALLERY_BY_FILE.get(file);
                    return (
                      <option key={file} value={file}>
                        {entry ? `${entry.date} — ${entry.caption}` : file}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
          </div>
        )}

        {/* Dual Provenance & Historical Context */}
        <div className="space-y-2.5 pt-2 border-t border-[#EFEAE0]">
          <p className="prose-measure text-sm text-[#47423C]">{activePair.notes}</p>
          {beforeItem && afterItem && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono-ref text-[#57524C]">
              <div className="rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] p-3 space-y-0.5">
                <div className="font-semibold text-[#9E3B2E]">
                  Historic Plate ({beforeItem.date})
                </div>
                <div className="text-[#1E1C1A]">{beforeItem.caption}</div>
                <div>
                  {beforeItem.source} · {beforeItem.license}
                </div>
              </div>
              <div className="rounded-lg bg-[#F7F4EE] border border-[#DFD8CC] p-3 space-y-0.5">
                <div className="font-semibold text-[#2B3A4A]">Modern Plate ({afterItem.date})</div>
                <div className="text-[#1E1C1A]">{afterItem.caption}</div>
                <div>
                  {afterItem.source} · {afterItem.license}
                </div>
              </div>
            </div>
          )}
          <CitationList sourceIds={activePair.sourceIds} sources={SOURCES} compact />
        </div>
      </article>
    </div>
  );
}
