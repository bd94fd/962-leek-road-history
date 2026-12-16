import { LocateFixed } from 'lucide-react';
import type { RefObject } from 'react';

export interface MapStatusBannerProps {
  message: string | null;
  onDismiss: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

export function MapStatusBanner({ message, onDismiss, returnFocusRef }: MapStatusBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={
        message
          ? 'flex items-center justify-between gap-3 px-3.5 py-1.5 rounded-lg bg-[#EEF4F0] border border-[#3E5C45]/35 text-xs text-[#1F3A26]'
          : 'sr-only'
      }
    >
      {message ? (
        <>
          <div className="flex items-center gap-2 min-w-0">
            <LocateFixed className="w-4 h-4 shrink-0 text-[#1F5E5B]" aria-hidden="true" />
            <span>{message}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              onDismiss();
              returnFocusRef?.current?.focus();
            }}
            className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] px-2 text-xs font-semibold underline shrink-0 cursor-pointer rounded-md hover:bg-[#3E5C45]/10"
          >
            Dismiss
          </button>
        </>
      ) : null}
    </div>
  );
}
