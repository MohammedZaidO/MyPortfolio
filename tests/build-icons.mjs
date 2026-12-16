// Renders PNG favicons / app icons in docs/assets/icons/ from docs/favicon.svg.
import { chromium } from "@playwright/test";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { readFileSync } from "node:fs";

const docs = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../docs");
const svg = readFileSync(path.join(docs, "favicon.svg"), "utf8");
const icons = [["favicon-32", 32, 0], ["apple-touch-icon", 180, 0.12], ["icon-192", 192, 0], ["icon-512", 512, 0], ["icon-maskable-512", 512, 0.2]];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
for (const [name, size, pad] of icons) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  const inner = Math.round(size * (1 - 2 * pad));
  await page.setContent(`<body style="margin:0;width:${size}px;height:${size}px;background:${pad ? "#0c0c0a" : "transparent"};display:grid;place-items:center">${svg.replace("<svg ", `<svg width="${inner}" height="${inner}" `)}</body>`);
  await page.screenshot({ path: path.join(docs, "assets/icons", `${name}.png`), omitBackground: !pad });
  await page.close();
  console.log("icon", name);
}
await browser.close();
