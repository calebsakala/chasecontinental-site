import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import path from "node:path";
import {
  ROUTE_META,
  DEFAULT_META,
  NOT_FOUND_META,
  isKnownRoute,
  organizationJsonLd,
} from "../../netlify/edge-functions/lib/route-meta";
import { buildMetaBlock, rewriteHtml, resolveMeta } from "../../netlify/edge-functions/inject-meta";
import { LOCAL_ARTICLE_SLUGS } from "@/content/localArticles";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");

function pngSize(p: string): [number, number] {
  const b = readFileSync(path.join(ROOT, p));
  expect(b.subarray(1, 4).toString()).toBe("PNG");
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(path.join(ROOT, dir))) {
    const rel = path.join(dir, name);
    if (statSync(path.join(ROOT, rel)).isDirectory()) walk(rel, out);
    else out.push(rel);
  }
  return out;
}

describe("link previews (edge function route table)", () => {
  it("has meta for every static route in App.tsx", () => {
    const paths = [...read("src/App.tsx").matchAll(/path="([^"]+)"/g)].map((m) => m[1]);
    const fixed = paths.filter((p) => p !== "*" && !p.includes(":"));
    expect(fixed.length).toBeGreaterThan(10);
    for (const p of fixed) expect(ROUTE_META[p], `missing ROUTE_META for ${p}`).toBeDefined();
    for (const p of paths.filter((p) => p.includes(":"))) {
      expect(isKnownRoute(p.replace(/:[^/]+/g, "x")), `no pattern for ${p}`).toBe(true);
    }
  });

  it("has meta for every local essay", () => {
    for (const slug of LOCAL_ARTICLE_SLUGS) expect(ROUTE_META[`/blog/${slug}`]).toBeDefined();
  });

  it("gives every page a unique title and description", () => {
    const metas = Object.values(ROUTE_META);
    expect(new Set(metas.map((m) => m.title)).size).toBe(metas.length);
    expect(new Set(metas.map((m) => m.description)).size).toBe(metas.length);
  });

  it("builds absolute og:image tags with size and alt, and JSON-LD only when asked", () => {
    const block = buildMetaBlock(DEFAULT_META, "https://chasecontinental.com/", { jsonLd: true });
    expect(block).toContain('<meta property="og:image" content="https://chasecontinental.com/og-image.png" />');
    for (const tag of ["og:image:width\" content=\"1200", "og:image:height\" content=\"630", "og:image:alt", "twitter:image:alt", 'og:site_name" content="Chase Continental', "summary_large_image", 'rel="canonical"']) {
      expect(block).toContain(tag);
    }
    expect(block).toContain('"@type":"Organization"');
    expect(buildMetaBlock(DEFAULT_META, "https://chasecontinental.com/products")).not.toContain("ld+json");
  });

  it("describes the organisation with the legal name, absolute logo and only linked profiles", () => {
    const org = organizationJsonLd();
    expect(org.name).toBe("Chase Continental (Pty) Ltd");
    expect(org.logo).toBe("https://chasecontinental.com/brand/logo-square-400.png");
    const footer = read("src/components/Footer.tsx");
    for (const url of org.sameAs as string[]) expect(footer).toContain(url);
  });

  it("leaves exactly one of each tag after rewriting prerendered HTML", () => {
    const html = `<html><head><title>Old</title><meta name="description" content="old"><meta data-rh="true" name="description" content="helmet"><meta property="og:title" content="old"><script type="application/ld+json">{}</script></head><body><h1>Hi</h1></body></html>`;
    const out = rewriteHtml(html, buildMetaBlock(DEFAULT_META, "https://chasecontinental.com/"));
    expect(out.match(/<title>/g)).toHaveLength(1);
    expect(out.match(/name="description"/g)).toHaveLength(1);
    expect(out.match(/property="og:title"/g)).toHaveLength(1);
    expect(out).not.toContain("ld+json");
    expect(out).toContain("<body><h1>Hi</h1></body>");
  });

  it("treats unknown paths as 404 and real routes as known", async () => {
    expect(await resolveMeta("/no-such-page")).toEqual({ meta: NOT_FOUND_META, known: false });
    expect((await resolveMeta("/products/")).known).toBe(true);
    expect((await resolveMeta("/download/some-asset")).known).toBe(true);
  });
});

describe("brand assets", () => {
  it("keeps the site's own logo (owner's call) everywhere on the site", () => {
    for (const f of ["src/components/Header.tsx", "src/components/Footer.tsx", "src/components/BrandStatusPage.tsx"]) {
      expect(read(f), f).toContain("/static/images/cc-logo-mark.png");
    }
    const siteFiles = [...walk("src"), "index.html"].filter((f) => !f.endsWith("brand.test.ts"));
    for (const f of siteFiles) expect(read(f), f).not.toMatch(/cc_(mark|lockup)_/);
  });

  it("ships the icons, preview card and email logo at the right sizes", () => {
    expect(pngSize("public/favicon-16.png")).toEqual([16, 16]);
    expect(pngSize("public/favicon-32.png")).toEqual([32, 32]);
    expect(pngSize("public/apple-touch-icon.png")).toEqual([180, 180]);
    expect(pngSize("public/icon-192.png")).toEqual([192, 192]);
    expect(pngSize("public/icon-512.png")).toEqual([512, 512]);
    expect(pngSize("public/og-image.png")).toEqual([1200, 630]);
    expect(pngSize("public/brand/logo-square-400.png")).toEqual([400, 400]);
    expect(pngSize("public/email/cc-mark-112.png")).toEqual([112, 112]);
    expect(existsSync(path.join(ROOT, "public/favicon.ico"))).toBe(true);
  });

  it("has a manifest whose icons exist", () => {
    const m = JSON.parse(read("public/site.webmanifest"));
    expect(m.theme_color).toBe("#0A111F");
    // White splash to match the white app icons (the logo is a dark mark).
    expect(m.background_color).toBe("#FFFFFF");
    for (const icon of m.icons) expect(existsSync(path.join(ROOT, "public", icon.src))).toBe(true);
  });

  it("links the icons, manifest and theme colour from index.html", () => {
    const html = read("index.html");
    for (const tag of ['href="/favicon.ico" sizes="any"', 'href="/favicon-32.png"', 'href="/favicon-16.png"', 'rel="apple-touch-icon" href="/apple-touch-icon.png"', 'rel="manifest" href="/site.webmanifest"', 'name="theme-color" content="#0A111F"']) {
      expect(html).toContain(tag);
    }
  });

  it("caches the email-signature logo for a long time", () => {
    expect(read("public/_headers")).toMatch(/\/email\/\*\n\s+Cache-Control: public, max-age=31536000/);
    // The SPA catch-all must stay un-forced so real files are served as files.
    const toml = read("netlify.toml");
    const catchAll = toml.slice(toml.lastIndexOf("[[redirects]]"));
    expect(catchAll).toContain('from = "/*"');
    expect(catchAll).not.toMatch(/force\s*=\s*true/);
  });
});

describe("copy rules", () => {
  // Client names, logos, "Trusted by" and the client case studies were
  // restored at the owner's request (Dec 2026), and later the Meta Tech
  // Provider line, the Google Cloud and Microsoft for Startups badges and the
  // Nedbank Business Ignite award on Charles's page. Still forbidden: the
  // Nubi Africa partnership line, the "100+" volume claim, and our own
  // unsourced headline figures on the homepage.
  const BANNED = [/nubi africa/i, /100\+/];
  const files = [
    ...walk("src").filter((f) => /\.(tsx?|css)$/.test(f) && !f.endsWith("brand.test.ts")),
    "index.html",
    "netlify/edge-functions/lib/route-meta.ts",
    "public/sitemap.xml",
  ];

  it("drops the Nubi Africa line and the volume figures", () => {
    const hits: string[] = [];
    for (const f of files) {
      const text = read(f);
      for (const re of BANNED) if (re.test(text)) hits.push(`${f}: ${re}`);
    }
    expect(hits).toEqual([]);
  });

  it("keeps own-results figures off the homepage and the preview descriptions", () => {
    const home = read("src/pages/LandingPage.tsx");
    for (const claim of ["10.4×", "252k", "<$5", "Businesses automated", "IMPACT_STATS", "metrics:"]) {
      expect(home, claim).not.toContain(claim);
    }
    for (const [route, meta] of Object.entries(ROUTE_META)) {
      if (route.startsWith("/resources/") && route.endsWith("case-study") || route === "/case-study") {
        expect(meta.description, route).not.toMatch(/\d+(%|×|x\b)|\d{2,}/);
      }
    }
  });

  it("serves the restored case studies at their original URLs", () => {
    for (const r of ["/resources/heineken-case-study", "/resources/ccid-case-study", "/case-study"]) {
      expect(ROUTE_META[r], r).toBeDefined();
    }
    expect(existsSync(path.join(ROOT, "public/case-study/index.html"))).toBe(true);
    expect(read("netlify.toml")).not.toMatch(/case-study/);
  });

  it("keeps the footer's plain-text Microsoft for Startups line", () => {
    expect(read("src/components/Footer.tsx")).toMatch(/Microsoft for Startups member/);
  });

  it("says in the footer, in plain text, that we are in the Microsoft AI Cloud Partner Program", () => {
    expect(read("src/components/Footer.tsx")).toContain(">Member of the Microsoft AI Cloud Partner Program</p>");
  });

  it("shows the restored credentials (owner's request)", () => {
    const home = read("src/pages/LandingPage.tsx");
    expect(home).toContain("Meta Tech Provider");
    expect(home).not.toMatch(/nubi/i);
    for (const img of ["google-cloud-startups.webp", "ms-startups-badge.png"]) {
      expect(home, img).toContain(`/static/images/${img}`);
      expect(existsSync(path.join(ROOT, "public/static/images", img)), img).toBe(true);
    }
    expect(read("src/pages/CharlesPage.tsx")).toMatch(/2024 Nedbank Business Ignite finalist/);
    expect(existsSync(path.join(ROOT, "public/static/images/charles-capetalk.jpg"))).toBe(true);
  });
});
