import React from 'react';

interface AppErrorBoundaryProps {
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  failed: boolean;
}

class AppErrorBoundary extends React.Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="flex min-h-40 flex-col items-center justify-center gap-4 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm" role="alert">
          <div>
            <strong className="block font-serif text-xl text-slate-900">This section could not be loaded.</strong>
            <p className="mt-2 text-sm leading-6 text-slate-500">Your reading and saved boards are still here. Reload to try the interactive section again.</p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="min-h-11 rounded-xl bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800"
          >
            Reload section
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default AppErrorBoundary;
