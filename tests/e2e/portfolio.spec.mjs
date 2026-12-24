import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const WIDTHS = [320, 375, 390, 430, 768, 1366, 1440, 1920];
const PAGES = [
  { path: "./", name: "home" },
  { path: "projects/talentgraph/", name: "talentgraph" },
  { path: "projects/apex-engine/", name: "apex-engine" },
  { path: "projects/terranexus-ai/", name: "terranexus-ai" },
  { path: "projects/liwalink-nexus/", name: "liwalink-nexus" },
  { path: "projects/veridian/", name: "veridian" },
  { path: "projects/flowrescue-ai/", name: "flowrescue-ai" },
  { path: "brief/", name: "brief" },
];

function watchErrors(page) {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("requestfailed", r => errors.push(`request failed: ${r.url()}`));
  page.on("response", r => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
  return errors;
}

async function scrollThrough(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); }
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1200); // let reveal transitions settle before measuring contrast
}

for (const pg of PAGES) {
  for (const width of WIDTHS) {
    test(`layout · ${pg.name} @ ${width}px`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.setViewportSize({ width, height: width < 768 ? 800 : 900 });
      await page.goto(pg.path, { waitUntil: "networkidle" });
      await scrollThrough(page);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, "horizontal overflow (px)").toBeLessThanOrEqual(0);
      await expect(page.locator("h1")).toBeVisible();
      // every rendered image actually loaded
      const broken = await page.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.getAttribute("src")).map(i => i.src));
      expect(broken).toEqual([]);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
      const serious = axe.violations.filter(v => ["serious", "critical"].includes(v.impact));
      expect(serious.map(v => `${v.id}: ${v.nodes.length} node(s) — ${v.help}`)).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

test("axe · light theme has no serious violations on any page", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("mz-theme", "light"));
  for (const pg of PAGES) {
    await page.goto(pg.path, { waitUntil: "networkidle" });
    await scrollThrough(page);
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(axe.violations.filter(v => ["serious", "critical"].includes(v.impact)).map(v => `${pg.name} ${v.id}`)).toEqual([]);
  }
});

test("mobile menu opens, traps nothing, and closes on link click", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("./");
  const toggle = page.locator(".menu-toggle");
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await page.locator('#site-menu a[href="#explore"]').click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#explore")).toBeInViewport({ ratio: 0.05 });
  await toggle.click();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("mobile menu keeps keyboard focus inside while open", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./");
  await page.locator(".menu-toggle").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#site-menu a").first()).toBeFocused();
  const n = await page.locator("#site-menu a").count();
  for (let i = 1; i < n; i++) await page.keyboard.press("Tab");
  await expect(page.locator("#site-menu a").last()).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".menu-toggle")).toBeFocused();
});

test("menu duplicates of social links stay hidden when header icons are visible", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("./");
  await page.locator(".menu-toggle").click();
  await expect(page.locator("#site-menu .menu-only").first()).toBeHidden();
});

test("reduced motion: content is visible without animation", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1024, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("./");
  const hidden = await page.evaluate(() => [...document.querySelectorAll(".reveal")].filter(e => getComputedStyle(e).opacity !== "1").length);
  expect(hidden).toBe(0);
  expect(await page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(false);
  await ctx.close();
});

for (const slug of ["talentgraph", "veridian", "flowrescue-ai", "apex-engine", "terranexus-ai", "liwalink-nexus"]) {
  test(`case study interactions · ${slug}`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`projects/${slug}/`);
    // architecture diagram: clicking a node selects it and fills the detail panel
    const nodes = page.locator(".arch-node");
    expect(await nodes.count()).toBeGreaterThan(5);
    const node = nodes.nth(1);
    await node.scrollIntoViewIfNeeded();
    await node.click();
    await expect(node).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".arch-detail h3")).toHaveText((await node.evaluate(n => n.firstChild.textContent)).trim());
    expect(await page.locator(".arch-svg path.on").count()).toBeGreaterThan(0);
    // keyboard-operable
    await nodes.nth(0).focus();
    await page.keyboard.press("Enter");
    await expect(nodes.nth(0)).toHaveAttribute("aria-pressed", "true");
    // table of contents stays in view while reading
    await page.locator("#limits").scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await expect(page.locator(".toc")).toBeInViewport();
    // hero screenshot opens in the lightbox
    if (await page.locator(".cs-shot-btn").count()) {
      await page.locator(".cs-shot-btn").click();
      await expect(page.locator("dialog.lightbox")).toBeVisible();
      await page.keyboard.press("Escape");
    }
    // table of contents targets exist
    for (const href of await page.locator(".toc a").evaluateAll(as => as.map(a => a.getAttribute("href")))) await expect(page.locator(href)).toHaveCount(1);
    // gallery lightbox opens and closes with Escape
    const shot = page.locator("[data-lightbox]").first();
    if (await shot.count()) {
      await shot.scrollIntoViewIfNeeded();
      await shot.click();
      await expect(page.locator("dialog.lightbox")).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.locator("dialog.lightbox")).toBeHidden();
    }
    // external links all open safely in a new tab
    const unsafe = await page.locator('a[target="_blank"]:not([rel*="noopener"])').count();
    expect(unsafe).toBe(0);
    // pager links resolve
    for (const h of await page.locator(".pager a").evaluateAll(as => as.map(a => a.href))) expect((await page.request.get(h)).status()).toBe(200);
  });
}

test("404 page and legacy site are served", async ({ page }) => {
  const res = await page.goto("does-not-exist/");
  expect(res.status()).toBe(404);
  await expect(page.locator("h1")).toContainText("isn’t part");
  const legacy = await page.goto("/legacy/");
  expect(legacy.status()).toBe(200);
  expect(await page.title()).not.toBe("");
});

test("SEO files are served", async ({ request }) => {
  for (const f of ["sitemap.xml", "robots.txt", "site.webmanifest", "favicon.svg", "assets/og/home.png", "assets/icons/favicon-32.png", "assets/icons/apple-touch-icon.png", "assets/icons/icon-192.png", "assets/icons/icon-512.png", "assets/icons/icon-maskable-512.png", ".nojekyll"]) expect((await request.get(f)).status(), f).toBe(200);
});
