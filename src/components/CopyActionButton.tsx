import type { ReactNode } from 'react';

interface CopyActionButtonProps {
  copied: boolean;
  copyFailed?: boolean;
  idleLabel: string;
  idleContext?: string;
  copiedContext?: string;
  failedContext?: string;
  idleIcon: ReactNode;
  copiedIcon: ReactNode;
  labelClassName?: string;
  onClick: () => void;
  className?: string;
}

/**
 * Shared accessible copy button that keeps visible text and accessible name
 * synchronized across idle, copied, and failed states (including when narrow viewports
 * hide the visible label span), satisfying WCAG 2.2 SC 2.5.3 Label in Name.
 */
export function CopyActionButton({
  copied,
  copyFailed = false,
  idleLabel,
  idleContext,
  copiedContext,
  failedContext,
  idleIcon,
  copiedIcon,
  labelClassName,
  onClick,
  className,
}: CopyActionButtonProps) {
  const visibleLabel = copyFailed ? 'Copy failed' : copied ? 'Copied' : idleLabel;
  const context = copyFailed
    ? (failedContext ?? idleContext)
    : copied
      ? copiedContext
      : idleContext;
  const accessibleName = context ? `${visibleLabel} ${context}` : visibleLabel;
  const icon = copyFailed ? idleIcon : copied ? copiedIcon : idleIcon;

  return (
    <button type="button" onClick={onClick} aria-label={accessibleName} className={className}>
      {icon}
      <span className={labelClassName}>{visibleLabel}</span>
    </button>
  );
}
