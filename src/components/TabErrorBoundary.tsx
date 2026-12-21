import { Component, type ErrorInfo, type ReactNode } from 'react';

interface TabErrorBoundaryProps {
  resetKey: string;
  onRetry?: () => void;
  onClose?: () => void;
  title?: string;
  description?: string;
  retryLabel?: string;
  closeLabel?: string;
  variant?: 'inline' | 'modal' | 'compact';
  children: ReactNode;
}

interface TabErrorBoundaryState {
  hasError: boolean;
}

export class TabErrorBoundary extends Component<TabErrorBoundaryProps, TabErrorBoundaryState> {
  state: TabErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): TabErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: TabErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully with retry UI
  }

  private handleRetry = () => {
    this.props.onRetry?.();
    this.setState({ hasError: false });
  };

  private handleReload = () => {
    if (typeof window !== 'undefined' && typeof window.location?.reload === 'function') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      const {
        onClose,
        title = 'Unable to load archive section',
        description = 'A network or module error interrupted loading this section. Please try again.',
        retryLabel = 'Retry section',
        closeLabel = 'Close',
        variant = 'inline',
      } = this.props;

      if (variant === 'compact') {
        return (
          <div
            role="alert"
            className="print-hidden inline-flex flex-wrap items-center gap-2 rounded-xl bg-card-surface border border-border-hairline shadow-card px-3 py-2 text-xs text-ink-primary"
          >
            <span className="font-semibold">{title}</span>
            {this.props.description && (
              <span className="text-ink-secondary">{this.props.description}</span>
            )}
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center px-2.5 py-1 min-h-[32px] rounded-lg font-semibold bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover transition-colors cursor-pointer"
            >
              {retryLabel}
            </button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center px-2.5 py-1 min-h-[32px] rounded-lg font-semibold bg-paper-bg text-ink-primary border border-control-border hover:bg-surface-muted transition-colors cursor-pointer"
              >
                {closeLabel}
              </button>
            )}
          </div>
        );
      }

      const content = (
        <section
          role="alert"
          className={`print-hidden bg-card-surface rounded-2xl border border-border-hairline shadow-card p-6 text-center space-y-3 ${
            variant === 'modal' ? 'w-full max-w-md shadow-modal' : ''
          }`}
        >
          <h2 className="text-xl font-bold text-ink-primary">{title}</h2>
          <p className="text-copy-secondary text-ink-secondary">{description}</p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover transition-colors cursor-pointer"
            >
              {retryLabel}
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted transition-colors cursor-pointer"
            >
              Reload archive
            </button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex items-center px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium bg-card-surface text-ink-primary border border-control-border hover:bg-surface-muted transition-colors cursor-pointer"
              >
                {closeLabel}
              </button>
            )}
          </div>
        </section>
      );

      if (variant === 'modal') {
        return (
          <div className="print-hidden fixed inset-0 z-50 flex items-center justify-center p-4 bg-scrim-espresso/75 backdrop-blur-xs">
            {content}
          </div>
        );
      }

      return content;
    }

    return this.props.children;
  }
}
