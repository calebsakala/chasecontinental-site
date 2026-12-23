import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { BOOK_LABEL, BOOK_PATH } from "@/lib/bookings";

const NAV = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Results", href: "/#results" },
  { label: "Resources", href: "/resources" },
  { label: "Blog", href: "/blogs" },
];

/** One solid bar on every page: the mark, the five places, and one main action. */
const Header = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    if (href.startsWith("/#") && pathname === "/") {
      document.querySelector(href.slice(1))?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-control">
          <img
            src="/static/images/cc-logo-mark.png"
            srcSet="/email/cc-mark-112.png 112w, /static/images/cc-logo-mark.png 1024w"
            sizes="40px"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10"
          />
          <span className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">Chase Continental</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center lg:flex">
          {NAV.map((l) => (
            <Link
              key={l.href}
              to={l.href}
              onClick={() => go(l.href)}
              aria-current={l.href === pathname ? "page" : undefined}
              className="rounded-control px-3 py-2 text-[15px] text-muted-foreground transition-colors hover:text-foreground aria-[current=page]:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <Link
          to={BOOK_PATH}
          className="hidden h-10 shrink-0 items-center rounded-control bg-foreground px-4 text-[15px] font-medium text-white transition-colors hover:bg-foreground/85 lg:inline-flex"
        >
          {BOOK_LABEL}
        </Link>

        <button
          type="button"
          className="-mr-2 inline-flex h-11 w-11 items-center justify-center rounded-control text-foreground lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="phone-menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav id="phone-menu" aria-label="Main" className="border-t border-border bg-background px-5 pb-5 pt-2 lg:hidden">
          {NAV.map((l) => (
            <Link
              key={l.href}
              to={l.href}
              onClick={() => go(l.href)}
              aria-current={l.href === pathname ? "page" : undefined}
              className="flex h-12 items-center border-b border-border text-base text-foreground"
            >
              {l.label}
            </Link>
          ))}
          <Link
            to={BOOK_PATH}
            onClick={() => setOpen(false)}
            className="mt-5 flex h-12 items-center justify-center rounded-control bg-foreground text-base font-medium text-white"
          >
            {BOOK_LABEL}
          </Link>
        </nav>
      )}
    </header>
  );
};

export default Header;
