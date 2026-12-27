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

const shotImg = (name, eager) => `<img src="./assets/shots/${name}-1440.webp" srcset="./assets/shots/${name}-800.webp 800w, ./assets/shots/${name}-1440.webp 1440w" sizes="(min-width: 1000px) 50vw, 100vw" width="1440" height="1000" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;

// FlowRescue's approval race replays its measured PostgreSQL test (1 × 200, 3 × 409); it is not live traffic.
const RACE = `<div class="race">${[1.25, 0.9, 1.4, 1.1].map((d, i) => `<div class="lane${i === 1 ? " win" : ""}" style="--d:${d}s"><span class="mono">approve #${i + 1}</span><i></i><b class="mono">${i === 1 ? "200 OK" : "409"}</b></div>`).join("")}<p class="race-cap mono">Replay of a measured test</p></div>`;

/** Flagship gallery: one card per flagship, each with its own media treatment. */
function flagshipRows(c, data) {
  return c.projects.filter(p => p.tier === "flagship").sort((a, b) => a.weight - b.weight).map((p, i) => {
    const info = gh(p, data), cd = p.card || {}, e = p.evidence[cd.key || 0];
    const media = cd.media === "race" ? RACE : shotImg(cd.media || p.slug, false);
    const ver = info ? ghSpan(p, info) : p.visibility === "private" ? "Private" : esc(p.year);
    const priv = p.visibility === "private" ? `<span class="fg-priv mono">${ICON.lock} Private repo · sanitised case study</span>` : "";
    return `<div role="listitem" class="fg-cell"><article class="fg-card fg-${esc(p.accent)}" data-slug="${esc(p.slug)}" style="--c:var(--${esc(p.accent)})">
  <div class="fg-media" aria-hidden="true">${media}<span class="fg-chip glass mono">${esc(cd.chip || p.discipline)}</span></div>
  <div class="fg-info">
    <p class="fg-meta mono"><span>${pad(i + 1)}</span><span>${esc(p.discipline)}</span><span>${ver}</span></p>
    <h3 class="fg-name"><a href="./${p.links.case}">${esc(p.name)}</a>${ICON.right.replace('class="arrow"', 'class="fg-arrow"')}</h3>
    <p class="fg-line">${esc(p.oneLine)}</p>
    <p class="fg-key"><b>${esc(e.v)}</b><span>${esc(cd.unit || e.l)}</span>${prov(e.k)}</p>
    ${priv}
  </div>
</article></div>`;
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
      ? `<img ${i === 0 ? `src="./${p.poster.src}" srcset="./${p.poster.srcSmall} 800w, ./${p.poster.src} 1440w" loading="lazy"` : `data-src="./${p.poster.src}" data-srcset="./${p.poster.srcSmall} 800w, ./${p.poster.src} 1440w"`} sizes="(min-width: 1000px) 56vw, 100vw" width="${p.poster.w}" height="${p.poster.h}" alt="${esc(p.poster.alt)}" decoding="async">`
      : `<div class="reel-diagram" role="img" aria-label="${esc(p.name)} has no public screenshot. Diagram of its measured concurrency test: four approval requests race for one schedule lock; exactly one succeeds with 200 and three receive 409 Conflict.">${lockDiagram()}</div>`;
    const film = p.film && p.film.status === "published" && p.film.src ? ` data-film="${esc(p.film.src)}"${p.film.captions ? ` data-captions="${esc(p.film.captions)}"` : ""}` : "";
    return `<figure class="slide${i === 0 ? " on" : ""}" data-slide="${i}" data-slug="${esc(p.slug)}" style="--c:var(--${p.accent})"${film}${i ? ' aria-hidden="true"' : ""}>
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
    { g: "Sections", t: "Home", h: "#top" }, { g: "Sections", t: "Selected work", h: "#work" },
    { g: "Sections", t: "About · journey", h: "#about" },
    { g: "Sections", t: "Integrity lab", s: "APEX Engine", h: "#p-apex-engine" }, { g: "Sections", t: "Contact", h: "#contact" }, { g: "Sections", t: "60-second brief", s: "for recruiters", h: "brief/" },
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


/** Career facts for the contact chapter (content/career.json); unpublished entries never render. */
function career(c, data, k) {
  if (!k) return "";
  const pub = a => (a || []).filter(x => x.published);
  const cv = k.resume?.published && /^assets\/[\w./-]+\.pdf$/.test(k.resume.href || "") ? k.resume.href : null;
  const email = k.email?.published && /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(k.email.address || "") ? k.email.address : null;
  const row = (dt, items) => items.length ? `<div><dt class="mono">${dt}</dt>${items.join("")}</div>` : "";
  return [
    row("Education", pub(k.education).map(e => `<dd><b>${esc(e.title)}</b>${e.org ? ` — ${esc(e.org)}` : ""} <span class="muted">(${esc(e.status)})</span></dd>`)),
    row("Experience", pub(k.experience).map(e => `<dd><b>${esc(e.title)}</b>${e.org ? ` — ${esc(e.org)}` : ""}${e.period ? ` <span class="muted">(${esc(e.period)})</span>` : ""}${e.text ? `. ${esc(e.text)}` : ""}</dd>`)),
    row("Teamwork", pub(k.teamwork).map(e => `<dd><b>${esc(e.title)}</b> — ${esc(e.org)}. ${esc(e.text)}</dd>`)),
    row("Open to", [`<dd>${k.openTo.map(esc).join(" · ")}</dd>`]),
    row("Based in", [`<dd>${esc(k.location)} · <time id="dubai-time">GMT+4</time></dd>`]),
    row("Email", email ? [`<dd><a href="mailto:${esc(email)}">${esc(email)}</a></dd>`] : []),
    row("Resume", [cv
      ? `<dd><a href="./brief/">60-second brief</a> · <a class="cv-download" href="./${esc(cv)}" download>${esc(k.resume.label || "Download CV (PDF)")}</a></dd>`
      : `<dd><a href="./brief/">60-second brief</a> <span class="muted">· full CV on request</span></dd>`]),
  ].filter(Boolean).join("\n");
}


/* ---- 7.0 home: exhibition rows, each with its own composition ---- */
const DIM = { "tg22-lineage": [1440, 1100], "tg22-overview": [1440, 1100], "veridian-gateway": [1440, 1052], "apex-terminal": [1440, 900], "terra-hardware": [1440, 810], "terra-vision": [1440, 810], "liwa-discover": [1440, 900] };
const HI = new Set(["terra-hardware", "terra-vision"]);
const pic = (name, alt, sizes, eager) => { const [w, h] = DIM[name]; return `<img src="./assets/shots/${name}-1440.webp" srcset="./assets/shots/${name}-800.webp 800w, ./assets/shots/${name}-1440.webp 1440w${HI.has(name) ? `, ./assets/shots/${name}-1920.webp 1920w` : ""}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`; };
const zoom = (p, inner) => `<button type="button" class="ex-zoom" disabled data-open="d-${p.slug}" aria-haspopup="dialog" aria-label="Expand ${esc(p.name)} details">${inner}</button>`;
const VD_SVG = `<svg class="ex-draw" viewBox="0 0 520 300" role="img" aria-label="Request path: an agent's tool call passes policy, payload-bound approval and a signature before reaching the business API; every step is appended to an audit chain."><g class="dl" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect pathLength="1" x="12" y="118" width="88" height="56" rx="8"/><path pathLength="1" d="M100 146h40"/><rect pathLength="1" x="140" y="96" width="250" height="100" rx="10"/><path pathLength="1" d="M168 146h44m40 0h44"/><circle pathLength="1" cx="232" cy="146" r="20"/><circle pathLength="1" cx="316" cy="146" r="20"/><path pathLength="1" d="M390 146h40"/><rect pathLength="1" x="430" y="118" width="78" height="56" rx="8"/><path pathLength="1" d="M180 236h180M200 228v16M240 228v16M280 228v16M320 228v16"/></g><g class="dt"><text x="56" y="150">agent</text><text x="190" y="88">default deny</text><text x="232" y="150">policy</text><text x="316" y="150">approve</text><text x="469" y="150">API</text><text x="270" y="268">audit chain</text></g></svg>`;
const SKETCH = {
  ava: `<svg class="ex-draw" viewBox="0 0 360 200" role="img" aria-label="Diagram: a visitor's voice or text question goes to a local knowledge base, and the answer returns as lip-synced speech."><g class="dl" fill="none" stroke-linecap="round"><circle pathLength="1" cx="60" cy="100" r="48"/><path pathLength="1" d="M108 100h46"/><rect pathLength="1" x="154" y="70" width="90" height="60" rx="8"/><path pathLength="1" d="M244 100h50"/><path pathLength="1" d="M300 80q14 20 0 40M314 70q24 30 0 60"/></g><g class="dt"><text x="60" y="104">voice / text</text><text x="199" y="104">local KB</text><text x="300" y="160">speech</text></g></svg>`,
  aivaiter: `<svg class="ex-draw" viewBox="0 0 360 200" role="img" aria-label="Diagram: chat in four languages is routed to one booking flow that asks only for the missing details."><g class="dl" fill="none" stroke-linecap="round"><path pathLength="1" d="M20 40h70M20 80h70M20 120h70M20 160h70"/><path pathLength="1" d="M90 40c40 0 40 60 80 60M90 80c40 0 40 20 80 20M90 120c40 0 40-20 80-20M90 160c40 0 40-60 80-60"/><rect pathLength="1" x="170" y="70" width="170" height="60" rx="8"/></g><g class="dt dt-start"><text x="20" y="32">Hindi</text><text x="20" y="72">Telugu</text><text x="20" y="112">Roman-Hindi</text><text x="20" y="152">English</text></g><g class="dt"><text x="255" y="104">booking flow</text></g></svg>`,
};
const LAB = `<figure class="labx" id="integrity-lab"><div class="labx-stage"><canvas class="labx-canvas" width="640" height="220" role="img" aria-label="Candlestick chart of a simulated price feed. Use the buttons to send faulty updates and read the receipts in the log."></canvas></div><div class="labx-btns js-only" role="group" aria-label="Send an update to the feed"><button type="button" class="chip" data-send="ok">Normal tick</button><button type="button" class="chip" data-send="dup">Duplicate</button><button type="button" class="chip" data-send="gap">Skip an interval</button><button type="button" class="chip" data-send="late">Out of order</button><button type="button" class="chip" data-send="fix">Correction</button></div><ol class="labx-log" aria-live="polite" aria-label="Receipts"></ol><figcaption><span class="prov" data-k="simulated">Simulated in your browser</span> Each update returns a receipt instead of being drawn blindly.</figcaption></figure>`;
function visual(p, i) {
  const L = p.home.layout, a = p.poster?.alt || p.name;
  if (L === "oversized") return zoom(p, pic("tg22-lineage", a, "(min-width:900px) 52vw, 300px", true)) + `<div class="ex-float" aria-hidden="true">${pic("tg22-overview", "", "(min-width:900px) 30vw, 50vw")}</div>`;
  if (L === "split") return VD_SVG + zoom(p, pic("veridian-gateway", a, "(min-width:900px) 46vw, 92vw"));
  if (L === "chart") return zoom(p, RACE);
  if (L === "lab") return zoom(p, pic("apex-terminal", a, "(min-width:900px) 40vw, 92vw")) + LAB;
  if (L === "stack") return zoom(p, pic("terra-hardware", a, "(min-width:900px) 40vw, 92vw")) + `<div class="ex-float" aria-hidden="true">${pic("terra-vision", "", "(min-width:900px) 26vw, 50vw")}</div>`;
  if (L === "panorama") return zoom(p, pic("liwa-discover", "LiwaLink Nexus map of fictional Al Dhafra producers with procurement options, synthetic data", "100vw"));
  return zoom(p, SKETCH[p.slug] || "") + `<p class="ex-note">Diagram of the described flow, not a screenshot.</p>`;
}
function room(p, data) {
  const info = gh(p, data), l = p.links;
  const ev = (p.evidence || []).map(e => `<li><b>${esc(e.v)}</b> ${esc(e.l)} ${prov(e.k)}</li>`).join("");
  const acts = [l.case && `<a class="btn btn-primary" href="./${l.case}">Read the case study</a>`, l.demo && `<a class="btn" href="${esc(l.demo)}" target="_blank" rel="noopener">Live demo<span class="sr-only"> (opens in new tab)</span></a>`, l.code && `<a class="btn" href="${esc(l.code)}" target="_blank" rel="noopener">Source on GitHub<span class="sr-only"> (opens in new tab)</span></a>`].filter(Boolean).join("");
  return `<dialog class="room" id="d-${p.slug}" aria-labelledby="dt-${p.slug}"><div class="room-in"><div class="room-art"></div><div class="room-txt"><p class="ex-cat">${esc(p.discipline)} · ${esc(p.context)}</p><h3 id="dt-${p.slug}">${esc(p.name)}</h3><p>${esc(p.oneLine)}</p>${ev ? `<ul class="room-ev">${ev}</ul>` : ""}<p class="room-meta"><span>${esc(p.status)}</span>${info ? ` · ${ghSpan(p, info)}` : ""}</p><p class="room-stack">${p.stack.map(esc).join(" · ")}</p><div class="room-acts">${acts}${p.visibility === "private" ? '<span class="muted">Private repository · no code link</span>' : ""}</div></div><button type="button" class="icon-btn room-close" aria-label="Close ${esc(p.name)} details"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button></div></dialog>`;
}
function exhibits(c, data) {
  return c.projects.filter(p => p.home).sort((a, b) => a.home.order - b.home.order).map((p, i) => {
    const h = p.home, e = h.result != null ? p.evidence[h.result] : null, l = p.links;
    const proof = e ? `<p class="ex-proof"><strong>${esc(e.v)}</strong> <span>${esc(e.l)}</span> ${prov(e.k)}</p>` : `<p class="ex-proof"><span>${esc(h.fact)}</span></p>`;
    const go = l.case ? `<a class="btn btn-primary ex-go" href="./${l.case}">Explore project ${ICON.right}</a>` : l.code ? `<a class="btn btn-primary ex-go" href="${esc(l.code)}" target="_blank" rel="noopener">Explore on GitHub ${ICON.ne}<span class="sr-only"> (opens in new tab)</span></a>` : "";
    return `<article class="ex ex-${h.layout}" id="p-${p.slug}" data-slug="${p.slug}" style="--pa:var(--${p.accent || "citron"})" aria-labelledby="t-${p.slug}">${p.slug === "apex-engine" ? '<span id="lab" class="anchor"></span>' : ""}
  <div class="ex-vis">${visual(p, i)}</div>
  <div class="ex-txt"><p class="ex-cat">${esc(p.discipline)}${/Tatweer/.test(p.context) ? " · Tatweer Hackathon" : ""}</p><h3 id="t-${p.slug}">${esc(p.name)}</h3><p class="ex-pitch">${esc(h.pitch)}</p>${proof}<p class="ex-acts">${go}<button type="button" class="btn ex-open" disabled data-open="d-${p.slug}" aria-haspopup="dialog">Details</button>${p.visibility === "private" ? '<span class="ex-priv">Private repository</span>' : ""}</p></div>
  ${room(p, data)}
</article>`;
  }).join("\n");
}
function journey(c) {
  return c.archive.filter(a => a.published).map(a => `<li class="jy rv"><span class="jy-yr">${esc(a.year)}</span><p class="jy-kind">${esc(a.kind)}</p><h3>${esc(a.title)}</h3><p>${esc(a.text)}</p><p class="jy-links">${a.links.map(l => `<a href="${rel("./", l.h)}"${ext(l.h)}>${esc(l.l)}${newTab(l.h)}</a>`).join("")}</p></li>`).join("\n");
}

const BLOCKS = { exhibits, journey: (c) => journey(c),  flagships: flagshipRows, reel: (c) => reelSlides(c), "reel-tabs": (c) => reelTabs(c), explorer: explorerRows, chips: (c) => filterChips(c), archive: (c) => archive(c), latest, palette: (c) => palette(c), "brief-projects": briefProjects, career };

let CAREER = null;
export function render(html, c, data, career = CAREER) {
  CAREER = career;
  html = html.replace(/(<!-- gen:([a-z-]+) -->)[\s\S]*?(<!-- \/gen:\2 -->)/g, (m, open, name, close) => {
    const fn = BLOCKS[name];
    if (!fn) throw new Error("unknown block " + name);
    return `${open}\n${fn(c, data, CAREER)}\n${close}`;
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
  CAREER = JSON.parse(await readFile(resolve(root, "content/career.json"), "utf8"));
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
