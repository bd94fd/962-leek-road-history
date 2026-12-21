import { WifiOff } from 'lucide-react';

interface OfflineStatusBannerProps {
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
}

export function OfflineStatusBanner({
  message = 'You are offline. Previously viewed pages and cached assets remain available.',
  actionLabel,
  onAction,
  compact = false,
}: OfflineStatusBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-status-banner"
      className={`print-hidden flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FDF3E7] border border-[#E7D09D] text-[#5C3A14] ${
        compact ? 'px-3 py-2 text-xs' : 'px-3.5 py-2.5 text-xs sm:text-sm'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <WifiOff className="w-4 h-4 shrink-0 text-potteries-brick" aria-hidden="true" />
        <span className="font-medium">{message}</span>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center min-h-[44px] sm:min-h-[34px] px-3 py-1.5 rounded-lg bg-potteries-brick text-scrim-espresso text-xs font-semibold hover:bg-potteries-brick-hover transition-colors cursor-pointer shrink-0"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
