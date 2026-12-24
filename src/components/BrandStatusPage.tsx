import type { ReactNode } from "react";

type BrandStatusPageProps = {
  /** Small label above the heading, e.g. "404". */
  code: string;
  title: string;
  message: ReactNode;
  actions: ReactNode;
};

/*
  Full-screen branded page for 404s and runtime errors, in the site's own look.
  Deliberately has no router, Helmet or data dependencies so the error boundary
  can render it even when those failed.
*/
const BrandStatusPage = ({ code, title, message, actions }: BrandStatusPageProps) => (
  <main className="flex min-h-screen flex-col bg-background text-foreground">
    <header className="mx-auto flex w-full max-w-6xl items-center px-5 py-5 sm:px-8">
      <a href="/" className="flex items-center gap-3">
        <img src="/static/images/cc-logo-mark.png" alt="" className="h-6 w-auto" />
        <span className="text-[15px] font-semibold tracking-tight">Chase Continental</span>
      </a>
    </header>

    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 pb-24 sm:px-8">
      <p className="text-sm font-medium text-muted-foreground">{code}</p>
      <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-[-0.02em] md:text-6xl">{title}</h1>
      <div className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{message}</div>
      <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div>
    </div>

    <p className="mx-auto w-full max-w-6xl px-5 pb-8 text-sm text-muted-foreground sm:px-8">
      Chase Continental. Building software that changes the way people work.
    </p>
  </main>
);

export const primaryAction =
  "inline-flex h-11 items-center rounded-control bg-foreground px-5 text-sm font-medium text-background transition-colors hover:bg-foreground/90";
export const secondaryAction =
  "inline-flex h-11 items-center rounded-control border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-secondary";

export default BrandStatusPage;
