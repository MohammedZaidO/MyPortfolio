// rev 4.0 — journal identity, type scale and project-specific case-study modules.
import { test, expect } from "@playwright/test";

const px = (page, sel, prop = "fontSize") => page.locator(sel).first().evaluate((el, p) => parseFloat(getComputedStyle(el)[p]), prop);

test.describe("type scale", () => {
  test("hero, section and case-study headings stay within the 4.0 scale at 1440 px", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    const hero = await px(page, ".hero-name");
    expect(hero).toBeGreaterThanOrEqual(72); expect(hero).toBeLessThanOrEqual(110);
    for (const id of ["#journey-title", "#work-title", "#evidence-title", "#about-title"]) {
      const s = await px(page, id); expect(s).toBeGreaterThanOrEqual(36); expect(s).toBeLessThanOrEqual(64);
    }
    expect(await px(page, ".contact-title")).toBeLessThanOrEqual(96);
    expect(parseFloat(await page.evaluate(() => getComputedStyle(document.body).fontSize))).toBeGreaterThanOrEqual(16);
    for (const c of ["talentgraph", "apex-engine", "terranexus-ai", "liwalink-nexus"]) {
      await page.goto(`projects/${c}/`);
      expect(await px(page, ".cs-hero h1")).toBeLessThanOrEqual(96);
      expect(await px(page, ".prose h2")).toBeLessThanOrEqual(48);
    }
  });

  test("each case study uses its own art direction", async ({ page }) => {
    const want = { talentgraph: "cs-notebook", "apex-engine": "cs-terminal", "terranexus-ai": "cs-field", "liwalink-nexus": "cs-report" };
    const fonts = new Set();
    for (const [c, cls] of Object.entries(want)) {
      await page.goto(`projects/${c}/`);
      await expect(page.locator("body")).toHaveClass(new RegExp(cls));
      fonts.add(await page.locator(".prose h2").first().evaluate(el => getComputedStyle(el).fontFamily.split(",")[0] + getComputedStyle(el).fontStyle + getComputedStyle(el).fontWeight));
    }
    expect(fonts.size).toBeGreaterThanOrEqual(3);
  });
});

test.describe("journey", () => {
  test("threads highlight entries, announce the result and keep everything readable", async ({ page }) => {
    await page.goto("./#journey");
    const entries = page.locator(".journal .entry");
    expect(await entries.count()).toBeGreaterThanOrEqual(5);
    await page.locator('.thread[data-thread="hardware"]').click();
    await expect(page.locator('.thread[data-thread="hardware"]')).toHaveAttribute("aria-pressed", "true");
    const n = await page.locator(".entry.match").count();
    expect(n).toBeGreaterThan(0);
    await expect(page.locator("#thread-status")).toContainText(`${n} of`);
    expect(await page.locator(".entry:not(.match)").first().evaluate(el => +getComputedStyle(el).opacity)).toBeGreaterThan(0.3);
    await page.locator('.thread[data-thread="all"]').click();
    await expect(page.locator(".entry.match")).toHaveCount(0);
  });

  test("every journey entry links to evidence except the study entry", async ({ page }) => {
    await page.goto("./");
    const missing = await page.locator(".journal .entry").evaluateAll(es => es.filter(e => !e.querySelector(".entry-links a")).map(e => e.querySelector("h3").textContent));
    expect(missing.length).toBeLessThanOrEqual(1);
  });

  test("no Profile_Zaid-era personal data is published", async ({ page }) => {
    for (const p of ["./", "projects/talentgraph/", "projects/terranexus-ai/"]) {
      await page.goto(p);
      const html = (await page.content()).toLowerCase();
      for (const bad of ["8688602788", "neuron robotics", "techsline", "hyderabad", "zaid-tech", "testimonial"]) expect(html, bad).not.toContain(bad);
    }
  });
});

test.describe("TalentGraph notebook", () => {
  test("ER diagram selects tables and views and lists foreign keys", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("projects/talentgraph/#schema");
    await expect(page.locator(".er-t")).toHaveCount(10);
    await expect(page.locator('.er-t[data-t="runs"]')).toHaveAttribute("aria-pressed", "true");
    expect(await page.locator(".er-svg path.on").count()).toBe(7);
    await page.locator('.er-t[data-t="ingestion_manifests"]').click();
    await expect(page.locator(".er-detail")).toContainText("schema_contracts (logical)");
    await page.locator('.er-v[data-v="batch_quality"]').click();
    await expect(page.locator('.er-t[data-t="duplicate_records"]')).toHaveClass(/linked/);
    await expect(page.locator(".er-detail")).toContainText("Reads:");
  });

  test("run log steps through the GH Archive batch and can show everything", async ({ page }) => {
    await page.goto("projects/talentgraph/#evidence");
    const rl = page.locator("[data-runlog]");
    await rl.locator('[data-act="step"]').click();
    await expect(rl.locator(".rl-line.shown")).toHaveCount(1);
    await rl.locator('[data-act="step"]').click();
    await expect(rl.locator(".rl-line.shown")).toHaveCount(2);
    await expect(rl.locator(".rl-line").nth(3)).toBeHidden();
    await rl.locator('[data-act="reset"]').click();
    await expect(rl.locator(".rl-line").nth(8)).toBeVisible();
    await expect(rl).toContainText("137,016");
  });
});

test.describe("APEX terminal", () => {
  test("streaming lab steps, jumps to the next data-quality event and pauses", async ({ page }) => {
    await page.goto("projects/apex-engine/#lab");
    const lab = page.locator("[data-lab]");
    const accepted = () => lab.locator('dd[data-k="accepted"]').textContent().then(Number);
    const a0 = await accepted();
    await lab.locator('[data-act="step"]').click();
    expect(await accepted()).toBe(a0 + 1);
    await lab.locator('[data-act="next"]').click();
    await expect(lab.locator(".lab-receipts li").first()).not.toHaveAttribute("data-s", "accepted");
    await expect(lab.locator(".lab-status")).toContainText("Update");
    await lab.locator('[data-act="play"]').click();
    await expect(lab.locator('[data-act="play"]')).toHaveAttribute("aria-pressed", "true");
    await lab.locator('[data-act="play"]').click();
    await expect(lab.locator('[data-act="play"]')).toHaveAttribute("aria-pressed", "false");
  });

  test("reduced motion renders the full sequence without playing", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("projects/apex-engine/#lab");
    await expect(page.locator('[data-lab] dd[data-k="gaps"]')).toHaveText("2");
    await expect(page.locator('[data-lab] [data-act="play"]')).toHaveText("Replay");
    await ctx.close();
  });

  test("SDK layer stack explains each layer", async ({ page }) => {
    await page.goto("projects/apex-engine/#implementation");
    await expect(page.locator('.layer-note[data-note="core"]')).toBeVisible();
    await page.locator('.layer[data-layer="renderer"]').click();
    await expect(page.locator('.layer-note[data-note="renderer"]')).toBeVisible();
    await expect(page.locator('.layer-note[data-note="core"]')).toBeHidden();
  });
});

test.describe("TerraNexus field report", () => {
  test("wiring sheet highlights components and marks unconnected parts", async ({ page }) => {
    await page.goto("projects/terranexus-ai/#bench");
    await expect(page.locator("#bench")).toHaveClass(/\bin\b/);
    await page.locator("#bench").evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished))); // reveal settled
    await page.locator('.pin-btn[data-pin="relay"]').click();
    await expect(page.locator('.wiring .w[data-w="relay"]')).toHaveClass(/on/);
    await expect(page.locator(".pin-detail")).toContainText("ENABLE_RELAY 0");
    expect(await page.locator(".pin-btn.off").count()).toBe(3);
  });

  test("sensor trace scrubs frames and switches sessions", async ({ page }) => {
    await page.goto("projects/terranexus-ai/#bench");
    const tr = page.locator("[data-trace]");
    await expect(tr.locator(".trace-read")).toContainText("seq 18");
    await tr.locator("input[type=range]").fill("0");
    await expect(tr.locator(".trace-read")).toContainText("seq 4");
    await tr.locator('.seg button[data-s="A"]').click();
    await expect(tr.locator(".trace-read")).toContainText("VPD");
    await expect(tr.locator(".plot")).toHaveCount(3);
  });
});

test.describe("LiwaLink regional report", () => {
  test("map hubs show bilingual names and coordinates", async ({ page }) => {
    await page.goto("projects/liwalink-nexus/#region");
    await page.locator('.hub-btn[data-hub="ghayathi"]').click();
    await expect(page.locator(".hub-read")).toContainText("غياثي");
    await expect(page.locator(".hub-read")).toContainText("23.8400");
    await expect(page.locator('.map .hub[data-hub="ghayathi"]')).toHaveClass(/on/);
    await expect(page.locator('[lang="ar"][dir="rtl"]').first()).toBeVisible();
  });

  test("scenario tabs follow the WAI-ARIA tabs pattern", async ({ page }) => {
    await page.goto("projects/liwalink-nexus/#optimisation");
    const s1 = page.locator("#sc-tab-S1");
    await s1.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#sc-tab-S3")).toBeFocused();
    await expect(page.locator("#sc-tab-S3")).toHaveAttribute("aria-selected", "true");
    await expect(page.locator(".sc-panel")).toContainText("451/900");
    await page.keyboard.press("End");
    await expect(page.locator(".sc-panel")).toContainText("2 days");
  });

  test("forecast small multiples mark the moving average as best on every product", async ({ page }) => {
    await page.goto("projects/liwalink-nexus/#forecast");
    await expect(page.locator(".fm")).toHaveCount(8);
    const bestLabels = await page.locator(".fm li.best span:first-child").allTextContents();
    expect(bestLabels.filter(t => t.startsWith("7-day")).length).toBe(7);
  });
});
