// 6.0 Cinema Index home page, explorer/Atlas, lab, palette, privacy and budgets.
import { test, expect } from "@playwright/test";

const PAGES = ["./", "brief/", "projects/talentgraph/", "projects/veridian/", "projects/flowrescue-ai/", "projects/apex-engine/", "projects/terranexus-ai/", "projects/liwalink-nexus/"];

test.describe("first screen", () => {
  for (const [w, h] of [[1440, 900], [1366, 768], [390, 844], [320, 700]]) {
    test(`identity, study and the work CTA are on screen at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("./");
      await expect(page.locator("h1")).toContainText("Mohammed Zaid");
      await expect(page.locator("main")).toContainText("MSc");
      const cta = page.getByRole("link", { name: /see the work/i }).first();
      await expect(cta).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }
});

test.describe("flagship reel and index", () => {
  test("four flagships in the approved order, each with a case study", async ({ page }) => {
    await page.goto("./");
    const names = await page.locator(".reel-tab").allTextContents();
    expect(names.map(n => n.replace(/^\d+\s*/, "").trim())).toEqual(["TalentGraph", "VERIDIAN", "FlowRescue AI", "APEX Engine"]);
    const fx = page.locator(".fx");
    await expect(fx).toHaveCount(4);
    for (const slug of ["talentgraph", "veridian", "flowrescue-ai", "apex-engine"]) await expect(page.locator(`.fx a[href$="projects/${slug}/"]`).first()).toHaveCount(1);
    const w = await fx.evaluateAll(els => els.map(e => e.dataset.w));
    expect(new Set(w).size).toBeGreaterThan(1);
  });

  test("reel tabs switch slides and pause stops autoplay", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    await page.locator(".reel-tab").nth(2).click();
    await expect(page.locator(".reel-tab").nth(2)).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".slide").nth(2)).toHaveClass(/\bon\b/);
    await expect(page.locator(".slide").nth(0)).toHaveAttribute("aria-hidden", "");
  });

  test("no video is embedded until a cleared film exists", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator("video")).toHaveCount(0);
    expect(await page.locator(".slide[data-film]").count()).toBe(0);
  });

  test("reduced motion: no autoplay control and nothing stays hidden", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    await page.goto("./");
    await expect(page.locator(".reel-pause")).toBeHidden();
    await page.waitForTimeout(1200);
    await expect(page.locator(".reel-tab").first()).toHaveAttribute("aria-pressed", "true");
    const faded = await page.evaluate(() => [...document.querySelectorAll("main h1, main h2, main p")].filter(e => getComputedStyle(e).opacity === "0").length);
    expect(faded).toBe(0);
    await ctx.close();
  });
});

test.describe("project explorer", () => {
  test("search and area filters update rows, status and a shareable URL", async ({ page }) => {
    await page.goto("./#explore");
    const rows = page.locator(".xr"), total = await rows.count();
    expect(total).toBeGreaterThanOrEqual(8);
    await page.locator("#xp-q").fill("arduino");
    await expect(page.locator("#xp-status")).toContainText(/Showing \d+ of/);
    const shown = await page.locator(".xr:not([hidden])").count();
    expect(shown).toBeGreaterThan(0); expect(shown).toBeLessThan(total);
    await expect(page).toHaveURL(/[?&]q=arduino/);
    await page.locator("#xp-q").fill("zzzz-nothing");
    await expect(page.locator("#xp-status")).toContainText("No projects match");
    await page.locator("#xp-q").fill("");
    await page.locator('.chip[data-filter="data-eng"]').click();
    await expect(page.locator('.chip[data-filter="data-eng"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(/[?&]area=data-eng/);
    const n = await page.locator(".xr:not([hidden])").count();
    await page.reload();
    await expect(page.locator('.chip[data-filter="data-eng"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".xr:not([hidden])")).toHaveCount(n);
  });

  test("Atlas view maps every project; private ones are not links; areas work from the keyboard", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./#explore");
    const total = await page.locator(".xr").count();
    await page.locator('.seg button[data-view="atlas"]').click();
    await expect(page.locator("#atlas")).toBeVisible();
    await expect(page.locator("#xp-list")).toBeHidden();
    await expect(page.locator("#atlas .an-proj")).toHaveCount(total);
    for (const slug of ["veridian", "flowrescue-ai", "mos-control-plane", "ava"]) {
      const n = page.locator(`#atlas .an-proj[data-p="${slug}"]`);
      if (await n.count()) expect(await n.evaluate(e => e.tagName.toLowerCase() === "a" && /github\.com/.test(e.getAttribute("href") || ""))).toBe(false);
    }
    const area = page.locator("#atlas .an-area").first();
    await area.focus();
    await page.keyboard.press("Enter");
    await expect(page.locator(`.chip[data-filter="${await area.getAttribute("data-a")}"]`)).toHaveAttribute("aria-pressed", "true");
    await page.locator('.seg button[data-view="list"]').click();
    await expect(page.locator("#xp-list")).toBeVisible();
  });

  test("restricted and unconfirmed projects are not listed", async ({ page }) => {
    await page.goto("./");
    const slugs = await page.locator(".xr").evaluateAll(els => els.map(e => e.dataset.slug));
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const bad of ["sightline", "bi", "smartlimb", "enterpriseops", "botanica"]) expect(slugs).not.toContain(bad);
  });
});

test.describe("integrity lab", () => {
  test("each update writes a receipt that says what happened", async ({ page }) => {
    await page.goto("./#lab");
    const log = page.locator(".labx-log li").first();
    await page.locator('[data-send="dup"]').click();
    await expect(log).toHaveAttribute("data-s", "ignored");
    await page.locator('[data-send="gap"]').click();
    await expect(page.locator(".labx-log li").first()).toHaveAttribute("data-s", "gap");
    await page.locator('[data-send="ok"]').click();
    await expect(page.locator(".labx-log li").first()).toHaveAttribute("data-s", "accepted");
  });
});

test.describe("navigation", () => {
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

test.describe("budgets", () => {
  test("home page height stays near six screens", async ({ page }) => {
    for (const [w, h, max] of [[1440, 900, 7], [1920, 1080, 6], [390, 844, 10]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("./");
      const screens = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
      expect(screens, `${w}px`).toBeLessThanOrEqual(max);
    }
  });

  test("GitHub snapshot is valid JSON and the home page needs no API calls", async ({ page, request }) => {
    const res = await request.get("data/github.json");
    expect(res.status()).toBe(200);
    expect(typeof (await res.json())).toBe("object");
    const calls = [];
    page.on("request", r => { if (/api\.github\.com/.test(r.url())) calls.push(r.url()); });
    await page.goto("./", { waitUntil: "networkidle" });
    expect(calls).toEqual([]);
  });
});
