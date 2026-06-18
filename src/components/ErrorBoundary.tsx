import React from "react";

type Props = { children: React.ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("Unhandled rendering error:", error, info.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div
          role="alert"
          style={{
            padding: 24,
            margin: 16,
            border: "1px solid #fca5a5",
            borderRadius: 8,
            background: "#fef2f2",
            color: "#991b1b",
            fontFamily: "system-ui, sans-serif",
          }}
        >
          <h2 style={{ margin: "0 0 8px", fontSize: 18 }}>
            Something went wrong
          </h2>
          <pre
            style={{
              whiteSpace: "pre-wrap",
              fontSize: 13,
              margin: 0,
              color: "#7f1d1d",
            }}
          >
            {this.state.error.message}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}
