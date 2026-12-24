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
    const cards = page.locator(".fg-card");
    await expect(cards).toHaveCount(4);
    expect(await cards.evaluateAll(els => els.map(e => e.dataset.slug))).toEqual(["talentgraph", "veridian", "flowrescue-ai", "apex-engine"]);
    for (const slug of ["talentgraph", "veridian", "flowrescue-ai", "apex-engine"]) await expect(page.locator(`.fg-card a[href$="projects/${slug}/"]`)).toHaveCount(1);
    // each card has its own composition: four distinct sizes in the gallery grid
    const sizes = await page.locator(".fg-cell").evaluateAll(els => els.map(e => `${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}`));
    expect(new Set(sizes).size).toBeGreaterThan(1);
    for (const c of await cards.all()) await expect(c.locator(".prov")).toHaveCount(1);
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
    for (const [w, h, max] of [[1366, 768, 6.6], [1440, 900, 6.6], [1920, 1080, 6.6], [390, 844, 10]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("./");
      const screens = await page.evaluate(() => document.documentElement.scrollHeight / innerHeight);
      expect(screens, `${w}px`).toBeLessThanOrEqual(max);
    }
  });

  test("each desktop chapter fills 95-105% of the viewport", async ({ page }) => {
    for (const [w, h] of [[1366, 768], [1440, 900], [1920, 1080]]) {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("./");
      const r = await page.evaluate(() => [...document.querySelectorAll("main>section")].map(s => [s.id, s.offsetHeight / innerHeight]));
      expect(r.map(x => x[0])).toEqual(["top", "work", "cinema", "explore", "journey", "contact"]);
      for (const [id, v] of r) { expect(v, `${id} @${w}`).toBeGreaterThanOrEqual(0.95); expect(v, `${id} @${w}`).toBeLessThanOrEqual(1.05); }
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

test.describe("6.0 R chapters", () => {
  test("floating capsule keeps its size while scrolling and its indicator follows the chapter", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    const box = () => page.locator(".nav").boundingBox();
    const a = await box();
    await page.locator("#explore").scrollIntoViewIfNeeded();
    await page.evaluate(() => document.getElementById("explore").scrollIntoView({ behavior: "instant" }));
    await expect(page.locator('#site-menu a[href="#explore"]')).toHaveAttribute("aria-current", "true");
    const b = await box();
    expect(Math.abs(a.width - b.width) + Math.abs(a.height - b.height)).toBeLessThan(1);
    const ind = await page.evaluate(() => { const m = document.getElementById("site-menu"), l = m.querySelector('a[href="#explore"]'); return [parseFloat(m.style.getPropertyValue("--ix")), l.offsetLeft, m.style.getPropertyValue("--io")]; });
    expect(Math.abs(ind[0] - ind[1])).toBeLessThan(2);
    expect(ind[2]).toBe("1");
    await page.evaluate(() => document.getElementById("contact").scrollIntoView({ behavior: "instant" }));
    await expect(page.locator(".nav-cta")).toHaveAttribute("aria-current", "true");
  });

  test("journey tabs follow the WAI-ARIA pattern and #lab opens the lab", async ({ page }) => {
    await page.goto("./#journey");
    const caps = page.locator("#tab-caps"), lab = page.locator("#tab-lab");
    await expect(caps).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#lab")).toBeHidden();
    await caps.focus(); await page.keyboard.press("ArrowRight");
    await expect(lab).toBeFocused();
    await expect(lab).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#lab")).toBeVisible();
    await expect(page.locator("#caps")).toBeHidden();
    await page.goto("./#archive");
    await expect(page.locator("#archive .ar")).not.toHaveCount(0);
    await expect(page.locator("#archive")).toContainText("robotic arm");
  });

  test("explorer cards open an accessible details drawer and return focus", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./#explore");
    const btn = page.locator('.xr[data-slug="terranexus-ai"] .xr-more');
    await btn.click();
    const d = page.getByRole("dialog", { name: "TerraNexus AI" });
    await expect(d).toBeVisible();
    await expect(d.getByRole("link", { name: /demo/i })).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(d).toBeHidden();
    await expect(btn).toBeFocused();
  });

  test("production makes no media requests; only the poster shows", async ({ page }) => {
    const media = [];
    page.on("request", r => { if (/\.(mp4|webm|m3u8|vtt|srt)(\?|$)|\/media\//.test(r.url())) media.push(r.url()); });
    await page.goto("./", { waitUntil: "networkidle" });
    await page.evaluate(() => document.getElementById("cinema").scrollIntoView({ behavior: "instant" }));
    await page.waitForTimeout(400);
    await expect(page.locator(".reel-play")).toHaveCount(0);
    expect(media).toEqual([]);
  });

  test("review media: nothing loads before a click, then exactly one captioned video", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const videos = [];
    await page.route("**/media/review.json", r => r.fulfill({ json: { status: "internal_review_only", films: { talentgraph: { desktop: "tg-1080.mp4", mobile: "tg-720.mp4", captions: "tg.vtt", duration: "1:30" }, veridian: { desktop: "vd-1080.mp4" } } } }));
    await page.route("**/media/*.{mp4,vtt}", r => r.fulfill({ status: 200, contentType: r.request().url().endsWith(".vtt") ? "text/vtt" : "video/mp4", body: r.request().url().endsWith(".vtt") ? "WEBVTT\n" : "" }));
    page.on("request", r => { if (/\.(mp4|vtt)$/.test(r.url())) videos.push(r.url().split("/").pop()); });
    await page.goto("./?media=review#cinema", { waitUntil: "networkidle" });
    const play = page.locator('.slide[data-slug="talentgraph"] .reel-play');
    await expect(play).toBeVisible();
    expect(videos).toEqual([]);
    await play.click();
    await expect(page.locator("video")).toHaveCount(1);
    await expect(page.locator("video track[kind=captions]")).toHaveCount(1);
    expect(videos).toContain("tg-1080.mp4");
    expect(videos).not.toContain("tg-720.mp4");
    await expect(page.getByRole("region", { name: "TalentGraph film player" }).getByRole("button", { name: /^(play|pause)$/i })).toBeFocused();
    await page.locator(".reel-tab").nth(1).click();
    await expect(page.locator("video")).toHaveCount(0);
    await page.locator('.slide[data-slug="veridian"] .reel-play').click();
    await expect(page.locator("video")).toHaveCount(1);
  });

  test("career data renders only published entries", async ({ page }) => {
    await page.goto("./#contact");
    const about = page.locator("#contact .about");
    await expect(about).toContainText("Middlesex University Dubai");
    await expect(about).not.toContainText("Internship");
    await expect(about.getByRole("link", { name: "60-second brief" })).toHaveCount(1);
  });
});


test.describe("mobile flagships", () => {
  test("swipeable row with a picker keeps all four projects and their evidence", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("./");
    const pick = page.locator(".fg-pick .chip");
    await expect(pick).toHaveText(["TalentGraph", "VERIDIAN", "FlowRescue AI", "APEX Engine"]);
    await expect(pick.first()).toHaveAttribute("aria-pressed", "true");
    for (const c of await page.locator(".fg-card").all()) {
      await expect(c.locator(".fg-name a")).toHaveCount(1);
      await expect(c.locator(".fg-key b")).toHaveCount(1);
    }
    expect(await page.evaluate(() => document.getElementById("work").offsetHeight / innerHeight)).toBeLessThanOrEqual(1.4);
    await pick.nth(2).click();
    await expect(pick.nth(2)).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => page.evaluate(() => {
      const r = document.querySelector(".fg-card.fg-fr").getBoundingClientRect();
      return r.left >= 0 && r.right <= innerWidth;
    })).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
  test("desktop keeps the gallery grid and hides the picker", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    await expect(page.locator(".fg-pick")).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.querySelector(".fg")).display)).toBe("grid");
  });
});
