// Builds public/og-image.png (1200x630 link-preview card) from the site logo.
// usage: node scripts/brand/make-og-image.mjs [logo.png] [out.png]
// defaults: public/static/images/cc-logo-mark.png and public/og-image.png
// Playwright is not a project dependency: point PLAYWRIGHT_MODULE at any install
// (e.g. the global one) or run `npm i -D playwright` first. Needs network for
// the Google Fonts (Plus Jakarta Sans, Inter).
import { readFile } from "node:fs/promises";

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || "playwright");

const [logo = "public/static/images/cc-logo-mark.png", out = "public/og-image.png"] =
  process.argv.slice(2);
const logoUri = `data:image/png;base64,${(await readFile(logo)).toString("base64")}`;

// Light card: the logo is a dark glossy mark, so it needs a light ground.
const html = `<!doctype html><html><head>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500&family=Plus+Jakarta+Sans:wght@700;800&display=block" rel="stylesheet">
<style>
  body{margin:0}
  .c{position:relative;width:1200px;height:630px;background:#F6F7F9;overflow:hidden;font-family:Inter,sans-serif;color:#0A111F}
  .bar{position:absolute;left:0;top:0;bottom:0;width:14px;background:#0A111F}
  .lock{position:absolute;left:84px;top:118px;display:flex;align-items:center;gap:22px}
  /* the logo PNG has transparent padding: show only the mark's bounding box
     (160,257)-(860,776) of 1024, scaled so the mark is 112px tall */
  .mark{position:relative;width:151px;height:112px;overflow:hidden;flex:none}
  .mark img{position:absolute;width:221px;height:221px;left:-34.5px;top:-55.5px}
  .lock span{font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:52px;letter-spacing:-.02em}
  h1{position:absolute;left:84px;top:330px;margin:0;font-family:'Plus Jakarta Sans',sans-serif;font-weight:800;font-size:66px;letter-spacing:-.03em;line-height:1.08}
  h1 span{color:#0A7F59}
  .rule{position:absolute;left:84px;bottom:74px;width:40px;height:3px;background:#10B77F}
  .url{position:absolute;left:140px;bottom:61px;font-size:24px;font-weight:500;color:#0A111F}
  .ms{position:absolute;right:80px;bottom:66px;font-size:15px;letter-spacing:.16em;text-transform:uppercase;color:#566173}
</style></head><body><div class="c">
  <div class="bar"></div>
  <div class="lock"><div class="mark"><img src="${logoUri}" alt=""></div><span>Chase Continental</span></div>
  <h1>Where AI becomes <span>operational.</span></h1>
  <div class="rule"></div><div class="url">chasecontinental.com</div>
  <div class="ms">Microsoft for Startups member</div>
</div></body></html>`;

const browser = await chromium.launch({ args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();
console.log("wrote", out);
