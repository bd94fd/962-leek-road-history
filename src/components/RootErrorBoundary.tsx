import { Component, type ErrorInfo, type ReactNode } from 'react';

interface RootErrorBoundaryProps {
  children: ReactNode;
}

interface RootErrorBoundaryState {
  hasError: boolean;
}

/**
 * Top-level error boundary preserving exact child DOM structure during normal
 * render/hydration while preventing uncaught runtime faults from blanking the app.
 */
export class RootErrorBoundary extends Component<RootErrorBoundaryProps, RootErrorBoundaryState> {
  state: RootErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): RootErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully with reload recovery UI
  }

  private handleRetry = () => {
    this.setState({ hasError: false });
  };

  private handleReload = () => {
    if (typeof window !== 'undefined' && typeof window.location?.reload === 'function') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-paper-bg text-ink-primary flex items-center justify-center p-6">
          <main
            role="alert"
            className="max-w-md w-full bg-card-surface rounded-2xl border border-border-hairline p-6 text-center space-y-3 shadow-card"
          >
            <h1 className="text-xl font-bold text-ink-primary">
              Something went wrong loading the archive
            </h1>
            <p className="text-sm text-ink-secondary">
              An unexpected error interrupted this page. Try again or reload the archive to continue
              browsing.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={this.handleRetry}
                className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] rounded-lg text-sm font-semibold bg-potteries-brick text-scrim-espresso hover:bg-potteries-brick-hover transition-colors cursor-pointer"
              >
                Try again
              </button>
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] rounded-lg text-sm font-semibold bg-paper-bg text-blue-brick border border-control-border hover:bg-surface-muted transition-colors cursor-pointer"
              >
                Reload archive
              </button>
            </div>
          </main>
        </div>
      );
    }

    return this.props.children;
  }
}
