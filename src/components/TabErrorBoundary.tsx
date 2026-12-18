import { Component, type ErrorInfo, type ReactNode } from 'react';

interface TabErrorBoundaryProps {
  resetKey: string;
  onRetry?: () => void;
  onClose?: () => void;
  title?: string;
  retryLabel?: string;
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
        retryLabel = 'Retry section',
      } = this.props;

      return (
        <section
          role="alert"
          className="bg-white rounded-xl border border-border-hairline p-6 text-center space-y-3"
        >
          <h2 className="text-xl font-bold text-ink-primary">{title}</h2>
          <p className="text-copy-secondary text-ink-secondary">
            A network or module error interrupted loading this section. Please try again.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium bg-potteries-brick text-white hover:bg-potteries-brick-hover transition-colors cursor-pointer"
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
                className="inline-flex items-center px-4 py-2 min-h-[40px] rounded-lg text-sm font-medium bg-white text-ink-primary border border-control-border hover:bg-surface-muted transition-colors cursor-pointer"
              >
                Close
              </button>
            )}
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
