import type { ReactNode } from 'react';

interface PlateTriggerButtonProps {
  onClick: () => void;
  className?: string;
  ariaLabelledBy?: string;
  srOnlyText?: string;
  children: ReactNode;
}

/**
 * Shared accessible trigger button for archival plates and thumbnails.
 * Intentionally omits `aria-label` so the accessible name is always derived
 * from visible text (or a visible `<figcaption>` via `aria-labelledby`),
 * satisfying WCAG 2.2 SC 2.5.3 Label in Name.
 */
export function PlateTriggerButton({
  onClick,
  className,
  ariaLabelledBy,
  srOnlyText,
  children,
}: PlateTriggerButtonProps) {
  const combinedClassName = className ? `relative ${className}` : 'relative';
  return (
    <button
      type="button"
      onClick={onClick}
      aria-labelledby={ariaLabelledBy}
      className={combinedClassName}
    >
      {children}
      {srOnlyText && <span className="sr-only">{srOnlyText}</span>}
    </button>
  );
}
