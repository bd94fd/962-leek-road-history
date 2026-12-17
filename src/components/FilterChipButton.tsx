import type { ReactNode } from 'react';

interface FilterChipButtonProps {
  onClick: () => void;
  className?: string;
  srOnlyText?: string;
  children: ReactNode;
}

/**
 * Shared accessible button for active-filter dismiss chips.
 * Intentionally omits `aria-label` so the accessible name starts with the
 * visible chip text followed by visually hidden action context, satisfying
 * WCAG 2.2 SC 2.5.3 Label in Name.
 */
export function FilterChipButton({
  onClick,
  className,
  srOnlyText = '— clear filter',
  children,
}: FilterChipButtonProps) {
  return (
    <button type="button" onClick={onClick} className={className}>
      {children}
      {srOnlyText && <span className="sr-only">{srOnlyText}</span>}
    </button>
  );
}
