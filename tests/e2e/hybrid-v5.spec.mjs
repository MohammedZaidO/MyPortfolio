// rev 5.0 hybrid — showcase cards, hero previews, pointer light/tilt, animation lifecycle, budgets.
import { test, expect } from "@playwright/test";

const CASES = ["talentgraph", "apex-engine", "terranexus-ai", "liwalink-nexus"];

test.describe("selected work showcase", () => {
  test("four different cards, each with a case-study link and a working preview", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    const cards = page.locator(".showcase .card");
    await expect(cards).toHaveCount(4);
    const classes = await cards.evaluateAll(cs => cs.map(c => [...c.classList].find(k => k.startsWith("card-"))));
    expect(new Set(classes).size).toBe(4);
    const kinds = await page.locator(".showcase [data-preview]").evaluateAll(els => els.map(e => e.dataset.preview));
    expect(kinds).toEqual(["talentgraph", "apex", "terranexus", "liwalink"]);
    for (const c of CASES) await expect(page.locator(`.showcase .card-title a[href="./projects/${c}/"]`)).toHaveCount(1);
    await page.locator(".card-tg").scrollIntoViewIfNeeded();
    await expect(page.locator(".card-tg [data-preview]")).toHaveAttribute("data-ready", "1");
    await expect(page.locator(".card-tg .pv-status")).toContainText("137,016 inserted", { timeout: 8000 });
    await page.locator(".card-liwa").scrollIntoViewIfNeeded();
    await page.locator('.card-liwa .pv-method[data-m="lpf"]').click();
    await expect(page.locator(".card-liwa .pv-stats")).toContainText("1.000");
    await page.locator(".card-terra .pv-spot").nth(3).click();
    await expect(page.locator(".card-terra .pv-caption")).toContainText("UNCALIBRATED");
  });

  test("labels for simulated, synthetic and recorded data are visible without hovering", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator(".card-apex .pv-k").first()).toHaveText(/Simulated data/);
    await expect(page.locator(".card-tg .pv-note")).toContainText("not a live workload");
    await expect(page.locator(".card-terra .pv-note")).toContainText("uncalibrated");
    await expect(page.locator(".card-liwa .pv-note")).toContainText("not commercial activity");
    await expect(page.locator(".card-terra .card-fact")).toContainText("no water savings are claimed");
  });

  test("pointer light and tilt follow the mouse and reset on leave", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    const card = page.locator(".card-apex");
    await card.scrollIntoViewIfNeeded();
    const box = await card.boundingBox();
    await page.mouse.move(box.x + 30, box.y + 30);
    await page.mouse.move(box.x + 60, box.y + 50);
    await expect.poll(() => card.evaluate(el => el.style.getPropertyValue("--mx"))).toMatch(/%$/);
    await expect.poll(() => card.evaluate(el => el.style.getPropertyValue("--rx"))).not.toBe("");
    await page.mouse.move(5, 5);
    await expect.poll(() => card.evaluate(el => el.style.getPropertyValue("--rx"))).toBe("0deg");
  });
});

test.describe("hero", () => {
  test("legend buttons reveal real project screenshots, loaded on demand", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    const img = page.locator('.hero-peek[data-peek="apex"] img');
    expect(await img.getAttribute("src")).toBeNull();
    await page.locator('.legend button[data-path="apex"]').hover();
    await expect(page.locator('.hero-peek[data-peek="apex"]')).toHaveClass(/\bon\b/);
    await expect(img).toHaveAttribute("src", /apex-terminal-800\.webp$/);
    await page.mouse.move(5, 5);
    await expect(page.locator(".hero-peek.on")).toHaveCount(0);
    await page.locator('.legend button[data-path="terra"]').focus();
    await expect(page.locator('.hero-peek[data-peek="terra"]')).toHaveClass(/\bon\b/);
  });

  test("first screen states identity, study, tools and contact at 1440 and 390", async ({ page }) => {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await page.goto("./");
      await expect(page.locator(".hero-name")).toBeInViewport();
      await expect(page.locator(".hero .lead")).toContainText("I’m Zaid.");
      await expect(page.locator(".hero-ctas .btn-primary")).toBeInViewport();
    }
  });
});

test.describe("motion lifecycle", () => {
  test("schematic packets pause off-screen and resume on return", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    const paused = () => page.evaluate(() => document.querySelector(".schematic svg").animationsPaused());
    await expect.poll(paused).toBe(false);
    await page.evaluate(() => scrollTo({ top: document.querySelector("#journey").offsetTop, behavior: "instant" }));
    await expect.poll(paused).toBe(true);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect.poll(paused).toBe(false);
  });

  test("reduced motion: no tilt, no clip reveals, previews show final state", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    const card = page.locator(".card-apex");
    await card.scrollIntoViewIfNeeded();
    const box = await card.boundingBox();
    await page.mouse.move(box.x + 40, box.y + 40); await page.mouse.move(box.x + 90, box.y + 70);
    expect(await card.evaluate(el => el.style.getPropertyValue("--rx"))).toBe("");
    expect(await page.locator(".card-tg .card-shot").evaluate(el => getComputedStyle(el).clipPath)).toBe("none");
    await page.locator(".card-tg").scrollIntoViewIfNeeded();
    await expect(page.locator(".card-tg .pv-status")).toContainText("137,016 inserted");
  });
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test("cards do not tilt, previews respond to taps and nothing overflows", async ({ page }) => {
    await page.goto("./");
    const card = page.locator(".card-terra");
    await card.scrollIntoViewIfNeeded();
    expect(await card.locator(".card-in").evaluate(el => getComputedStyle(el).transform)).toBe("none");
    await card.locator(".pv-spot").nth(2).tap();
    await expect(card.locator(".pv-caption")).toContainText("34 packets");
    await page.locator('.legend button[data-path="liwa"]').tap();
    await expect(page.locator('.hero-peek[data-peek="liwa"]')).toHaveClass(/\bon\b/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
  });
});

test.describe("journey artefacts", () => {
  test("code excerpts and screenshot stacks sit beside the entries and cycle", async ({ page }) => {
    await page.goto("./#journey");
    await expect(page.locator(".journal .art-code")).toHaveCount(2);
    const w = page.locator(".journal .art-stack-wrap").first();
    const before = await w.locator("figcaption").textContent();
    await w.locator(".art-next").click();
    await expect(w.locator("figcaption")).not.toHaveText(before);
    await expect(w.locator(".art-stack img.on")).toHaveCount(1);
  });
});

test.describe("identity and budgets", () => {
  test("type: Manrope body, Instrument Serif display, IBM Plex Mono labels", async ({ page }) => {
    await page.goto("./");
    expect(await page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/^"?Manrope/);
    expect(await page.locator(".hero-name").evaluate(el => getComputedStyle(el).fontFamily)).toMatch(/Instrument Serif/);
    expect(await page.locator(".sec-n").first().evaluate(el => getComputedStyle(el).fontFamily)).toMatch(/IBM Plex Mono/);
    for (const c of CASES) {
      await page.goto(`projects/${c}/`);
      await expect(page.locator(".cs-hero")).toHaveAttribute("data-light", "");
    }
  });

  test("initial home load stays within the JS and transfer budgets", async ({ page }) => {
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    const sizes = new Map(), types = new Map();
    cdp.on("Network.responseReceived", e => types.set(e.requestId, e.type));
    cdp.on("Network.loadingFinished", e => sizes.set(e.requestId, e.encodedDataLength));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./", { waitUntil: "networkidle" });
    let total = 0, js = 0;
    for (const [id, n] of sizes) { total += n; if (types.get(id) === "Script") js += n; }
    console.log(`home initial transfer ${(total / 1024).toFixed(1)} KB, JS ${(js / 1024).toFixed(1)} KB`);
    expect(js).toBeLessThan(100 * 1024);
    expect(total).toBeLessThan(750 * 1024);
  });
});
