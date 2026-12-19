import { Component, type ErrorInfo, type ReactNode } from "react";

type ErrorBoundaryProps = Readonly<{
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, info: ErrorInfo) => void;
}>;

type ErrorBoundaryState = Readonly<{ hasError: boolean }>;

/** Contain render errors to the smallest possible part of the page. */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError?.(error, info);
    if (import.meta.env.DEV) console.error(error, info.componentStack);
  }

  override render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      this.props.fallback ?? (
        <div className="container section" role="alert">
          <p className="section-description">
            Something went wrong while loading this section. Please refresh the page.
          </p>
        </div>
      )
    );
  }
}

export default ErrorBoundary;
