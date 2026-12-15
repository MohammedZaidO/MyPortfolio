// Renders the 1200×630 social preview images in docs/assets/og/ from local fonts and screenshots.
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { writeFileSync, rmSync } from "node:fs";

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../docs");
const url = p => "file://" + path.join(docs, p);
const cards = [
  { out: "home", kicker: "Applied AI · Data Engineering · Dubai", title: "Mohammed Zaid", sub: "Data systems and applied AI, measured honestly.", tags: ["TalentGraph", "APEX Engine", "TerraNexus AI", "LiwaLink Nexus"], shot: "terra-overview", color: "#f5b544" },
  { out: "talentgraph", kicker: "Case study · Data engineering", title: "TalentGraph", sub: "Idempotent GH Archive ingestion on PostgreSQL with run health.", tags: ["Python", "PostgreSQL", "FastAPI", "Docker"], shot: "talentgraph-dashboard", color: "#7aa2ff" },
  { out: "apex-engine", kicker: "Case study · Fintech SDK", title: "APEX Engine", sub: "Zero-dependency TypeScript + Canvas 2D charting SDK.", tags: ["21.08 kB gzip", "30.73 ms / 100k bars", "0 deps"], shot: "apex-terminal", color: "#4ade80" },
  { out: "terranexus-ai", kicker: "Case study · Applied AI · IoT", title: "TerraNexus AI", sub: "Calibrated ONNX screening, VPD and HiGHS irrigation.", tags: ["n = 145 field audit", "ECE 0.1198", "Arduino serial"], shot: "terra-vision", color: "#a3e635" },
  { out: "liwalink-nexus", kicker: "Case study · Operations research", title: "LiwaLink Nexus", sub: "OR-Tools MILP for fair cooperative procurement.", tags: ["200/200 units", "HHI 0.202", "3.39 ms OPTIMAL"], shot: "liwa-command", color: "#f5b544" },
];
const html = c => `<!doctype html><html><head><style>
@font-face{font-family:G;src:url("${url("assets/fonts/Geist-Variable.woff2")}")}
@font-face{font-family:M;src:url("${url("assets/fonts/GeistMono-Variable.woff2")}")}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#0b0c0e;color:#f4f4f5;font-family:G;position:relative;overflow:hidden}
.grid{position:absolute;inset:0;background-image:radial-gradient(#ffffff14 1px,transparent 1px);background-size:22px 22px}
.l{position:absolute;left:64px;top:64px;width:560px;display:flex;flex-direction:column;gap:22px;height:502px}
.k{font:500 17px M;letter-spacing:.06em;text-transform:uppercase;color:#a1a1aa;display:flex;align-items:center;gap:12px}
.k i{width:10px;height:10px;border-radius:50%;background:${c.color};box-shadow:0 0 0 4px ${c.color}33}
h1{font-size:${c.title.length > 12 ? 76 : 88}px;letter-spacing:-.045em;line-height:.95;font-weight:600}
p{font-size:28px;line-height:1.3;color:#c4c4cc;letter-spacing:-.01em}
ul{list-style:none;display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;padding:0}
li{font:500 16px M;padding:8px 14px;border:1px solid #2a2d33;border-radius:999px;color:#d4d4d8;background:#131417}
.s{position:absolute;left:670px;top:84px;width:640px;height:462px;border-radius:16px;border:1px solid #2a2d33;overflow:hidden;box-shadow:0 30px 80px #0009}
.s img{width:100%;height:100%;object-fit:cover;object-position:top left}
.f{position:absolute;left:64px;bottom:40px;font:500 15px M;color:#71717a}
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
