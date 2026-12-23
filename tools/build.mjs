#!/usr/bin/env node
// Renders the generated blocks of the static site from content/projects.json
// (hand-curated) and docs/data/github.json (synced). Only text between
// <!-- gen:NAME --> and <!-- /gen:NAME --> markers and elements carrying
// data-gh attributes is replaced; everything else is hand-written HTML.
//   node tools/build.mjs            write pages
//   node tools/build.mjs --dry-run  list pages that would change
//   node tools/build.mjs --check    exit 1 if pages are out of date (CI)
import { readFile, writeFile } from "node:fs/promises";
import { dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] ? args[i + 1] : d; };
const DRY = args.includes("--dry-run"), CHECK = args.includes("--check");
const DATA = resolve(root, opt("--data", "docs/data/github.json"));

const PAGES = ["docs/index.html", "docs/brief/index.html", "docs/404.html",
  ...["talentgraph", "veridian", "flowrescue-ai", "apex-engine", "terranexus-ai", "liwalink-nexus"].map(s => `docs/projects/${s}/index.html`)];

export const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const day = iso => { const d = new Date(iso); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const month = iso => { const d = new Date(iso); return `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const core = tag => (String(tag).match(/^v?\d+(\.\d+)*/) || [tag])[0];
const pad = n => String(n).padStart(2, "0");
const KIND = { measured: "Measured", recorded: "Recorded", synthetic: "Synthetic", simulated: "Simulated", planned: "Planned" };

export const ICON = {
  ne: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4.5 11.5 11.5 4.5M5.5 4.5h6v6"/></svg>',
  right: '<svg class="arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
  lock: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/></svg>',
};

/** GitHub-derived facts for a project, or null when not synced. */
export function gh(p, data) {
  if (!p.github?.sync) return null;
  const r = data.repos?.[p.github.repo];
  if (!r) return null;
  if (r.release) return { label: core(r.release.tag), full: r.release.tag, when: day(r.release.published), url: r.release.url, kind: "release", stale: !!r.stale };
  if (r.pushed) return { label: `Updated ${month(r.pushed)}`, full: null, when: day(r.pushed), url: r.url, kind: "push", stale: !!r.stale };
  return null;
}

const prov = k => `<span class="prov" data-k="${esc(k)}">${KIND[k] || esc(k)}</span>`;
const ghSpan = (p, info, field = "label") => info ? `<span data-gh="${esc(p.github.repo)}" data-gh-field="${field}"${info.full && field === "label" ? ` title="${esc(info.full)}"` : ""}>${esc(info[field])}</span>` : "";
const rel = (base, href) => /^https?:/.test(href) ? href : base + href;
const ext = href => /^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "";
const newTab = href => /^https?:/.test(href) ? '<span class="sr-only"> (opens in new tab)</span>' : "";

function flagshipRows(c, data) {
  return c.projects.filter(p => p.tier === "flagship").sort((a, b) => a.weight - b.weight).map((p, i) => {
    const info = gh(p, data), e = p.evidence[0];
    const links = [
      p.links.case && `<a class="btn btn-primary" href="./${p.links.case}">Read the case study ${ICON.right}</a>`,
      p.links.demo && `<a class="link-arrow" href="${p.links.demo}"${ext(p.links.demo)}>Live demo${newTab(p.links.demo)} ${ICON.ne}</a>`,
      p.links.code && `<a class="link-arrow" href="${p.links.code}"${ext(p.links.code)}>Source${newTab(p.links.code)} ${ICON.ne}</a>`,
      p.visibility === "private" && `<span class="fx-priv mono">${ICON.lock} Private repository · sanitised case study</span>`,
    ].filter(Boolean).join("\n      ");
    return `<li class="fx" data-w="${p.weight}" data-slide="${i}" style="--c:var(--${p.accent})">
  <details class="fx-d" name="flagship">
    <summary class="fx-sum">
      <span class="fx-n mono">${pad(i + 1)}</span>
      <span class="fx-name">${esc(p.name)}</span>
      <span class="fx-disc">${esc(p.discipline)}</span>
      <span class="fx-key"><b>${esc(e.v)}</b>${prov(e.k)}</span>
      <span class="fx-ver mono">${info ? ghSpan(p, info) : p.visibility === "private" ? "Private" : ""}</span>
      <span class="fx-tog" aria-hidden="true"></span>
    </summary>
    <div class="fx-body">
      <p class="fx-line">${esc(p.oneLine)}</p>
      <dl class="fx-ev">${p.evidence.map(x => `<div><dt><b>${esc(x.v)}</b>${prov(x.k)}</dt><dd>${esc(x.l)}</dd></div>`).join("")}</dl>
      <p class="fx-stack mono">${p.stack.map(esc).join(" · ")}</p>
      <p class="fx-links">
      ${links}
      </p>
    </div>
  </details>
</li>`;
  }).join("\n");
}

// FlowRescue has no public screenshot: draw its measured approval-race test instead.
function lockDiagram() {
  const lanes = [0, 1, 2, 3].map(i => {
    const y = 80 + i * 56, win = i === 1;
    return `<path class="lane${win ? " win" : ""}" d="M60 ${y} H300 C350 ${y} 360 200 410 200"/><text x="60" y="${y - 10}">APPROVER ${"ABCD"[i]}</text><circle class="pkt" r="5" cx="60" cy="${y}" style="--dx:230px"/>` +
      `<text x="640" y="${y + 4}" class="${win ? "ok-t" : ""}">${win ? "200  plan activated" : "409  conflict, stale lock"}</text><rect class="${win ? "ok" : "no"}" x="620" y="${y - 6}" width="10" height="10" rx="2"/><path class="lane${win ? " win" : ""}" d="M520 200 C560 200 570 ${y} 615 ${y}"/>`;
  }).join("");
  return `<svg class="dg" viewBox="0 0 880 550" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><text x="60" y="34">FLOWRESCUE AI · CONCURRENT APPROVAL TEST · MEASURED ON POSTGRESQL 16</text>${lanes}<rect class="lock" x="410" y="160" width="110" height="80" rx="8"/><text x="432" y="196">SELECT …</text><text x="432" y="214">FOR UPDATE</text><text class="big" x="60" y="372">One wins. Three are refused.</text><text x="60" y="400">1 × 200 · 3 × 409 Conflict · stale lock versions rejected</text></svg>`;
}

function reelSlides(c) {
  return c.projects.filter(p => p.tier === "flagship").sort((a, b) => a.weight - b.weight).map((p, i) => {
    const media = p.poster
      ? `<img ${i === 0 ? `src="./${p.poster.src}" srcset="./${p.poster.srcSmall} 800w, ./${p.poster.src} 1440w" fetchpriority="high"` : `data-src="./${p.poster.src}" data-srcset="./${p.poster.srcSmall} 800w, ./${p.poster.src} 1440w"`} sizes="(min-width: 1000px) 56vw, 100vw" width="${p.poster.w}" height="${p.poster.h}" alt="${esc(p.poster.alt)}" decoding="async">`
      : `<div class="reel-diagram" role="img" aria-label="${esc(p.name)} has no public screenshot. Diagram of its measured concurrency test: four approval requests race for one schedule lock; exactly one succeeds with 200 and three receive 409 Conflict.">${lockDiagram()}</div>`;
    const film = p.film && p.film.status === "published" && p.film.src ? ` data-film="${esc(p.film.src)}"${p.film.captions ? ` data-captions="${esc(p.film.captions)}"` : ""}` : "";
    return `<figure class="slide${i === 0 ? " on" : ""}" data-slide="${i}" style="--c:var(--${p.accent})"${film}${i ? ' aria-hidden="true"' : ""}>
  ${media}
  <figcaption class="slate"><span class="mono">${pad(i + 1)} / 04</span><span class="slate-name">${esc(p.name)}</span><span class="mono slate-ctx">${esc(p.poster?.kind || "Diagram of a measured test · synthetic data")}</span></figcaption>
</figure>`;
  }).join("\n");
}

function reelTabs(c) {
  return c.projects.filter(p => p.tier === "flagship").sort((a, b) => a.weight - b.weight).map((p, i) =>
    `<button class="reel-tab" type="button" data-slide="${i}" aria-pressed="${i === 0}" style="--c:var(--${p.accent})"><span class="mono">${pad(i + 1)}</span> ${esc(p.name)}<span class="reel-bar" aria-hidden="true"></span></button>`).join("");
}

function explorerRows(c, data) {
  const label = Object.fromEntries(c.filters.map(f => [f.id, f.label]));
  return c.projects.map((p, i) => {
    const info = gh(p, data);
    const main = p.links.case || p.links.demo || p.links.code;
    const name = main ? `<a href="${rel("./", main)}"${ext(main)}>${esc(p.name)}${newTab(main)}</a>` : esc(p.name);
    const links = [
      p.links.case && `<a href="./${p.links.case}">Case study</a>`,
      p.links.demo && `<a href="${p.links.demo}"${ext(p.links.demo)}>Demo${newTab(p.links.demo)}</a>`,
      p.links.code && `<a href="${p.links.code}"${ext(p.links.code)}>Code${newTab(p.links.code)}</a>`,
      p.visibility === "private" && `<span class="xr-lock">${ICON.lock}Private repo</span>`,
    ].filter(Boolean).join("");
    const search = [p.name, p.discipline, p.oneLine, p.context, ...p.stack, ...p.filters.map(f => label[f])].join(" ").toLowerCase();
    return `<li class="xr" data-slug="${esc(p.slug)}" data-name="${esc(p.name)}" data-tier="${p.tier}" data-filters="${p.filters.join(" ")}" data-search="${esc(search)}" style="--c:var(--${p.accent || "ink-3"})">
  <span class="xr-n mono">${pad(i + 1)}</span>
  <div class="xr-main">
    <h3 class="xr-name">${name}${p.tier === "flagship" ? '<span class="xr-flag mono">Flagship</span>' : ""}</h3>
    <p class="xr-line">${esc(p.oneLine)}</p>
  </div>
  <p class="xr-meta"><span>${esc(p.discipline)}</span><span class="mono">${esc(p.year)} · ${esc(p.context)}${info ? " · " + ghSpan(p, info) : ""}</span></p>
  <p class="xr-tags mono">${p.filters.map(f => `<span>${esc(label[f])}</span>`).join("")}</p>
  <p class="xr-links mono">${links}</p>
</li>`;
  }).join("\n");
}

function filterChips(c) {
  return [`<button class="chip" type="button" data-filter="all" aria-pressed="true">All <span class="mono">${c.projects.length}</span></button>`,
    ...c.filters.map(f => `<button class="chip" type="button" data-filter="${f.id}" aria-pressed="false">${esc(f.label)} <span class="mono">${c.projects.filter(p => p.filters.includes(f.id)).length}</span></button>`)].join("");
}

function archive(c) {
  return c.archive.filter(a => a.published).map(a => `<li class="ar rv">
  <p class="ar-year serif">${esc(a.year)}</p>
  <p class="ar-kind mono">${esc(a.kind)}</p>
  <h3 class="ar-title">${esc(a.title)}</h3>
  <p class="ar-text">${esc(a.text)}</p>
  ${a.code ? `<pre class="ar-code" tabindex="0"><code>${esc(a.code)}</code></pre>` : ""}
  <p class="ar-links mono">${a.links.map(l => `<a href="${rel("./", l.h)}"${ext(l.h)}>${esc(l.l)}${newTab(l.h)}</a>`).join("")}</p>
</li>`).join("\n");
}

function latest(c, data) {
  const items = c.projects.filter(p => p.tier !== "explorer").map(p => ({ p, r: data.repos?.[p.github?.repo]?.release })).filter(x => x.p.github?.sync && x.r)
    .sort((a, b) => b.r.published.localeCompare(a.r.published));
  if (!items.length) return "";
  const { p, r } = items[0];
  return `<a href="${esc(r.url)}" target="_blank" rel="noopener"><span data-gh="${esc(p.github.repo)}" data-gh-field="latest">${esc(p.name)} ${esc(core(r.tag))}</span><span class="sr-only"> release notes (opens in new tab)</span></a> <span class="muted">· ${esc(day(r.published))}</span>`;
}

function palette(c) {
  const items = [
    { g: "Sections", t: "Selected work", h: "#work" }, { g: "Sections", t: "Project explorer", h: "#explore" },
    { g: "Sections", t: "Capabilities & lab", h: "#lab" }, { g: "Sections", t: "Workbench archive", h: "#archive" },
    { g: "Sections", t: "About & contact", h: "#contact" }, { g: "Sections", t: "60-second brief", s: "for recruiters", h: "brief/" },
    ...c.projects.filter(p => p.links.case).map(p => ({ g: "Case studies", t: p.name, s: p.discipline, h: p.links.case, k: "case" })),
    ...c.projects.filter(p => p.links.demo).map(p => ({ g: "Live demos", t: p.name + " demo", h: p.links.demo, x: 1 })),
    ...c.projects.filter(p => p.links.code).map(p => ({ g: "Source code", t: p.name, s: "GitHub", h: p.links.code, x: 1 })),
    { g: "Elsewhere", t: "GitHub profile", h: "https://github.com/MohammedZaidO", x: 1 },
    { g: "Elsewhere", t: "LinkedIn", h: "https://www.linkedin.com/in/mohammedzaidmz/", x: 1 },
    { g: "Actions", t: "Switch light / dark theme", a: "theme" },
  ];
  return `<script type="application/json" id="palette-data">${JSON.stringify(items).replace(/</g, "\\u003c")}</script>`;
}

function briefProjects(c, data) {
  return c.projects.filter(p => p.tier === "flagship" || p.tier === "featured").sort((a, b) => (a.weight || 9) - (b.weight || 9)).map(p => {
    const info = gh(p, data), e = p.evidence[0];
    return `<li><h3><a href="../${p.links.case}">${esc(p.name)}</a> <span class="mono muted">${esc(p.discipline)}${info ? " · " + ghSpan(p, info) : p.visibility === "private" ? " · private repo" : ""}</span></h3><p>${esc(p.oneLine)}</p><p class="brief-ev"><b>${esc(e.v)}</b> ${esc(e.l)} ${prov(e.k)}</p></li>`;
  }).join("\n");
}

const BLOCKS = { flagships: flagshipRows, reel: (c) => reelSlides(c), "reel-tabs": (c) => reelTabs(c), explorer: explorerRows, chips: (c) => filterChips(c), archive: (c) => archive(c), latest, palette: (c) => palette(c), "brief-projects": briefProjects };

export function render(html, c, data) {
  html = html.replace(/(<!-- gen:([a-z-]+) -->)[\s\S]*?(<!-- \/gen:\2 -->)/g, (m, open, name, close) => {
    const fn = BLOCKS[name];
    if (!fn) throw new Error("unknown block " + name);
    return `${open}\n${fn(c, data)}\n${close}`;
  });
  // standalone slots in case studies: <span data-gh="Repo" data-gh-field="label|when">…</span>
  return html.replace(/<span data-gh="([^"]+)" data-gh-field="(label|when|latest)"([^>]*)>[^<]*<\/span>/g, (m, repo, field, rest) => {
    const p = c.projects.find(x => x.github?.repo === repo);
    const info = p && gh(p, data);
    if (!info) return m;
    const text = field === "latest" ? `${p.name} ${info.label}` : info[field];
    const title = field === "label" && info.full ? ` title="${esc(info.full)}"` : "";
    return `<span data-gh="${repo}" data-gh-field="${field}"${title}>${esc(text)}</span>`;
  });
}

async function main() {
  const c = JSON.parse(await readFile(resolve(root, "content/projects.json"), "utf8"));
  let data = { repos: {} };
  try { data = JSON.parse(await readFile(DATA, "utf8")); } catch { console.log("No GitHub snapshot found; rendering curated content only."); }
  const changed = [];
  for (const rp of PAGES) {
    const file = resolve(root, rp);
    let src; try { src = await readFile(file, "utf8"); } catch { continue; }
    const out = render(src, c, data);
    if (out !== src) { changed.push(relative(root, file)); if (!DRY && !CHECK) await writeFile(file, out); }
  }
  const msg = changed.length ? `${DRY || CHECK ? "Would update" : "Updated"} ${changed.length} page(s): ${changed.join(", ")}` : "All pages are up to date.";
  console.log(msg);
  if (CHECK && changed.length) process.exit(1);
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(e => { console.error(e.message); process.exit(1); });
