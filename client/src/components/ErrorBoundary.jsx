import { Component } from "react";
import "../pages/Legal.css";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="error-fallback">
          <h1>Une interruption est survenue.</h1>
          <p>Rechargez la page. Si le problème continue, réessayez dans quelques minutes.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Recharger
          </button>
        </main>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
