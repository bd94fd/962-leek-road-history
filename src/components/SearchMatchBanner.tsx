import type { ReactNode } from 'react';

interface SearchMatchBannerProps {
  children: ReactNode;
  onReturnToSearch?: () => void;
  onClearFocus?: () => void;
  returnLabel?: string;
  dismissLabel?: string;
  variant?: 'default' | 'compact';
  className?: string;
}

export function SearchMatchBanner({
  children,
  onReturnToSearch,
  onClearFocus,
  returnLabel = 'Return to search',
  dismissLabel = 'Dismiss highlight',
  variant = 'default',
  className = '',
}: SearchMatchBannerProps) {
  const containerPadding = variant === 'compact' ? 'px-2.5 py-1.5' : 'px-3.5 py-2';
  const actionsGap = variant === 'compact' ? 'flex-wrap gap-2' : 'gap-3';
  const returnButtonClass =
    variant === 'compact'
      ? 'inline-flex items-center min-h-[36px] sm:min-h-[32px] px-2.5 py-1 rounded text-xs font-semibold text-blue-brick hover:bg-blue-brick/10 hover:underline cursor-pointer'
      : 'font-semibold text-blue-brick hover:underline cursor-pointer min-h-[36px] py-0.5';
  const dismissButtonClass =
    variant === 'compact'
      ? 'inline-flex items-center min-h-[36px] sm:min-h-[32px] px-2.5 py-1 rounded text-xs font-semibold text-potteries-brick hover:bg-potteries-brick/10 hover:underline cursor-pointer'
      : 'font-semibold text-potteries-brick hover:underline cursor-pointer min-h-[36px] py-0.5';

  return (
    <div
      role="status"
      className={`print-hidden flex flex-wrap items-center justify-between gap-2 ${containerPadding} rounded-lg bg-potteries-brick/10 border border-potteries-brick/35 text-xs text-ink-primary${className ? ` ${className}` : ''}`}
    >
      <span>{children}</span>
      {(onReturnToSearch || onClearFocus) && (
        <div className={`flex items-center ${actionsGap} shrink-0`}>
          {onReturnToSearch && (
            <button type="button" onClick={onReturnToSearch} className={returnButtonClass}>
              {returnLabel}
            </button>
          )}
          {onClearFocus && (
            <button type="button" onClick={onClearFocus} className={dismissButtonClass}>
              {dismissLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
