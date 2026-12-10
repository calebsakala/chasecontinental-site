import type { Context } from "https://edge.netlify.com";
import {
  DEFAULT_IMAGE_ALT,
  DEFAULT_META,
  NOT_FOUND_META,
  ROUTE_META,
  SITE_ORIGIN,
  isKnownRoute,
  organizationJsonLd,
  type RouteMeta,
} from "./lib/route-meta.ts";

const SANITY_PROJECT = "87a8gku7";
const SANITY_DATASET = "production";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return SITE_ORIGIN + (path.startsWith("/") ? path : "/" + path);
}

function sanityImageUrl(ref: string | undefined): string | null {
  if (!ref) return null;
  // ref format: image-<assetId>-<dims>-<ext>  e.g. image-abc123-1200x800-png
  const m = ref.match(/^image-([a-f0-9]+)-(\d+x\d+)-(\w+)$/i);
  if (!m) return null;
  const [, id, dims, ext] = m;
  return `https://cdn.sanity.io/images/${SANITY_PROJECT}/${SANITY_DATASET}/${id}-${dims}.${ext}?w=1200&h=630&fit=crop`;
}

async function fetchBlogMeta(slug: string): Promise<RouteMeta | null> {
  const query = encodeURIComponent(
    `*[_type=="post" && slug.current==$slug][0]{title,"description":coalesce(excerpt,pt::text(body[0...1])),mainImage}`,
  );
  const slugParam = encodeURIComponent(JSON.stringify(slug));
  const url = `https://${SANITY_PROJECT}.api.sanity.io/v2024-01-01/data/query/${SANITY_DATASET}?query=${query}&%24slug=${slugParam}`;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2000);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) return null;
    const json = await res.json();
    const post = json?.result;
    if (!post?.title) return null;
    const img = sanityImageUrl(post.mainImage?.asset?._ref);
    return {
      title: `${post.title} | Chase Continental`,
      description:
        (post.description || "").toString().slice(0, 200) ||
        DEFAULT_META.description,
      // Sanity crops to 1200x630 above, so the width/height tags still hold.
      image: img || DEFAULT_META.image,
      imageAlt: img ? post.title : DEFAULT_IMAGE_ALT,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export type ResolvedMeta = { meta: RouteMeta; known: boolean };

export async function resolveMeta(pathname: string): Promise<ResolvedMeta> {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  // Static table first: it covers the local essays without a Sanity round trip.
  const fixed = ROUTE_META[normalized];
  if (fixed) return { meta: fixed, known: true };
  const blogMatch = normalized.match(/^\/blog\/([^/]+)$/);
  if (blogMatch) {
    const meta = await fetchBlogMeta(decodeURIComponent(blogMatch[1]));
    // A Sanity timeout must never turn a real post into a 404, so unknown
    // /blog/* slugs keep a 200 with the default card.
    return { meta: meta || DEFAULT_META, known: true };
  }
  if (isKnownRoute(normalized)) return { meta: DEFAULT_META, known: true };
  return { meta: NOT_FOUND_META, known: false };
}

export function buildMetaBlock(
  meta: RouteMeta,
  url: string,
  opts: { jsonLd?: boolean; noindex?: boolean } = {},
): string {
  const title = escapeHtml(meta.title);
  const desc = escapeHtml(meta.description);
  const img = escapeHtml(absoluteUrl(meta.image));
  const alt = escapeHtml(meta.imageAlt || DEFAULT_IMAGE_ALT);
  const canonical = escapeHtml(url);
  const lines = [
    `<title>${title}</title>`,
    `<meta name="description" content="${desc}" />`,
    opts.noindex
      ? `<meta name="robots" content="noindex" />`
      : `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${desc}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Chase Continental" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${alt}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${desc}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    `<meta name="twitter:image:alt" content="${alt}" />`,
  ];
  if (opts.jsonLd) {
    // "<" is escaped so the JSON can never close the script element early.
    const json = JSON.stringify(organizationJsonLd()).replace(/</g, "\\u003c");
    lines.push(`<script type="application/ld+json">${json}</script>`);
  }
  return lines.map((l) => `    ${l}`).join("\n");
}

// Tags the edge function owns. Whatever the HTML already carries (index.html
// defaults, Helmet output captured by the prerender) is removed first, so each
// page ends up with exactly one of each.
const STRIP_PATTERNS: RegExp[] = [
  /<title\b[^>]*>[\s\S]*?<\/title>\s*/gi,
  /<meta\s+[^>]*name=["']description["'][^>]*>\s*/gi,
  /<link\s+[^>]*rel=["']canonical["'][^>]*>\s*/gi,
  /<meta\s+[^>]*property=["']og:[^"']+["'][^>]*>\s*/gi,
  /<meta\s+[^>]*name=["']twitter:[^"']+["'][^>]*>\s*/gi,
  /<meta\s+[^>]*name=["']robots["'][^>]*>\s*/gi,
  /<script\s+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>\s*/gi,
];

export function rewriteHtml(html: string, metaBlock: string): string {
  const end = html.search(/<\/head>/i);
  if (end === -1) return html;
  // Only the <head> is rewritten; page content stays exactly as rendered.
  let head = html.slice(0, end);
  for (const re of STRIP_PATTERNS) head = head.replace(re, "");
  return `${head}${metaBlock}\n  ${html.slice(end)}`;
}

export default async function handler(
  request: Request,
  context: Context,
): Promise<Response | void> {
  const url = new URL(request.url);

  // Only touch HTML document requests. Asset requests with extensions bypass
  // (favicons, /og-image.png, /email/*, /brand/*, /site.webmanifest).
  if (/\.[a-zA-Z0-9]+$/.test(url.pathname)) return;

  const response = await context.next();
  // Redirects (e.g. the retired case-study URLs) and errors pass through.
  if (response.status !== 200) return response;
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) return response;

  const [{ meta, known }, html] = await Promise.all([
    resolveMeta(url.pathname),
    response.text(),
  ]);

  const normalized = url.pathname.replace(/\/+$/, "") || "/";
  const canonicalPath = meta.canonicalPath || url.pathname;
  const metaBlock = buildMetaBlock(meta, `${SITE_ORIGIN}${canonicalPath}`, {
    jsonLd: normalized === "/",
    noindex: !known,
  });
  const rewritten = rewriteHtml(html, metaBlock);

  const headers = new Headers(response.headers);
  headers.set("content-type", "text/html; charset=utf-8");
  headers.set("cache-control", "public, max-age=0, must-revalidate");
  headers.delete("content-length");

  // A path that matches no route gets a real 404 (the SPA still renders the
  // branded NotFound page from the same HTML), so crawlers drop it instead of
  // indexing a copy of the homepage.
  return new Response(rewritten, {
    status: known ? response.status : 404,
    statusText: known ? response.statusText : "Not Found",
    headers,
  });
}

export const config = { path: "/*" };
