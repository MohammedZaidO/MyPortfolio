import { chromium } from "playwright";
const BASE = "http://localhost:4174/concepts/v6-art";
const OUT = process.env.OUT || "/home/ubuntu/review/v6art";
const arts = (process.env.ARTS || "a,b,c,r").split(","), themes = (process.env.THEMES || "dark,light").split(",");
const vps = (process.env.VPS || "1440x900").split(",").map(s => s.split("x").map(Number));
const ids = (process.env.IDS || "top,work,cinema,explore,lab,contact").split(",");
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const report = [];
for (const art of arts) for (const theme of themes) for (const [w, h] of vps) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 600, hasTouch: w < 600 });
  await ctx.addInitScript(t => { try { localStorage.setItem("mz-theme", t); } catch (e) {} }, theme);
  const page = await ctx.newPage(); const errs = [];
  page.on("pageerror", e => errs.push(String(e))); page.on("console", m => m.type() === "error" && errs.push(m.text()));
  await page.goto(`${BASE}/${art}/?clean`, { waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  const m = await page.evaluate(ids => ({ overflow: document.documentElement.scrollWidth - innerWidth, theme: document.documentElement.dataset.theme,
    secs: ids.map(id => { const el = document.getElementById(id); return el ? [id, +(el.getBoundingClientRect().height / innerHeight).toFixed(2)] : [id, null]; }) }), ids);
  report.push({ art, theme, vp: `${w}x${h}`, ...m, errs });
  for (const id of ids) {
    await page.evaluate(id => { const el = document.getElementById(id); scrollTo(0, id === "top" ? 0 : el.getBoundingClientRect().top + scrollY); }, id);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${OUT}/${art}-${theme}-${w}x${h}-${id}.jpg`, quality: 82, type: "jpeg" });
  }
  await ctx.close();
}
console.log(JSON.stringify(report));
await browser.close();
