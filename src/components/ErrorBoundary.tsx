import { Component, type ErrorInfo, type ReactNode } from "react";
import BrandStatusPage, { primaryAction, secondaryAction } from "@/components/BrandStatusPage";

type Props = { children: ReactNode };
type State = { error: Error | null };

// After a deploy, a tab that is already open can ask for a lazy-loaded chunk
// whose hashed file no longer exists. A plain reload fetches the new build.
function isStaleChunk(error: Error): boolean {
  return /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module/i.test(
    error.message,
  );
}

/** Branded error page for any render error below it (instead of a blank screen). */
class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Unhandled render error", error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    const stale = isStaleChunk(error);
    return (
      <BrandStatusPage
        code={stale ? "Update available" : "Something went wrong"}
        title={stale ? "We've just updated the site." : "This page hit an error."}
        message={
          <p>
            {stale
              ? "Reload to get the latest version."
              : "It's on our side, not yours. Reload the page, or head back to the homepage."}
          </p>
        }
        actions={
          <>
            <button type="button" onClick={() => window.location.reload()} className={primaryAction}>
              Reload the page
            </button>
            <a href="/" className={secondaryAction}>
              Go to the homepage
            </a>
          </>
        }
      />
    );
  }
}

export default ErrorBoundary;
