import React from 'react';

interface ErrorBoundaryState { hasError: boolean; }

export class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <main className="error-screen"><div><p className="eyebrow">FocusDesk</p><h1>Something interrupted this workspace</h1><p>Reload the window to continue. Your saved data is unchanged.</p><button className="primary-action" onClick={() => window.location.reload()}>Reload workspace</button></div></main>;
    }
    return this.props.children;
  }
}
