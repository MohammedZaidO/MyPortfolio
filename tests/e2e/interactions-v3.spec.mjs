// Coverage for the rev 3.0 interaction layer: command palette, index previews,
// sticky stories, nav indicator, cursor, magnetic CTAs, parallax and reduced motion.
import { test, expect } from "@playwright/test";

const CASES = ["talentgraph", "apex-engine", "terranexus-ai", "liwalink-nexus"];

test.describe("command palette", () => {
  test("opens with Ctrl+K, filters, supports arrow keys and navigates", async ({ page }) => {
    await page.goto("./");
    await page.keyboard.press("Control+k");
    const pal = page.locator("dialog.palette");
    await expect(pal).toBeVisible();
    const input = pal.locator("input[role=combobox]");
    await expect(input).toBeFocused();
    expect(await pal.locator("[role=option]").count()).toBeGreaterThan(10);
    await input.fill("liwa");
    const opts = pal.locator("[role=option]");
    await expect(opts.first()).toContainText("LiwaLink");
    await expect(opts.first()).toHaveAttribute("aria-selected", "true");
    await expect(input).toHaveAttribute("aria-activedescendant", "pal-opt-0");
    await input.press("ArrowDown");
    await expect(opts.nth(1)).toHaveAttribute("aria-selected", "true");
    await input.press("ArrowUp");
    await input.press("Enter");
    await expect(page).toHaveURL(/projects\/liwalink-nexus\/$/);
  });

  test("header button opens it, Escape closes and focus returns", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    const btn = page.locator(".palette-btn");
    await btn.click();
    await expect(page.locator("dialog.palette")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.palette")).toBeHidden();
    await expect(btn).toBeFocused();
  });

  test("section entries scroll in-page and the theme action toggles theme", async ({ page }) => {
    await page.goto("./");
    await page.keyboard.press("Control+k");
    await page.locator("dialog.palette input").fill("evidence");
    await page.keyboard.press("Enter");
    await expect(page.locator("#evidence")).toBeInViewport();
    const before = await page.evaluate(() => document.documentElement.dataset.theme);
    await page.keyboard.press("Control+k");
    await page.locator("dialog.palette input").fill("theme");
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).not.toBe(before);
  });

  test("works on every case-study page", async ({ page }) => {
    for (const c of CASES) {
      await page.goto(`projects/${c}/`);
      await page.keyboard.press("Control+k");
      await page.locator("dialog.palette input").fill("projects");
      await expect(page.locator("dialog.palette [role=option]").first()).toContainText("Projects");
      await page.keyboard.press("Escape");
    }
  });
});

test.describe("project index", () => {
  test("hover shows a real screenshot preview that follows the pointer", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./#work");
    const row = page.locator("#project-grid .row").nth(1);
    await row.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    const rb = await row.boundingBox();
    await page.mouse.move(rb.x + 300, rb.y + 30);
    await page.mouse.move(rb.x + 304, rb.y + 32, { steps: 2 });
    const pv = page.locator(".index-preview");
    await expect(pv).toHaveClass(/show/);
    await expect(pv.locator("img")).toHaveAttribute("src", /apex-terminal-800\.webp$/);
    await page.mouse.move(10, 10);
    await expect(pv).not.toHaveClass(/show/);
  });

  test("keyboard focus shows the same preview; touch widths show inline thumbnails", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    await page.locator("#project-search").focus();
    // Tab through filters to the first row link
    const link = page.locator("#project-grid .row-name a").first();
    await link.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await expect(page.locator(".index-preview")).toHaveClass(/show/);
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(".row-thumb").first()).toBeVisible();
    await expect(page.locator(".index-preview")).toBeHidden();
  });

  test("rows keep stable, unique case-study links and secondary links", async ({ page }) => {
    await page.goto("./");
    const hrefs = await page.locator("#project-grid .row-name a").evaluateAll(as => as.map(a => a.getAttribute("href")));
    expect(hrefs.slice(0, 4)).toEqual(CASES.map(c => `./projects/${c}/`));
    expect(await page.locator("#project-grid .row-sub").count()).toBe(7);
  });
});

test.describe("stories, nav and motion", () => {
  test("scrolling a story step swaps the sticky screenshot and label", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    const story = page.locator(".story-tg");
    const step = story.locator(".step").nth(1);
    await step.scrollIntoViewIfNeeded();
    await page.evaluate(() => { const s = document.querySelectorAll(".story-tg .step")[1]; scrollTo(0, s.getBoundingClientRect().top + scrollY - innerHeight / 2 + s.offsetHeight / 2); });
    await expect(step).toHaveClass(/on/);
    await expect(story.locator('.frame[data-step="1"]')).toHaveClass(/on/);
    await expect(story.locator(".story-step-label")).toHaveText("Bulk COPY");
    await expect(story.locator(".story-sticky")).toBeInViewport();
  });

  test("nav indicator follows the active section and clears at the top", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    await page.locator('.nav-links a[href="#evidence"]').click();
    await expect(page.locator('.nav-links a[href="#evidence"]')).toHaveAttribute("aria-current", "true");
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.querySelector(".nav-links")).getPropertyValue("--ink-o").trim())).toBe("1");
    await page.evaluate(() => scrollTo(0, 0));
    await expect(page.locator('.nav-links a[aria-current="true"]')).toHaveCount(0);
  });

  test("desktop cursor ring labels links without hiding the native cursor", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    await expect(page.locator("html")).toHaveClass(/has-cursor/);
    const row = page.locator("#project-grid .row").first();
    await row.scrollIntoViewIfNeeded();
    await row.hover({ position: { x: 300, y: 30 } });
    await expect(page.locator(".cursor")).toHaveClass(/label/);
    await expect(page.locator(".cursor-label")).toHaveText("Open");
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".row-name a")).cursor)).not.toBe("none");
    expect(await page.evaluate(() => getComputedStyle(document.body).cursor)).not.toBe("none");
  });

  test("magnetic CTA moves toward the pointer and resets on leave", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    const cta = page.locator(".hero-ctas .btn-primary");
    await expect(page.locator(".hero-intro")).toHaveClass(/\bin\b/);
    await page.locator(".hero-intro").evaluate(el => Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished))); // entrance reveal settled
    await page.evaluate(() => document.fonts.ready.then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))); // web fonts swapped, layout stable
    const box = await cta.boundingBox();
    // raw mouse moves: locator.hover() re-scrolls a moving (magnetic) target, which made this flaky on slow runners
    await page.mouse.move(box.x + box.width - 14, box.y + box.height / 2);
    await page.mouse.move(box.x + box.width - 10, box.y + box.height / 2 + 4, { steps: 2 });
    await expect.poll(() => cta.evaluate(el => el.style.transform)).toMatch(/translate\(/);
    await page.mouse.move(5, 5);
    await expect.poll(() => cta.evaluate(el => el.style.transform)).toBe("");
  });

  test("split headings reveal and theme toggle uses an accessible label", async ({ page }) => {
    await page.goto("./");
    const title = page.locator("#work-title");
    await title.scrollIntoViewIfNeeded();
    await expect(title).toHaveClass(/in/);
    await expect(title).toHaveText("Projects");
    const t = page.locator(".theme-toggle");
    const label = await t.getAttribute("aria-label");
    await t.click();
    await expect.poll(() => t.getAttribute("aria-label")).not.toBe(label);
  });

  test("footer shows Dubai local time", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator("#dubai-time")).toHaveText(/^\d{2}:\d{2} GST$/);
  });
});

test.describe("reduced motion and touch", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test("no cursor ring, no parallax, no magnetic offset, steps fully visible", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    await expect(page.locator("html")).not.toHaveClass(/has-cursor/);
    await page.evaluate(() => scrollTo(0, document.querySelector(".story-apex").offsetTop + 400));
    await page.waitForTimeout(200);
    expect(await page.locator("[data-parallax]").evaluateAll(els => els.map(e => e.style.transform).filter(Boolean))).toEqual([]);
    const cta = page.locator(".hero-ctas .btn-primary");
    await cta.hover();
    expect(await cta.evaluate(el => el.style.transform)).toBe("");
    const op = await page.locator(".story-apex .step").last().evaluate(el => getComputedStyle(el).opacity);
    expect(Number(op)).toBe(1);
    expect(await page.locator(".split .w > span").first().evaluate(el => getComputedStyle(el).transform)).toBe("none");
  });
});

test.describe("touch device", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  test("story screenshots are inline and the palette is reachable from the menu-less header", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator(".story-tg .step-thumb").first()).toBeVisible();
    await expect(page.locator(".story-tg .story-media")).toBeHidden();
    await expect(page.locator("html")).not.toHaveClass(/has-cursor/);
    const row = page.locator("#project-grid .row-name a").first();
    await row.tap();
    await expect(page).toHaveURL(/projects\/talentgraph\/$/);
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

  test("private projects are not published anywhere", async ({ page }) => {
    for (const p of ["./", ...CASES.map(c => `projects/${c}/`)]) {
      await page.goto(p);
      const html = (await page.content()).toLowerCase();
      expect(html).not.toContain("flowrescue");
      expect(html).not.toContain("sightline");
    }
  });
});

test.describe("rev 3.0 browser-test regressions", () => {
  test("unselected schematic labels keep full opacity (AA contrast)", async ({ page }) => {
    for (const theme of ["dark", "light"]) {
      await page.addInitScript(t => localStorage.setItem("mz-theme", t), theme);
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto("./");
      await page.locator('.legend button[data-path="apex"]').click();
      const dim = page.locator(".schematic .node:not(.on)").first();
      expect(Number(await dim.evaluate(el => getComputedStyle(el).opacity))).toBe(1);
      const ink3 = await page.evaluate(() => { const d = document.createElement("span"); d.style.color = "var(--ink-3)"; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; });
      await expect.poll(() => dim.locator("text").evaluate(el => getComputedStyle(el).fill)).toBe(ink3);
    }
  });

  test("palette has a tappable close button and a touch entry point at 390 px", async ({ browser }) => {
    const ctx = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage();
    await page.goto("./");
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
      const box = await page.locator("dialog.lightbox").boundingBox();
      expect(Math.abs(box.x + box.width / 2 - w / 2)).toBeLessThan(3);
      expect(Math.abs(box.y + box.height / 2 - 450)).toBeLessThan(3);
      await page.keyboard.press("Escape");
    }
  });

  test("story tags stay inside the viewport at 320 px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("./");
    const over = await page.locator(".story-tag, .story-n").evaluateAll(els => els.filter(e => e.getBoundingClientRect().right > innerWidth).map(e => e.textContent));
    expect(over).toEqual([]);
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
});
