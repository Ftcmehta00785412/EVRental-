import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Lilypad EV UI ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0A0A0B] text-white flex items-center justify-center p-6">
          <div className="max-w-lg w-full border border-white/10 rounded-3xl p-8 bg-[#141416] space-y-4 shadow-2xl">
            <p className="font-mono text-xs uppercase tracking-wider text-[#D4FF00] font-bold">
              Application Recovery
            </p>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Something went wrong
            </h1>
            <p className="text-sm text-neutral-400 break-words">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="px-5 py-2.5 rounded-xl bg-[#D4FF00] text-[#0A0A0B] text-xs font-bold uppercase tracking-wider cursor-pointer hover:bg-[#c2ea00] transition-colors"
            >
              Return to Lilypad Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
