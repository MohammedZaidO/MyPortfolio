// 6.0 case studies — shared layer plus each project's own widgets (carried over from 4.0/5.0 suites).
import { test, expect } from "@playwright/test";

const cases = ["talentgraph", "apex-engine", "terranexus-ai", "liwalink-nexus"];
const CASES = cases;

test.describe("art direction", () => {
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

test.describe("case-study briefs", () => {
  test("every case study covers problem, relevance, contribution, results, limits and lessons", async ({ page }) => {
    for (const c of cases) {
      await page.goto(`projects/${c}/`);
      const keys = await page.locator("[data-brief] [data-k]").evaluateAll(els => [...new Set(els.map(e => e.dataset.k))]);
      expect(keys.sort(), c).toEqual(["build", "learned", "limits", "problem", "relevance", "results", "role", "why"]);
    }
  });

  test("case studies use their own section structure", async ({ page }) => {
    const heads = {};
    for (const c of cases) {
      await page.goto(`projects/${c}/`);
      heads[c] = await page.locator(".prose > section > h2").evaluateAll(hs => hs.map(h => h.textContent.replace(/^\d+/, "").trim()));
      const toc = await page.locator(".toc a").evaluateAll(as => as.map(a => a.textContent.replace(/^\d+/, "").trim()));
      expect(toc, c).toEqual(heads[c]);
    }
    for (let i = 0; i < cases.length; i++) for (let j = i + 1; j < cases.length; j++) {
      const shared = heads[cases[i]].filter(h => heads[cases[j]].includes(h));
      expect(shared.length, `${cases[i]} vs ${cases[j]}: ${shared}`).toBeLessThanOrEqual(3);
    }
  });

  test("synthetic, simulated and live evidence are labelled apart", async ({ page }) => {
    await page.goto("projects/talentgraph/");
    await expect(page.locator(".wl-real")).toContainText("GH Archive");
    await expect(page.locator(".wl-syn")).toContainText("Synthetic");
    await expect(page.locator("#recovery")).toContainText("Prefect 3");
    await expect(page.locator("#reproduce pre")).toContainText("docker compose up -d --build");
    await page.goto("projects/apex-engine/");
    await expect(page.locator(".ld-live")).toContainText("615.8 s");
    await expect(page.locator(".ld-demo")).toContainText("No live market data");
    await page.goto("projects/terranexus-ai/");
    await expect(page.locator("#irrigation .sim-flag")).toContainText("water savings not claimed");
    await page.goto("projects/liwalink-nexus/");
    await expect(page.locator(".findings")).toContainText("synthetic");
  });
});

test.describe("screenshot gallery", () => {
  test("arrow keys and buttons step through screenshots inside the lightbox", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("projects/talentgraph/#gallery");
    const n = await page.locator("[data-lightbox]").count();
    const k = await page.evaluate(() => [...document.querySelectorAll("[data-lightbox]")].indexOf(document.querySelector(".gallery [data-lightbox]")));
    await page.locator(".gallery [data-lightbox]").first().click();
    const lb = page.locator("dialog.lightbox");
    await expect(lb).toBeVisible();
    await expect(lb.locator(".lightbox-count")).toHaveText(`${k + 1} / ${n}`);
    const first = await lb.locator("img").getAttribute("src");
    await page.keyboard.press("ArrowRight");
    await expect(lb.locator(".lightbox-count")).toHaveText(`${(k + 1) % n + 1} / ${n}`);
    expect(await lb.locator("img").getAttribute("src")).not.toBe(first);
    await page.keyboard.press("ArrowLeft");
    await expect(lb.locator("img")).toHaveAttribute("src", first);
    await lb.locator(".lightbox-next").click();
    await expect(lb.locator(".lightbox-count")).toHaveText(`${(k + 1) % n + 1} / ${n}`);
    await page.keyboard.press("Escape");
    await expect(lb).toBeHidden();
  });
});

test.describe("case-study publication layout", () => {
  for (const c of CASES) {
    test(`${c}: numbered sections, decisions table, future work, active TOC`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`projects/${c}/`);
      for (const id of ["problem", "architecture", "decisions", "implementation", "limits", "future"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
      expect(await page.locator(".adr tbody tr").count()).toBeGreaterThanOrEqual(4);
      await page.locator('.toc a[href="#future"]').click();
      await expect(page.locator('.toc a[href="#future"]')).toHaveClass(/active/);
      await expect(page.locator(".cs-issue")).toContainText("Case study №");
    });
  }

  test("TalentGraph reflects verified release v2.2.0 with its own screenshots", async ({ page }) => {
    await page.goto("projects/talentgraph/");
    await expect(page.locator("h1")).toHaveText("TalentGraph");
    await expect(page.locator('a[href$="/releases/tag/v2.2.0"]').first()).toBeVisible();
    await expect(page.locator(".cs-shot img")).toHaveAttribute("src", /tg22-overview-1440\.webp$/);
    await expect(page.locator("#evidence")).toContainText("137,019");
    const tall = page.locator('.gallery button[data-w="390"]');
    await tall.click();
    await expect(page.locator("dialog.lightbox img")).toHaveAttribute("width", "390");
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.lightbox")).toBeHidden();
    await expect(tall).toBeFocused();
  });
});

test.describe("case-study regressions", () => {
  test("palette has a tappable close button and a touch entry point at 390 px", async ({ browser }) => {
    const ctx = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto("projects/talentgraph/");
    const btn = page.locator(".palette-btn");
    await expect(btn).toBeVisible();
    await btn.tap();
    await expect(page.locator("dialog.palette")).toBeVisible();
    await page.locator(".palette-close").tap();
    await expect(page.locator("dialog.palette")).toBeHidden();
    await ctx.close();
  });

  test("lightbox opens centred in the viewport", async ({ page }) => {
    for (const w of [320, 1440]) {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto("projects/talentgraph/");
      await page.locator('.gallery button[data-w="390"]').click();
      await page.locator("dialog.lightbox").evaluate(d => Promise.all(d.getAnimations({ subtree: true }).map(a => a.finished)));
      const box = await page.locator("dialog.lightbox").boundingBox();
      expect(Math.abs(box.x + box.width / 2 - w / 2)).toBeLessThan(3);
      expect(Math.abs(box.y + box.height / 2 - 450)).toBeLessThan(3);
      await page.keyboard.press("Escape");
    }
  });

  test("TOC exposes the current section and stays available on small screens", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("projects/talentgraph/");
    await page.locator('.toc a[href="#decisions"]').click();
    await expect(page.locator('.toc a[href="#decisions"]')).toHaveAttribute("aria-current", "location");
    await expect(page.locator('.toc a[aria-current]')).toHaveCount(1);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.evaluate(() => scrollTo(0, 0));
    await expect(page.locator('.toc a[href="#limits"]')).toBeVisible();
  });

  test("TalentGraph run-log WARN label meets AA contrast in light theme", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("mz-theme", "light"));
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("projects/talentgraph/");
    const ratio = await page.locator(".rl-v .warn").first().evaluate(el => {
      const lum = c => { const [r, g, b] = c.match(/[\d.]+/g).slice(0, 3).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      let n = el, bg = "rgba(0, 0, 0, 0)";
      while (n && /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) { bg = getComputedStyle(n).backgroundColor; n = n.parentElement; }
      if (/rgba\(0, 0, 0, 0\)/.test(bg)) bg = getComputedStyle(document.body).backgroundColor;
      const a = lum(getComputedStyle(el).color), b = lum(bg);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    });
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});

