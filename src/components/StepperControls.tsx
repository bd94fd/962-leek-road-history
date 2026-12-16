import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

export interface StepperControlsProps {
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
  prevLabel?: string;
  nextLabel?: string;
  prevAriaLabel?: string;
  nextAriaLabel?: string;
  size?: 'sm' | 'md';
  nextAccentClassName?: string;
  centerContent?: ReactNode;
  className?: string;
}

export function StepperControls({
  onPrev,
  onNext,
  canPrev,
  canNext,
  prevLabel = 'Previous',
  nextLabel = 'Next',
  prevAriaLabel,
  nextAriaLabel,
  size = 'sm',
  nextAccentClassName = 'bg-[#9E3B2E] text-white hover:bg-[#7F2E24]',
  centerContent,
  className = 'flex flex-wrap items-center justify-between gap-1.5',
}: StepperControlsProps) {
  const buttonSizing =
    size === 'md'
      ? 'px-3 py-2 min-h-[44px] rounded-xl text-xs'
      : 'px-2 py-1 min-h-[28px] rounded-md text-[11px]';
  const iconSizing = size === 'md' ? 'w-4 h-4' : 'w-3 h-3';

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => {
          if (!canPrev) return;
          onPrev();
        }}
        aria-disabled={!canPrev || undefined}
        aria-label={prevAriaLabel}
        className={`inline-flex items-center justify-center gap-0.5 ${buttonSizing} bg-white text-[#1E1C1A] border border-control-border font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${
          canPrev ? 'hover:bg-[#EFEAE0] cursor-pointer' : 'opacity-45 cursor-not-allowed'
        }`}
      >
        <ChevronLeft className={`${iconSizing} shrink-0`} aria-hidden="true" />
        <span>{prevLabel}</span>
      </button>

      {centerContent}

      <button
        type="button"
        onClick={() => {
          if (!canNext) return;
          onNext();
        }}
        aria-disabled={!canNext || undefined}
        aria-label={nextAriaLabel}
        className={`inline-flex items-center justify-center gap-0.5 ${buttonSizing} font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B3A4A] ${nextAccentClassName} ${
          canNext ? 'cursor-pointer' : 'opacity-45 cursor-not-allowed'
        }`}
      >
        <span>{nextLabel}</span>
        <ChevronRight className={`${iconSizing} shrink-0`} aria-hidden="true" />
      </button>
    </div>
  );
}
