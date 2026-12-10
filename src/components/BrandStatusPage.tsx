import type { ReactNode } from "react";

type BrandStatusPageProps = {
  /** Small label above the heading, e.g. "404". */
  code: string;
  title: string;
  message: ReactNode;
  actions: ReactNode;
};

/*
  Full-screen branded page for 404s and runtime errors: ink background, white
  CC mark, emerald accent only. Deliberately has no router, Helmet or data
  dependencies so the error boundary can render it even when those failed.
*/
const BrandStatusPage = ({ code, title, message, actions }: BrandStatusPageProps) => (
  <main className="relative flex min-h-screen flex-col overflow-hidden bg-foreground text-background">
    <div
      className="pointer-events-none absolute inset-0 opacity-[0.06]"
      style={{
        backgroundImage: "radial-gradient(circle, #FFFFFF 1px, transparent 1px)",
        backgroundSize: "28px 28px",
      }}
      aria-hidden
    />
    <img
      src="/brand/cc_mark_white.svg"
      alt=""
      aria-hidden
      className="pointer-events-none absolute -right-40 top-1/2 hidden w-[760px] -translate-y-1/2 opacity-[0.05] md:block"
    />

    <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center px-6 py-6">
      <a href="/" className="flex items-center gap-3">
        <img src="/brand/cc_mark_white.svg" alt="" width={39} height={28} className="h-7 w-auto" />
        <span className="font-heading text-[15px] font-bold tracking-tight text-white">
          Chase Continental
        </span>
      </a>
    </header>

    <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-6 pb-24">
      <p className="font-heading text-sm font-bold uppercase tracking-[0.25em] text-teal">{code}</p>
      <h1 className="mt-5 max-w-2xl text-4xl font-extrabold tracking-[-0.03em] text-white md:text-6xl">
        {title}
      </h1>
      <div className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">{message}</div>
      <div className="mt-10 flex flex-wrap items-center gap-3">{actions}</div>
    </div>

    <footer className="relative z-10 mx-auto w-full max-w-6xl px-6 pb-8 text-sm text-white/60">
      Chase Continental · Where AI becomes operational.
    </footer>
  </main>
);

export const primaryAction =
  "inline-flex h-12 items-center rounded-full bg-teal px-7 text-sm font-semibold text-foreground transition-colors hover:bg-teal/90";
export const secondaryAction =
  "inline-flex h-12 items-center rounded-full border border-white/25 px-7 text-sm font-semibold text-white transition-colors hover:bg-white/10";

export default BrandStatusPage;
