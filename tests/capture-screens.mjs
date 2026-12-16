// Captures real screenshots of the public demos (and a locally running TalentGraph
// instance) for the case-study pages. Usage: node tests/capture-screens.mjs [outDir]
import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

const out = process.argv[2] || "reports/tmp/screens";
const talentGraphUrl = process.env.TALENTGRAPH_URL || "http://127.0.0.1:8000/";
await mkdir(out, { recursive: true });

const shots = [
  { name: "apex-terminal", url: "https://apex-engine-ie3a.vercel.app/", storage: { apex_welcome_seen: "1", apex_onboarding_dismissed: "1" } },
  { name: "apex-integrity", url: "https://apex-engine-ie3a.vercel.app/", storage: { apex_welcome_seen: "1", apex_onboarding_dismissed: "1" }, click: "text=Data Quality" },
  { name: "terra-overview", url: "https://terra-nexus-ai.vercel.app/", storage: { tn_onboarding_done: "1" } },
  { name: "terra-vision", url: "https://terra-nexus-ai.vercel.app/plant-health", storage: { tn_onboarding_done: "1" } },
  { name: "terra-irrigation", url: "https://terra-nexus-ai.vercel.app/irrigation", storage: { tn_onboarding_done: "1" } },
  { name: "terra-research", url: "https://terra-nexus-ai.vercel.app/research", storage: { tn_onboarding_done: "1" } },
  { name: "liwa-discover", url: "https://liwa-link-nexus.vercel.app/" },
  { name: "liwa-copilot", url: "https://liwa-link-nexus.vercel.app/", click: "button:has-text('Business Copilot')" },
  { name: "liwa-command", url: "https://liwa-link-nexus.vercel.app/", click: "button:has-text('Regional Command Center')" },
  { name: "talentgraph-dashboard", url: talentGraphUrl },
];

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
for (const shot of shots) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  if (shot.storage) {
    await context.addInitScript(storage => {
      for (const [k, v] of Object.entries(storage)) localStorage.setItem(k, v);
    }, shot.storage);
  }
  const page = await context.newPage();
  try {
    await page.goto(shot.url, { waitUntil: "networkidle", timeout: 45000 });
    if (shot.click) {
      await page.locator(shot.click).first().click({ timeout: 10000 });
    }
    await page.waitForTimeout(3500);
    await page.screenshot({ path: `${out}/${shot.name}.png` });
    console.log("captured", shot.name);
  } catch (error) {
    console.error("failed", shot.name, error.message);
  }
  await context.close();
}
await browser.close();
