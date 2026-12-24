// 7.0 hybrid home: Atelier compositions + Exhibition detail rooms; privacy, palette and budgets carried over from 6R.
import { test, expect } from "@playwright/test";

const PAGES = ["./", "brief/", "projects/talentgraph/", "projects/veridian/", "projects/flowrescue-ai/", "projects/apex-engine/", "projects/terranexus-ai/", "projects/liwalink-nexus/"];
const ORDER = ["TalentGraph", "VERIDIAN", "FlowRescue AI", "APEX Engine", "TerraNexus AI", "LiwaLink Nexus", "Ava", "AIVaiter"];

test.describe("first screen", () => {
  for (const [w, h] of [[1920, 1080], [1440, 900], [1366, 768], [390, 844], [320, 700]]) {
    test(`name, role, study and the three actions are on screen at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("./");
      await expect(page.locator("h1")).toHaveText("Mohammed Zaid");
      await expect(page.locator(".hero-role")).toHaveText("Applied AI, Data Engineering & Intelligent Systems");
      await expect(page.locator(".hero-study")).toContainText("Middlesex University Dubai");
      for (const n of [/explore work/i, /^linkedin/i, /^github/i]) await expect(page.locator(".hero-acts").getByRole("link", { name: n })).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }
  test("the lineage drawing labels all four stages and reacts to the pointer", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator(".lineage title")).toContainText("robot arm");
    expect(await page.locator(".lbl [data-stage]").allTextContents()).toHaveLength(4);
    const svg = page.locator(".lineage svg"), box = await svg.boundingBox();
    await page.mouse.move(box.x + box.width * 0.9, box.y + box.height * 0.6);
    await expect(page.locator('.lbl [data-stage="3"]')).toHaveClass(/on/);
    await page.mouse.move(box.x + 10, box.y - 200);
    await expect(page.locator(".lineage")).not.toHaveClass(/focus/);
  });
  test("reduced motion: no drawing animation, nothing hidden", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" }), page = await ctx.newPage();
    await page.goto("http://localhost:4173/MyPortfolio/");
    await expect(page.locator(".lineage")).not.toHaveClass(/draw/);
    for (const el of await page.locator(".ex-zoom, .ex-txt").all()) expect(await el.evaluate(e => getComputedStyle(e).animationName)).toBe("none");
    await ctx.close();
  });
});

test.describe("selected work", () => {
  test("eight projects in the approved order, each with one result, one visual and an action", async ({ page }) => {
    await page.goto("./");
    expect(await page.locator(".ex-txt h3").allTextContents()).toEqual(ORDER);
    for (const ex of await page.locator(".ex").all()) {
      await expect(ex.locator(".ex-pitch")).toHaveCount(1);
      await expect(ex.locator(".ex-proof")).toHaveCount(1);
      await expect(ex.locator(".ex-vis .ex-zoom")).toHaveCount(1);
      await expect(ex.locator(".ex-open")).toHaveCount(1);
    }
    for (const [slug, href] of [["talentgraph", "projects/talentgraph/"], ["veridian", "projects/veridian/"], ["flowrescue-ai", "projects/flowrescue-ai/"], ["apex-engine", "projects/apex-engine/"], ["terranexus-ai", "projects/terranexus-ai/"], ["liwalink-nexus", "projects/liwalink-nexus/"]])
      await expect(page.locator(`#p-${slug} .ex-go`)).toHaveAttribute("href", `./${href}`);
    await expect(page.locator("#p-ava .ex-go")).toHaveCount(0);
    await expect(page.locator("#p-aivaiter .ex-go")).toHaveAttribute("href", "https://github.com/MohammedZaidO/aivaiter");
  });
  test("6R anchors still land and controls stay inert without JavaScript", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto("./");
    for (const id of ["explore", "cinema", "lab", "journey", "archive"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
    await expect(page.locator(".ex-open").first()).toBeHidden();
    await expect(page.locator(".ex-vis .ex-zoom").first()).toBeDisabled();
    await ctx.close();
  });
  test("results on the page match the project data", async ({ page, request }) => {
    await page.goto("./");
    await expect(page.locator("#p-talentgraph .ex-proof strong")).toHaveText("137,016 / 137,019");
    await expect(page.locator("#p-veridian .ex-proof strong")).toHaveText("34 / 34");
    await expect(page.locator("#p-flowrescue-ai .ex-proof strong")).toHaveText("1 × 200, 3 × 409");
    await expect(page.locator("#p-apex-engine .ex-proof strong")).toHaveText("30.73 ms");
    await expect(page.locator("#p-ava .ex-proof strong")).toHaveCount(0);
    await expect(page.locator("#p-aivaiter .ex-proof strong")).toHaveCount(0);
  });
  for (const via of ["visual", "details", "keyboard"]) test(`detail room opens from the ${via}, closes and returns focus`, async ({ page }) => {
    await page.goto("./");
    const ex = page.locator("#p-veridian"), dlg = ex.locator("dialog.room");
    const opener = via === "visual" ? ex.locator(".ex-vis .ex-zoom") : ex.locator(".ex-open");
    if (via === "keyboard") { await opener.focus(); await page.keyboard.press("Enter"); } else await opener.click();
    await expect(dlg).toHaveJSProperty("open", true);
    await expect(dlg.locator(".room-close")).toBeFocused();
    await expect(dlg.locator(".room-art img")).toHaveCount(1);
    await expect(dlg.locator(".room-ev li")).not.toHaveCount(0);
    await expect(dlg.locator('a[href*="github.com"]')).toHaveCount(0);
    if (via === "visual") await dlg.locator(".room-close").click(); else await page.keyboard.press("Escape");
    await expect(dlg).toHaveJSProperty("open", false);
    await expect(opener).toBeFocused();
  });
  test("APEX integrity lab writes a receipt for every update", async ({ page }) => {
    await page.goto("./#integrity-lab");
    for (const k of ["dup", "gap", "late"]) await page.locator(`[data-send="${k}"]`).click();
    await expect(page.locator(".labx-log li")).not.toHaveCount(0);
  });
});

test.describe("phones", () => {
  test("swipeable gallery with a picker keeps every project's name, result and actions", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./");
    const chips = page.locator(".ex-pick .chip");
    expect(await chips.allTextContents()).toEqual(ORDER);
    await expect(chips.first()).toHaveAttribute("aria-pressed", "true");
    await chips.nth(3).click();
    await expect(page.locator("#p-apex-engine .ex-txt h3")).toBeInViewport();
    await expect(chips.nth(3)).toHaveAttribute("aria-pressed", "true");
    for (const ex of await page.locator(".ex").all()) for (const s of [".ex-txt h3", ".ex-proof", ".ex-open"]) await expect(ex.locator(s)).toHaveCount(1);
    const h = await page.locator("#work").evaluate(e => e.offsetHeight / innerHeight);
    expect(h).toBeLessThan(1.6);
  });
  test("desktop hides the picker and stacks the rows", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    await expect(page.locator(".ex-pick")).toBeHidden();
    expect(await page.locator(".ex-list").evaluate(e => getComputedStyle(e).display)).not.toBe("flex");
  });
  test("detail room works by touch", async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }), page = await ctx.newPage();
    await page.goto("http://localhost:4173/MyPortfolio/");
    await page.locator("#p-talentgraph .ex-open").tap();
    await expect(page.locator("#d-talentgraph")).toHaveJSProperty("open", true);
    await page.locator("#d-talentgraph .room-close").tap();
    await expect(page.locator("#d-talentgraph")).toHaveJSProperty("open", false);
    await ctx.close();
  });
});

test.describe("navigation", () => {
  test("capsule has Home, Work, About, Contact on every page and the indicator follows the section", async ({ page }) => {
    for (const u of PAGES) { await page.goto(u); expect(await page.locator("#site-menu > li > a").allTextContents(), u).toEqual(["Home", "Work", "About", "Contact"]); }
    await page.goto("./");
    await page.locator("#about").scrollIntoViewIfNeeded();
    await expect(page.locator('#site-menu a[href="#about"]')).toHaveAttribute("aria-current", "true");
  });
  test("command palette filters with arrow keys and opens a private case study", async ({ page }) => {
    await page.goto("./");
    await page.keyboard.press("Control+k");
    const pal = page.locator("dialog.palette"), input = pal.locator("input[role=combobox]");
    await expect(input).toBeFocused();
    await input.fill("veridian");
    await expect(pal.locator("[role=option]").first()).toContainText("VERIDIAN");
    await expect(input).toHaveAttribute("aria-activedescendant", "pal-0");
    await input.press("Enter");
    await expect(page).toHaveURL(/projects\/veridian\/$/);
  });

  test("palette works on every page and the theme action toggles theme", async ({ page }) => {
    for (const p of PAGES) {
      await page.goto(p);
      await page.keyboard.press("Control+k");
      expect(await page.locator("dialog.palette [role=option]").count(), p).toBeGreaterThan(5);
      await page.keyboard.press("Escape");
    }
    const before = await page.evaluate(() => document.documentElement.dataset.theme);
    await page.keyboard.press("Control+k");
    await page.locator("dialog.palette input").fill("theme");
    await page.keyboard.press("Enter");
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.theme)).not.toBe(before);
    await page.reload();
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).not.toBe(before);
  });

  test("skip link focuses main; direct case URLs and back/forward work", async ({ page }) => {
    await page.goto("./");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
    await page.goto("projects/flowrescue-ai/");
    await expect(page.locator("h1")).toContainText("FlowRescue");
    await page.goto("brief/");
    await page.goBack();
    await expect(page).toHaveURL(/flowrescue-ai\/$/);
    await page.goForward();
    await expect(page).toHaveURL(/brief\/$/);
  });

  test("footer shows Dubai local time", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator("#dubai-time")).toHaveText(/^\d{2}:\d{2} in Dubai$/);
  });
});

test.describe("recruiter brief and private case studies", () => {
  test("brief lists six projects with provenance and contact", async ({ page }) => {
    await page.goto("brief/");
    await expect(page.locator(".bp-list li")).toHaveCount(6);
    expect(await page.locator(".bp-list .prov").count()).toBeGreaterThan(0);
    await expect(page.locator('main a[href*="linkedin.com"]').first()).toBeVisible();
    await expect(page.locator('main a[href="https://github.com/MohammedZaidO"]').first()).toBeVisible();
  });

  test("VERIDIAN and FlowRescue publish no repository links or competition material", async ({ page }) => {
    for (const slug of ["veridian", "flowrescue-ai"]) {
      await page.goto(`projects/${slug}/`);
      const hrefs = await page.locator("a[href]").evaluateAll(as => as.map(a => a.href.toLowerCase()));
      expect(hrefs.filter(h => /github\.com\/mohammedzaido\/(veridian|flowrescue)/.test(h)), slug).toEqual([]);
      const html = (await page.content()).toLowerCase();
      for (const bad of ["shealth", "m01141175", "api_key", "password"]) expect(html, `${slug}: ${bad}`).not.toContain(bad);
      await expect(page.locator("main")).toContainText(/synthetic/i);
    }
    await expect(page.locator("main")).toContainText("not clinically validated");
  });

  test("SIGHTLINE appears on no page", async ({ page }) => {
    for (const p of PAGES) {
      await page.goto(p);
      expect((await page.content()).toLowerCase(), p).not.toContain("sightline");
    }
  });
});


test.describe("budgets and privacy", () => {
  test("GitHub snapshot is valid JSON and the home page needs no API calls", async ({ page, request }) => {
    const res = await request.get("data/github.json");
    expect(res.status()).toBe(200);
    expect(typeof (await res.json())).toBe("object");
    const calls = [];
    page.on("request", r => { if (/api\.github\.com/.test(r.url())) calls.push(r.url()); });
    await page.goto("./", { waitUntil: "networkidle" });
    expect(calls).toEqual([]);
  });
  test("no video or caption requests while scrolling the whole page", async ({ page }) => {
    const media = [];
    page.on("request", r => { if (/\.(mp4|webm|m3u8|vtt|srt)(\?|$)|\/media\//.test(r.url())) media.push(r.url()); });
    await page.goto("./", { waitUntil: "networkidle" });
    await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(400);
    await expect(page.locator(".reel-play")).toHaveCount(0);
    expect(media).toEqual([]);
  });

  test("career data renders only published entries", async ({ page }) => {
    await page.goto("./#contact");
    const about = page.locator("#contact .about-facts");
    await expect(about).toContainText("Middlesex University Dubai");
    await expect(about).not.toContainText("Internship");
    await expect(about.getByRole("link", { name: "60-second brief" })).toHaveCount(1);
  });
  test("home page stays compact", async ({ page }) => {
    for (const [w, h, max] of [[1440, 900, 10], [390, 844, 7]]) { await page.setViewportSize({ width: w, height: h }); await page.goto("./"); expect(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toBeLessThan(max); }
  });
});
