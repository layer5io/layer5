import React, { Component } from "react";

// Shared boundary for lazy YouTube players. If the player chunk or the
// iframe fails to load, it renders nothing and lets the parent show the
// poster again so the visitor can retry.
class PlayerErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    if (this.props.onError) {
      this.props.onError();
    }
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export default PlayerErrorBoundary;
