// Builds Chase Continental icons + og-image from the cc_* SVG marks.
// usage: node scripts/brand/make-cc-assets.mjs <dir with cc_*.svg> <outDir>
//        python3 scripts/brand/make-icons.py <outDir>
// then copy favicon*, apple-touch-icon, icon-192/512, og-image into public/
// and logo-square-400.png into public/brand/.
// Renders with Chrome (Playwright) at full size; small sizes are downscaled
// afterwards with Pillow (see make-icons.py) so edges stay crisp.
import { readFile, mkdir } from "node:fs/promises";
import path from "node:path";

// Playwright is not a project dependency: point PLAYWRIGHT_MODULE at any install
// (e.g. the global one) or run `npm i -D playwright` first.
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");

const [src, out] = process.argv.slice(2);
await mkdir(out, { recursive: true });
const INK = "#0A111F";
const svg = async (f) => (await readFile(path.join(src, f), "utf8")).replace(/<title>.*?<\/title>/, "");
const markWhite = await svg("cc_mark_white.svg"); // viewBox 137.89 x 100
const lockupWhite = await svg("cc_lockup_horizontal_white.svg"); // 1347 x 400

const sized = (s, w) => s.replace(/width="[^"]*" height="[^"]*"/, `width="${w}" height="${(w * 100) / 137.89}"`);

// Square icon: ink field, white mark at `frac` of the width, optically centred.
const iconHtml = (size, frac) => `<!doctype html><html><body style="margin:0">
<div style="width:${size}px;height:${size}px;background:${INK};display:flex;align-items:center;justify-content:center">
${sized(markWhite, Math.round(size * frac))}</div></body></html>`;

const ogHtml = `<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Plus+Jakarta+Sans:wght@700;800&display=block" rel="stylesheet">
<style>
  body{margin:0}
  .c{position:relative;width:1200px;height:630px;background:${INK};overflow:hidden;font-family:Inter,sans-serif}
  .rings{position:absolute;right:-170px;top:50%;transform:translateY(-50%);opacity:.07}
  .lock{position:absolute;left:80px;top:150px}
  .lock svg{width:640px;height:auto;display:block}
  h1{position:absolute;left:84px;top:370px;margin:0;font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:64px;letter-spacing:-.025em;color:#fff;line-height:1.08}
  h1 span{color:#10B77F}
  .rule{position:absolute;left:84px;bottom:74px;width:40px;height:2px;background:#10B77F}
  .url{position:absolute;left:140px;bottom:62px;font-size:24px;color:#C9CFD8;font-weight:500}
  .ms{position:absolute;right:80px;bottom:66px;font-size:15px;letter-spacing:.16em;text-transform:uppercase;color:#8A94A3}
</style></head><body><div class="c">
  <div class="rings">${sized(markWhite, 760)}</div>
  <div class="lock">${lockupWhite}</div>
  <h1>Where AI becomes <span>operational.</span></h1>
  <div class="rule"></div><div class="url">chasecontinental.com</div>
  <div class="ms">Microsoft for Startups member</div>
</div></body></html>`;

const browser = await chromium.launch({ args: ["--no-sandbox"] });
async function render(html, w, h, file) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await p.setContent(html, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(out, file), clip: { x: 0, y: 0, width: w, height: h } });
  await p.close();
}
// Masters (downscaled later): tight mark for tiny favicons, safe-zone mark for app icons.
await render(iconHtml(512, 0.86), 512, 512, "master-favicon-512.png");
await render(iconHtml(512, 0.62), 512, 512, "icon-512.png");
await render(iconHtml(400, 0.62), 400, 400, "logo-square-400.png");
await render(ogHtml, 1200, 630, "og-image.png");
await browser.close();
console.log("rendered");
