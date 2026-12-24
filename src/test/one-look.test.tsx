import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeAll, describe, expect, it, vi } from "vitest";

/*
  One company, one look. The first half is the fault seen live on /products on
  24 December 2026: buttons inside a button. A browser repairs that by moving
  what follows out of the page, so the pre-built page showed its end twice.
*/
const pages = import.meta.glob<{ default: React.ComponentType }>("../pages/**/*.tsx");
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));

const asABrowserReadsIt = (Page: React.ComponentType) => {
  const html = renderToString(
    <HelmetProvider>
      <QueryClientProvider client={new QueryClient()}>
        <StaticRouter location="/">
          <Page />
        </StaticRouter>
      </QueryClientProvider>
    </HelmetProvider>,
  );
  return new DOMParser().parseFromString(`<body><div id="root">${html}</div></body>`, "text/html");
};

describe("a pre-built page is what a browser shows", () => {
  beforeAll(() => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://demo.supabase.co");
    vi.stubEnv("VITE_SUPABASE_ANON_KEY", "demo");
  });
  for (const [path, load] of Object.entries(pages)) {
    it(`${path.replace("../pages/", "")}: nothing falls out of the page, and it ends once`, async () => {
      const page = await load();
      const doc = asABrowserReadsIt(page.default);
      expect(doc.body.children.length).toBe(1);
      expect(doc.querySelectorAll("footer").length).toBeLessThanOrEqual(1);
      expect(doc.querySelectorAll("button button, button a, a a, a button").length).toBe(0);
    }, 30_000);
  }

  it("the Moya case study, a page of its own, ends once", () => {
    const doc = new DOMParser().parseFromString(readFileSync("public/case-study/index.html", "utf8"), "text/html");
    expect(doc.querySelectorAll("footer").length).toBe(1);
  });
});

describe("one look", () => {
  const own = [...files("src/pages"), ...files("src/components")].filter((f) => f.endsWith(".tsx") && !f.includes("components/ui/"));
  it("no gradients, glass, glow, yellow words or round buttons", () => {
    const wrong = own.flatMap((f) =>
      readFileSync(f, "utf8").split("\n").flatMap((line, i) =>
        /bg-gradient|from-\w+-\d|backdrop-blur|text-gold|shadow-glow|(px-\d+[^"]*rounded-full|rounded-full[^"]*px-\d+)/.test(line) ? [`${f}:${i + 1}`] : [],
      ),
    );
    expect(wrong).toEqual([]);
  });
  it("one action has one name: a meeting is booked with \"Book a meeting\"", () => {
    const wrong = own.filter((f) => /Book a (scoping )?call|Start a Pilot|strategy call/.test(readFileSync(f, "utf8")));
    expect(wrong).toEqual([]);
  });
});
