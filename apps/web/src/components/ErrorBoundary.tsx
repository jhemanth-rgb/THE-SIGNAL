"use client";

import React from "react";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto my-24 max-w-xl rounded-lg border border-[var(--bg-hairline-dark)] bg-[var(--bg-slate-glass)] p-8 text-[var(--text-ivory)]"
        >
          <p className="font-mono-specimen text-xs uppercase tracking-[0.12em] text-[var(--bio-vegfa)]">
            Display Recovery
          </p>
          <h2 className="font-display mt-2 text-3xl">
            Unable to render this scientific plate
          </h2>
          <p className="mt-3 text-sm text-[var(--text-mist)]">
            An unexpected display error occurred. Reloading the page restores the
            validated Stage 1 scientific snapshot.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 rounded border border-[var(--bg-hairline-dark-strong)] px-4 py-2 text-sm text-[var(--text-ivory)] transition hover:border-[var(--bio-mab-cdr)]"
          >
            Reload experience
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
