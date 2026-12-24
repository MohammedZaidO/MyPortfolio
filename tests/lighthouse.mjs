// Runs Lighthouse (mobile + desktop) against the local static server and writes reports/lighthouse.md + JSON.
import lighthouse from "lighthouse";
import * as chromeLauncher from "chrome-launcher";
import { writeFile, mkdir } from "node:fs/promises";
import { start } from "./serve.mjs";

const PORT = 4174;
const pages = ["", "brief/", "projects/talentgraph/", "projects/veridian/", "projects/flowrescue-ai/", "projects/apex-engine/", "projects/terranexus-ai/", "projects/liwalink-nexus/"];
// LH_VIEWPORTS=1 runs the home page at each review viewport instead of the default mobile/desktop pair.
const VIEWPORTS = [[320, 700, true], [375, 812, true], [390, 844, true], [430, 932, true], [1366, 768, false], [1440, 900, false], [1920, 1080, false]];
const server = await start(PORT);
const chrome = await chromeLauncher.launch({ chromePath: process.env.CHROME_PATH, chromeFlags: ["--headless=new", "--no-sandbox"] });
const rows = [], raw = {};
const desktopConfig = (await import("lighthouse/core/config/desktop-config.js")).default;
const runs = process.env.LH_VIEWPORTS
  ? VIEWPORTS.map(([width, height, mobile]) => ({ p: "", formFactor: `${width}×${height}`, config: mobile
      ? { extends: "lighthouse:default", settings: { formFactor: "mobile", screenEmulation: { mobile: true, width, height, deviceScaleFactor: 2.625, disabled: false } } }
      : { ...desktopConfig, settings: { ...desktopConfig.settings, screenEmulation: { mobile: false, width, height, deviceScaleFactor: 1, disabled: false } } } }))
  : ["mobile", "desktop"].flatMap(formFactor => pages.map(p => ({ p, formFactor, config: formFactor === "desktop" ? desktopConfig : undefined })));
for (const { p, formFactor, config } of runs) {
  {
    const url = `http://localhost:${PORT}/MyPortfolio/${p}`;
    const { lhr } = await lighthouse(url, { port: chrome.port, output: "json", logLevel: "error", onlyCategories: ["performance", "accessibility", "best-practices", "seo"] }, config);
    const s = k => Math.round(lhr.categories[k].score * 100);
    const a = k => lhr.audits[k]?.displayValue ?? "";
    const row = { page: "/" + p, formFactor, performance: s("performance"), accessibility: s("accessibility"), bestPractices: s("best-practices"), seo: s("seo"), lcp: a("largest-contentful-paint"), cls: a("cumulative-layout-shift"), tbt: a("total-blocking-time"), fcp: a("first-contentful-paint") };
    rows.push(row); raw[`${formFactor} ${p || "/"}`] = { categories: row, failing: Object.values(lhr.audits).filter(x => x.score !== null && x.score < 0.9 && x.scoreDisplayMode === "binary").map(x => x.id) };
    console.log(JSON.stringify(row));
  }
}
await chrome.kill(); server.close();
await mkdir("reports", { recursive: true });
const md = `# Lighthouse results\n\nLighthouse ${(await import("lighthouse/package.json", { with: { type: "json" } })).default.version}, headless Chrome, local static server (\`npm run lighthouse\`) that gzips text responses as GitHub Pages does. Mobile uses Lighthouse's default simulated throttling (Moto G Power, slow 4G); desktop uses the desktop preset. Measured ${new Date().toISOString().slice(0, 10)}.\n\n| Page | Form factor | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |\n|---|---|---:|---:|---:|---:|---:|---:|---:|---:|\n` +
  rows.map(r => `| \`${r.page}\` | ${r.formFactor} | ${r.performance} | ${r.accessibility} | ${r.bestPractices} | ${r.seo} | ${r.fcp} | ${r.lcp} | ${r.tbt} | ${r.cls} |`).join("\n") + "\n";
const tag = process.env.LH_VIEWPORTS ? "-viewports" : "";
await writeFile(`reports/lighthouse${tag}.md`, md);
await writeFile(`reports/lighthouse${tag}.json`, JSON.stringify(raw, null, 2));
console.log("\n" + md);
