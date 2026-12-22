import { Component, type ReactNode } from "react";

type Props = {
  fallback: ReactNode;
  onError?: () => void;
  children: ReactNode;
};

/** Shows the fallback when anything inside fails to load or draw. */
export class FallbackBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
