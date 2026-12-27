import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected interface error occurred.',
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('AURA DIGITAL ErrorBoundary caught:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: '' });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F0FA] flex items-center justify-center px-6 py-16">
          <div className="max-w-lg w-full bg-white border border-[#DCCFED] p-10 text-center">
            <h1 className="font-editorial text-3xl text-[#2D144B] mb-3">
              Something interrupted the experience
            </h1>
            <p className="text-sm text-[#68587A] leading-relaxed mb-8">
              We hit a temporary error while rendering this view. Please reload the page or try
              returning to the studio homepage.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReset}
                className="px-6 py-2.5 bg-[#2D144B] text-white text-sm font-medium hover:bg-[#4B2378] transition-colors cursor-pointer"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 border border-[#DCCFED] text-[#2D144B] text-sm font-medium hover:bg-[#F5F0FA] transition-colors cursor-pointer"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
