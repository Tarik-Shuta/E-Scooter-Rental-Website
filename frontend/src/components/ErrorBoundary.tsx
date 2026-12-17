import { Component } from "react";
import type { ReactNode } from "react";

/** Catches render errors and page files that a new deploy has replaced. React only supports this as a class. */
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        if (!this.state.failed) return this.props.children;
        return (
            <main role="alert" className="grid min-h-dvh place-content-center justify-items-center gap-6 p-6 text-center">
                <h1 className="text-4xl">Something went wrong</h1>
                <button type="button" onClick={() => location.reload()} className="btn btn-blue">Reload the page</button>
            </main>
        );
    }
}

export default ErrorBoundary;
