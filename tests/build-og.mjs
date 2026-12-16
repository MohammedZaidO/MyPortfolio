// Renders the 1200×630 social preview images in docs/assets/og/ from local fonts and screenshots.
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { writeFileSync, rmSync } from "node:fs";

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../docs");
const url = p => "file://" + path.join(docs, p);
const cards = [
  { out: "home", kicker: "Applied AI · Data engineering · Dubai", title: "Mohammed <em>Zaid</em>", sub: "Builds data systems & applied AI — and publishes the evidence.", tags: ["TalentGraph", "APEX Engine", "TerraNexus AI", "LiwaLink Nexus"], shot: "tg22-quality", color: "#c9f35c" },
  { out: "talentgraph", kicker: "Case study № 01 · Data engineering · v2.2.0", title: "TalentGraph", sub: "Schema contracts, bulk COPY, lineage and replay on PostgreSQL 16.", tags: ["2.17× vs row-by-row", "137,019 real events", "Prefect 3"], shot: "tg22-overview", color: "#86c9b9" },
  { out: "apex-engine", kicker: "Case study № 02 · Fintech SDK", title: "APEX Engine", sub: "Zero-dependency TypeScript + Canvas 2D charting SDK.", tags: ["21.08 kB gzip", "30.73 ms / 100k bars", "0 deps"], shot: "apex-terminal", color: "#c9f35c" },
  { out: "terranexus-ai", kicker: "Case study № 03 · Applied AI · IoT", title: "TerraNexus AI", sub: "Calibrated ONNX screening, VPD and HiGHS irrigation.", tags: ["n = 145 field audit", "ECE 0.1198", "Arduino serial"], shot: "terra-vision", color: "#e8895e" },
  { out: "liwalink-nexus", kicker: "Case study № 04 · Operations research", title: "LiwaLink Nexus", sub: "OR-Tools MILP for fair cooperative procurement.", tags: ["200/200 units", "HHI 0.202", "3.39 ms OPTIMAL"], shot: "liwa-command", color: "#ddb862" },
];
const html = c => `<!doctype html><html><head><style>
@font-face{font-family:S;src:url("${url("assets/fonts/InstrumentSerif-Regular.woff2")}")}
@font-face{font-family:S;font-style:italic;src:url("${url("assets/fonts/InstrumentSerif-Italic.woff2")}")}
@font-face{font-family:G;src:url("${url("assets/fonts/InstrumentSans-Variable.woff2")}")}
@font-face{font-family:M;src:url("${url("assets/fonts/JetBrainsMono-Variable.woff2")}")}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#0c0c0a;color:#ede8dd;font-family:G;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:radial-gradient(rgba(237,232,221,.09) 1px,transparent 1px);background-size:24px 24px}
.l{position:absolute;left:60px;top:56px;width:600px;display:flex;flex-direction:column;gap:20px;height:520px}
.k{font:500 15px M;letter-spacing:.1em;text-transform:uppercase;color:#959084;display:flex;align-items:center;gap:12px;padding-bottom:16px;border-bottom:1px solid rgba(237,232,221,.3)}
.k i{width:9px;height:9px;border-radius:50%;background:${c.color}}
h1{font:400 ${c.title.length > 14 ? 92 : 108}px/0.9 S;letter-spacing:-.035em;margin-top:8px}
h1 em{font-style:italic}
p{font-size:26px;line-height:1.3;color:#bdb7ab}
ul{list-style:none;display:flex;flex-wrap:wrap;gap:0;margin-top:auto;padding:0;border-top:1px solid rgba(237,232,221,.17)}
li{font:500 15px M;padding:12px 18px 0 0;color:#bdb7ab}
li:not(:last-child)::after{content:"/";margin-left:18px;color:rgba(237,232,221,.3)}
.s{position:absolute;left:700px;top:84px;width:620px;height:462px;border:1px solid rgba(237,232,221,.3);overflow:hidden;background:#11110f}
.s::before{content:"";position:absolute;inset:0;box-shadow:inset 3px 0 0 ${c.color};z-index:1}
.s img{width:100%;height:100%;object-fit:cover;object-position:top left}
</style></head><body><div class="grid"></div>
<div class="l"><span class="k"><i></i>${c.kicker}</span><h1>${c.title}</h1><p>${c.sub}</p><ul>${c.tags.map(t => `<li>${t}</li>`).join("")}</ul></div>
<div class="s"><img src="${url(`assets/shots/${c.shot}-1440.webp`)}"></div>
</body></html>`;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const c of cards) {
  const tmp = path.join(docs, "assets/og/.render.html");
  writeFileSync(tmp, html(c));
  await page.goto("file://" + tmp, { waitUntil: "load" });
  rmSync(tmp);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(docs, "assets/og", `${c.out}.png`) });
  console.log("og", c.out);
}
await browser.close();
