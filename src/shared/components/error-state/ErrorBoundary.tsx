import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorPanel } from "./ErrorPanel";

interface Props {
  children: ReactNode;
}

interface State {
  error: unknown;
  hasError: boolean;
}

/** Last resort for errors outside the router, which handles its own. */
export class ErrorBoundary extends Component<Props, State> {
  override state: State = { error: null, hasError: false };

  static getDerivedStateFromError(error: unknown): State {
    return { error, hasError: true };
  }

  override componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error("Uncaught error:", error, info.componentStack);
  }

  override render() {
    return this.state.hasError ? (
      <ErrorPanel error={this.state.error} />
    ) : (
      this.props.children
    );
  }
}
