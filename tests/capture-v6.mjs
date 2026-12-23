// Captures viewport + full-page screenshots and section heights for review.
// Usage: node tests/capture-v6.mjs <baseURL> <outDir> [path ...]
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
const [base = "http://localhost:4173/", out = "shots", ...paths] = process.argv.slice(2);
const pages = paths.length ? paths : [""];
const views = [
  { n: "1366", w: 1366, h: 768 }, { n: "1440", w: 1440, h: 900 }, { n: "1920", w: 1920, h: 1080 },
  { n: "320", w: 320, h: 640, m: 1 }, { n: "375", w: 375, h: 812, m: 1 }, { n: "390", w: 390, h: 844, m: 1 }, { n: "430", w: 430, h: 932, m: 1 },
];
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const report = [];
for (const p of pages) for (const theme of ["dark", "light"]) for (const v of views) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, deviceScaleFactor: 1, isMobile: !!v.m, hasTouch: !!v.m, reducedMotion: "reduce" });
  await ctx.addInitScript(t => { try { localStorage.setItem("mz-theme", t); } catch (e) {} }, theme);
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(base + p, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const info = await page.evaluate(() => {
    const H = document.documentElement.scrollHeight, vh = innerHeight;
    const secs = [...document.querySelectorAll("main > section, main > article > section, main > header")].map(s => ({ id: s.id || s.className.split(" ")[0], h: +(s.getBoundingClientRect().height / vh).toFixed(2) }));
    const over = document.documentElement.scrollWidth - innerWidth;
    const cta = document.querySelector(".hero-ctas, .cs-cover");
    return { screens: +(H / vh).toFixed(2), px: H, overflow: over, ctaBottom: cta ? Math.round(cta.getBoundingClientRect().bottom) : null, secs };
  });
  const slug = (p || "home").replace(/\W+/g, "-").replace(/-$/, "");
  const vp = `${out}/${slug}-${v.n}-${theme}.png`;
  await page.screenshot({ path: vp });
  if (["1440", "390"].includes(v.n)) await page.screenshot({ path: `${out}/${slug}-${v.n}-${theme}-full.png`, fullPage: true });
  report.push({ page: slug, view: v.n, theme, ...info, errors });
  await ctx.close();
}
await browser.close();
await writeFile(`${out}/report.json`, JSON.stringify(report, null, 2));
for (const r of report) console.log(`${r.page} ${r.view} ${r.theme}: ${r.screens} screens (${r.px}px) overflow=${r.overflow} ctaBottom=${r.ctaBottom} errors=${r.errors.length ? r.errors.join(" | ") : 0}`);
