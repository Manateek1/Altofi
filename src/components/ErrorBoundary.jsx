import React from "react";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error("RentMax UI error", error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="appShell">
          <div className="wrap">
            <div className="card">
              <div className="row" style={{ paddingTop: 0 }}>
                <span className="label">Something went wrong.</span>
              </div>
              <div className="limitNote">
                Try reloading the page or clearing the last action.
              </div>
              <div className="row">
                <button
                  className="btn btnPrimary"
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") window.location.reload();
                  }}
                >
                  Reload
                </button>
                <button
                  className="btn btnSecondary"
                  type="button"
                  onClick={() => this.setState({ hasError: false, error: null })}
                >
                  Try again
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
