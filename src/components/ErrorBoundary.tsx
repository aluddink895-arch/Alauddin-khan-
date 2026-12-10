import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F7] dark:bg-[#111110] p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#E7E5E1] dark:border-[#2A2926] bg-white dark:bg-[#191917] p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#141413] dark:text-[#F5F3EF]">
              Something went wrong
            </h2>
            <p className="text-sm text-[#57544F] dark:text-[#A8A49C] break-words">
              {this.state.message}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 rounded-xl bg-[#D94E28] text-white text-sm font-semibold hover:bg-[#BF411F] transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
