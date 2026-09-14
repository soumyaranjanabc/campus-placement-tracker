import { Component } from "react";

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled UI error:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="center-screen">
          <div className="glass-panel strong text-center" style={{ padding: 40, maxWidth: 440 }}>
            <span className="eyebrow">Something went wrong</span>
            <h2 style={{ marginTop: 12, fontSize: 22 }}>This page hit an unexpected error</h2>
            <p style={{ marginTop: 10, fontSize: 14 }}>
              Nothing to worry about — your data is safe. Try heading back to the dashboard.
            </p>
            <button className="btn btn-primary mt-24" onClick={this.handleReload}>
              Back to home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
