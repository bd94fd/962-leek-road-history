import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

interface StepperControlsProps {
  onPrev: () => void;
  onNext: () => void;
  canPrev: boolean;
  canNext: boolean;
  prevLabel?: string;
  nextLabel?: string;
  ariaContext?: string;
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
  ariaContext,
  size = 'sm',
  nextAccentClassName = 'bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover',
  centerContent,
  className = 'flex flex-wrap items-center justify-between gap-1.5',
}: StepperControlsProps) {
  const buttonSizing =
    size === 'md'
      ? 'px-3 py-2 min-h-[44px] rounded-lg text-xs'
      : 'px-2 py-1 min-h-[28px] rounded-md text-xs';
  const iconSizing = size === 'md' ? 'w-4 h-4' : 'w-3 h-3';
  const prevAriaLabel = ariaContext ? `${prevLabel} ${ariaContext}` : undefined;
  const nextAriaLabel = ariaContext ? `${nextLabel} ${ariaContext}` : undefined;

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
        className={`inline-flex items-center justify-center gap-0.5 ${buttonSizing} bg-card-surface text-ink-primary border border-control-border font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${
          canPrev ? 'hover:bg-surface-muted cursor-pointer' : 'opacity-45 cursor-not-allowed'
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
        className={`inline-flex items-center justify-center gap-0.5 ${buttonSizing} font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-brick ${nextAccentClassName} ${
          canNext ? 'cursor-pointer' : 'opacity-45 cursor-not-allowed'
        }`}
      >
        <span>{nextLabel}</span>
        <ChevronRight className={`${iconSizing} shrink-0`} aria-hidden="true" />
      </button>
    </div>
  );
}
