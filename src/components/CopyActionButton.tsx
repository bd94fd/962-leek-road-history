import type { ReactNode } from 'react';

interface CopyActionButtonProps {
  copied: boolean;
  idleLabel: string;
  copiedLabel?: string;
  idleContext?: string;
  copiedContext?: string;
  idleIcon: ReactNode;
  copiedIcon: ReactNode;
  labelClassName?: string;
  onClick: () => void;
  className?: string;
}

/**
 * Shared accessible copy button that keeps visible text and accessible name
 * synchronized across idle and copied states (including when narrow viewports
 * hide the visible label span), satisfying WCAG 2.2 SC 2.5.3 Label in Name.
 */
export function CopyActionButton({
  copied,
  idleLabel,
  copiedLabel = 'Copied',
  idleContext,
  copiedContext,
  idleIcon,
  copiedIcon,
  labelClassName,
  onClick,
  className,
}: CopyActionButtonProps) {
  const visibleLabel = copied ? copiedLabel : idleLabel;
  const context = copied ? copiedContext : idleContext;
  const accessibleName = context ? `${visibleLabel} ${context}` : visibleLabel;

  return (
    <button type="button" onClick={onClick} aria-label={accessibleName} className={className}>
      {copied ? copiedIcon : idleIcon}
      <span className={labelClassName}>{visibleLabel}</span>
    </button>
  );
}
