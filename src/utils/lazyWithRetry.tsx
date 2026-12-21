import React, { Component, ComponentType, LazyExoticComponent, ReactNode, lazy } from 'react';

const RETRYABLE_IMPORT_ERROR_RE =
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Loading chunk|ChunkLoadError|Unable to preload CSS/i;

function isRetryableModuleError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err || '');
  return RETRYABLE_IMPORT_ERROR_RE.test(message);
}

const wait = (ms: number) => new Promise((resolve) => globalThis.setTimeout(resolve, ms));

/**
 * Wraps React.lazy with bounded automatic retries for transient dynamic-import
 * fetch errors (e.g. momentary connection drops or dev-server restarts).
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<any>,
  exportName?: string,
  maxRetries = 2
): LazyExoticComponent<T> {
  return lazy(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const mod = await importer();
        const ComponentExport = exportName ? mod?.[exportName] : mod?.default;
        if (!ComponentExport) {
          throw new Error(
            `Module loaded but expected export "${exportName || 'default'}" was missing.`
          );
        }
        return { default: ComponentExport as T };
      } catch (err) {
        lastError = err;
        if (attempt < maxRetries && isRetryableModuleError(err)) {
          await wait(250 * (attempt + 1));
          continue;
        }
        throw err;
      }
    }
    throw lastError;
  });
}

interface LazyViewErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
  onReturnHome?: () => void;
  silentFallback?: boolean;
}

interface LazyViewErrorBoundaryState {
  hasError: boolean;
}

export class LazyViewErrorBoundary extends Component<
  LazyViewErrorBoundaryProps,
  LazyViewErrorBoundaryState
> {
  declare readonly props: Readonly<LazyViewErrorBoundaryProps>;
  declare setState: (
    nextState:
      | LazyViewErrorBoundaryState
      | ((prev: Readonly<LazyViewErrorBoundaryState>) => LazyViewErrorBoundaryState)
  ) => void;

  state: LazyViewErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): LazyViewErrorBoundaryState {
    return { hasError: true };
  }

  componentDidUpdate(prevProps: LazyViewErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.silentFallback) {
      return null;
    }

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-24 text-center space-y-5">
        <p className="text-xs font-mono-spec uppercase tracking-[0.2em] text-[#3A4A2E]">
          AEGIS MEN · VIEW RECOVERY
        </p>
        <h2 className="font-serif text-3xl text-[#0B0D0C]">
          Could not load this page section.
        </h2>
        <p className="text-sm text-[#3F4540] max-w-md mx-auto">
          A temporary connection interruption prevented this view from loading. Try again or refresh the page.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={this.handleRetry}
            className="px-5 py-2.5 bg-[#3A4A2E] hover:bg-[#2B3821] text-[#F7F5F0] rounded-[3px] text-xs font-mono-spec uppercase tracking-wider font-semibold transition-colors cursor-pointer"
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 bg-[#EAE5D9] hover:bg-[#E2DCD0] border border-[#9E9788] text-[#121413] rounded-[3px] text-xs font-mono-spec uppercase tracking-wider font-semibold transition-colors cursor-pointer"
          >
            Reload Page
          </button>
          {this.props.onReturnHome && (
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false });
                this.props.onReturnHome?.();
              }}
              className="px-5 py-2.5 text-xs font-mono-spec uppercase tracking-wider font-semibold text-[#3A4A2E] hover:underline cursor-pointer"
            >
              Back to Home
            </button>
          )}
        </div>
      </div>
    );
  }
}
