// Static audit of docs/: anchors, cross-page links, local assets, metadata, sitemap.
// Usage: node tests/static-check.mjs [--external]   (--external also requests every outbound URL)
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const docs = path.join(root, "docs");
const BASE = "https://mohammedzaido.github.io/MyPortfolio/";
const errors = [];
const fail = m => errors.push(m);

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await walk(p)); else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}
const exists = async p => { try { await stat(p); return true; } catch { return false; } };
const attrs = (html, tag, attr) => [...html.matchAll(new RegExp(`<${tag}\\b[^>]*?\\s${attr}="([^"]*)"`, "gi"))].map(m => m[1]);

const pages = await walk(docs);
const ids = new Map();
for (const p of pages) ids.set(p, new Set([...(await readFile(p, "utf8")).matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));

const external = new Set();
let linkCount = 0, assetCount = 0;
for (const p of pages) {
  const html = await readFile(p, "utf8");
  const rel = path.relative(docs, p);
  const dup = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]).filter((v, i, a) => a.indexOf(v) !== i);
  if (dup.length) fail(`${rel}: duplicate ids ${[...new Set(dup)].join(", ")}`);
  const proto = rel.startsWith("concepts/"); // noindex review prototypes: no canonical or social cards
  for (const need of ["<title>", 'name="description"', 'rel="canonical"', 'property="og:image"', 'name="twitter:card"', '<html lang="en"', 'name="viewport"'].filter(n => !proto || !/canonical|og:image|twitter/.test(n))) if (!html.includes(need)) fail(`${rel}: missing ${need}`);
  if (!/<h1[\s>]/.test(html)) fail(`${rel}: missing <h1>`);
  if (!html.includes('<main id="main"')) fail(`${rel}: missing <main id="main">`);
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) { if (!/\salt="/.test(m[0])) fail(`${rel}: <img> without alt`); if (!/\swidth="/.test(m[0]) || !/\sheight="/.test(m[0])) fail(`${rel}: <img> without width/height`); }
  for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) if (!/rel="[^"]*noopener/.test(m[0])) fail(`${rel}: target=_blank without rel=noopener`);
  const og = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  if (og?.startsWith(BASE) && !await exists(path.join(docs, og.slice(BASE.length)))) fail(`${rel}: og:image file missing ${og}`);

  for (const href of attrs(html, "a", "href")) {
    linkCount++;
    if (/^(https?:)?\/\//.test(href)) { external.add(href); continue; }
    if (/^(mailto|tel):/.test(href)) continue;
    const [target, hash] = href.split("#");
    let file = p;
    if (target) {
      file = target.startsWith("/MyPortfolio/") ? path.join(docs, target.slice(13)) : path.resolve(path.dirname(p), target);
      if (!path.extname(file)) file = path.join(file, "index.html");
      if (!await exists(file)) { fail(`${rel}: broken link ${href}`); continue; }
    }
    if (hash && !ids.get(file)?.has(hash)) fail(`${rel}: missing anchor ${href}`);
  }
  for (const m of html.matchAll(/"evidence": "(https?:[^"]+)"/g)) external.add(m[1]);
  const assets = [...attrs(html, "img", "src"), ...attrs(html, "script", "src"), ...attrs(html, "link", "href"), ...attrs(html, "button", "data-lightbox"),
    ...attrs(html, "img", "srcset").flatMap(s => s.split(",").map(x => x.trim().split(/\s+/)[0]))];
  for (const a of assets) {
    if (/^(https?:)?\/\//.test(a)) { if (!a.startsWith(BASE)) external.add(a); continue; }
    assetCount++;
    const file = a.startsWith("/MyPortfolio/") ? path.join(docs, a.slice(13)) : path.resolve(path.dirname(p), a);
    if (!await exists(file)) fail(`${rel}: missing asset ${a}`);
  }
}

const sitemap = await readFile(path.join(docs, "sitemap.xml"), "utf8");
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
for (const loc of locs) if (!loc.startsWith(BASE) || !await exists(path.join(docs, loc.slice(BASE.length), "index.html"))) fail(`sitemap: ${loc} has no page`);
for (const p of pages) { const rel = path.relative(docs, p).replace(/index\.html$/, ""); if (!rel.endsWith("404.html") && !rel.startsWith("concepts/") && !locs.includes(BASE + rel)) fail(`sitemap: missing ${rel || "/"}`); }
if (!(await readFile(path.join(docs, "robots.txt"), "utf8")).includes(`Sitemap: ${BASE}sitemap.xml`)) fail("robots.txt: missing sitemap line");
for (const legacy of ["index.html", "style.css"]) if (!await exists(path.join(root, legacy))) fail(`legacy site file missing: ${legacy}`);

if (process.argv.includes("--external")) {
  const ua = { "User-Agent": "Mozilla/5.0 (portfolio link check)" };
  await Promise.all([...external].map(async u => {
    const url = u.startsWith("//") ? "https:" + u : u;
    try {
      let r = await fetch(url, { method: "HEAD", redirect: "follow", headers: ua, signal: AbortSignal.timeout(20000) });
      if (r.status >= 400) r = await fetch(url, { redirect: "follow", headers: ua, signal: AbortSignal.timeout(20000) });
      // LinkedIn answers bots with 999; treat as reachable-but-gated rather than broken.
      if (r.status >= 400 && !(url.includes("linkedin.com") && r.status === 999)) fail(`external ${r.status}: ${url}`);
      else console.log(`  ${r.status} ${url}`);
    } catch (e) { fail(`external error: ${url} (${e.message})`); }
  }));
}

// Restricted review media must never be tracked: no video/caption files and nothing under docs/media/.
{
  const { execFileSync } = await import("node:child_process");
  let tracked = [];
  try { tracked = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8" }).split("\0").filter(Boolean); } catch {}
  for (const f of tracked) if (/^docs\/media\//.test(f) || /\.(mp4|webm|mov|m4v|mkv|vtt|srt)$/i.test(f)) fail(`restricted media tracked in git: ${f}`);
}

console.log(`${pages.length} pages · ${linkCount} links · ${assetCount} local assets · ${external.size} external URLs · ${locs.length} sitemap entries`);
if (errors.length) { console.error("FAIL\n- " + errors.join("\n- ")); process.exit(1); }
console.log("PASS");
