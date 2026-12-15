import { Component, type ErrorInfo, type ReactNode } from 'react';

interface TabErrorBoundaryProps {
  resetKey: string;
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
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <section
          role="alert"
          className="bg-white rounded-xl border border-[#DFD8CC] p-6 text-center space-y-3"
        >
          <h2 className="text-xl font-bold text-[#1E1C1A]">Unable to load archive section</h2>
          <p className="text-sm text-[#57524C]">
            A network or module error interrupted loading this section. Please try again.
          </p>
          <button
            type="button"
            onClick={this.handleRetry}
            className="inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium bg-[#9E3B2E] text-white hover:bg-[#822F24] transition-colors cursor-pointer"
          >
            Retry section
          </button>
        </section>
      );
    }

    return this.props.children;
  }
}
