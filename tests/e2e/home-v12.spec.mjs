// 12.1 Console home: hero, 3D model, evidence log, colour-coded results, stacked work; privacy and budgets carried over from 7.0.
import { test, expect } from "@playwright/test";

const PAGES = ["./", "brief/", "projects/talentgraph/", "projects/veridian/", "projects/flowrescue-ai/", "projects/apex-engine/", "projects/terranexus-ai/", "projects/liwalink-nexus/"];
const CASES = PAGES.slice(1);
const ORDER = ["TalentGraph", "VERIDIAN", "FlowRescue AI", "APEX Engine", "TerraNexus AI", "LiwaLink Nexus"];
const RESULTS = {
  talentgraph: ["137,016 / 137,019", "rec"], veridian: ["34 / 34", "syn"], "flowrescue-ai": ["1 × 200, 3 × 409", "bench"],
  "apex-engine": ["30.73 ms", "bench"], "terranexus-ai": ["34 packets", "rec"], "liwalink-nexus": ["AED 9,247 vs 7,395", "syn"],
};
const LABEL = { rec: "Recorded run", bench: "Controlled local benchmark", syn: "Synthetic workload" };

test.describe("first screen", () => {
  for (const [w, h] of [[1920, 1080], [1440, 900], [1366, 768], [390, 844], [320, 700]]) {
    test(`name, role and the three actions are on screen at ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.goto("./");
      await expect(page.locator("h1")).toHaveAccessibleName("Mohammed Zaid");
      await expect(page.locator(".eyebrow")).toContainText("AI & Data Engineer");
      for (const n of [/message me on linkedin/i, /see my work/i, /^github/i]) await expect(page.locator(".h-cta").getByRole("link", { name: n })).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    });
  }
  test("3D model has five labelled stages that switch by click", async ({ page }) => {
    await page.goto("./");
    const btns = page.locator(".orb-stage button");
    await expect(btns).toHaveText(["Robotics", "Edge", "Data", "AI", "Optimise"]);
    await btns.nth(2).click();
    await expect(btns.nth(2)).toHaveAttribute("aria-pressed", "true");
    await expect(btns.nth(0)).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator(".orb-n")).toHaveText("03");
  });
  test("Dubai clock ticks in the status bar", async ({ page }) => {
    await page.goto("./");
    await expect(page.locator(".clock")).toHaveText(/^GST \d{2}:\d{2}:\d{2}$/);
  });
});

test.describe("evidence and colour code", () => {
  test("evidence log lists one PASS per featured project with its evidence type", async ({ page }) => {
    await page.goto("./");
    const rows = page.locator(".cn-log li");
    await expect(rows).toHaveCount(6);
    for (const [i, [slug, [, ev]]] of Object.entries(RESULTS).entries()) {
      await expect(rows.nth(i).locator("b")).toHaveText(slug);
      await expect(rows.nth(i).locator(".st")).toHaveText("PASS");
      await expect(rows.nth(i).locator(".ev")).toHaveAttribute("data-ev", ev);
    }
  });
  test("each evidence type has one fixed colour, distinct from the others and from the action colour", async ({ page }) => {
    for (const theme of ["dark", "light"]) {
      await page.addInitScript(t => localStorage.setItem("mz-theme", t), theme);
      await page.goto("./");
      const col = await page.evaluate(() => {
        const out = {};
        for (const el of document.querySelectorAll(".ev[data-ev]")) (out[el.dataset.ev] ??= new Set()).add(getComputedStyle(el).color);
        out.acc = new Set([getComputedStyle(document.querySelector(".h-cta .btn")).backgroundColor]);
        return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, [...v]]));
      });
      for (const k of ["rec", "bench", "syn"]) expect(col[k], `${theme} ${k}`).toHaveLength(1);
      expect(new Set([col.rec[0], col.bench[0], col.syn[0], col.acc[0]]).size, theme).toBe(4);
    }
  });
});

test.describe("selected work", () => {
  test("six projects in the approved order, each with pitch, result, stack and case study", async ({ page }) => {
    await page.goto("./");
    expect(await page.locator(".p-title").allTextContents()).toEqual(ORDER);
    for (const slug of Object.keys(RESULTS)) {
      const p = page.locator(`#p-${slug}`);
      for (const s of [".p-pitch", ".p-metric strong", ".chips", ".p-shot img"]) await expect(p.locator(s), `${slug} ${s}`).toHaveCount(1);
      await expect(p.getByRole("link", { name: /case study/i })).toHaveAttribute("href", `projects/${slug}/`);
    }
  });
  test("results and evidence labels match the project data", async ({ page }) => {
    await page.goto("./");
    for (const [slug, [v, ev]] of Object.entries(RESULTS)) {
      const m = page.locator(`#p-${slug} .p-metric`);
      await expect(m.locator("strong")).toHaveText(v);
      await expect(m).toHaveAttribute("data-ev", ev);
      await expect(m.locator(".ev")).toHaveText(LABEL[ev]);
    }
  });
  test("private case studies link no repository; public ones link code", async ({ page }) => {
    await page.goto("./");
    for (const slug of ["veridian", "flowrescue-ai"]) await expect(page.locator(`#p-${slug} a[href*="github.com"]`)).toHaveCount(0);
    for (const slug of ["talentgraph", "apex-engine", "terranexus-ai", "liwalink-nexus"]) await expect(page.locator(`#p-${slug}`).getByRole("link", { name: /^code/i })).toHaveCount(1);
  });
  test("synced GitHub releases show on the cards", async ({ page, request }) => {
    const data = await (await request.get("data/github.json")).json();
    await page.goto("./");
    const tag = data.repos?.TalentGraph?.release?.tag || data.repos?.TalentGraph?.latestRelease?.tag;
    const label = await page.locator('#p-talentgraph [data-gh="TalentGraph"]').textContent();
    expect(label).toMatch(/^v\d|^Updated/);
    if (tag) expect(tag).toContain(label);
  });
  test("more work: five entries, Ava without a link and AIVaiter linking its repo", async ({ page }) => {
    await page.goto("./");
    const rows = page.locator(".m-row");
    await expect(rows).toHaveCount(5);
    await expect(rows.filter({ hasText: "Ava AI" }).locator("a")).toHaveCount(0);
    await expect(rows.filter({ hasText: "AIVaiter" }).locator("a")).toHaveAttribute("href", "https://github.com/MohammedZaidO/aivaiter");
    for (const r of await rows.locator("p").all()) expect(await r.textContent()).not.toMatch(/\d+(\.\d+)?\s?%|\d{3,}/);
  });
  test("desktop stacks the project cards as you scroll", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    await expect(page.locator(".w-list")).toHaveClass(/stack/);
    expect(await page.locator("#p-veridian").evaluate(e => getComputedStyle(e).position)).toBe("sticky");
  });
});

test.describe("motion fallbacks", () => {
  test("reduced motion: final numbers, no letter split, no smooth scroll", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" }), page = await ctx.newPage();
    await page.goto("http://localhost:4173/MyPortfolio/");
    expect(await page.locator(".stat strong").allTextContents()).toEqual(["137,016", "34 / 34", "30.73 ms", "34 packets"]);
    await expect(page.locator(".h-line .ch")).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.classList.contains("lenis"))).toBe(false);
    await ctx.close();
  });
  test("without JavaScript every section, result and link is present", async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false }), page = await ctx.newPage();
    await page.goto("http://localhost:4173/MyPortfolio/");
    for (const id of ["about", "work", "journey", "contact"]) await expect(page.locator(`#${id}`)).toBeVisible();
    await expect(page.locator(".panel")).toHaveCount(6);
    for (const [slug, [v]] of Object.entries(RESULTS)) await expect(page.locator(`#p-${slug} .p-metric strong`)).toHaveText(v);
    await expect(page.locator(".p-title").first()).toBeVisible();
    await ctx.close();
  });
  test("without WebGL the hero still shows its frame, caption and stage buttons", async ({ browser }) => {
    const ctx = await browser.newContext(), page = await ctx.newPage();
    await page.addInitScript(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; });
    const errors = []; page.on("pageerror", e => errors.push(e.message));
    await page.goto("http://localhost:4173/MyPortfolio/");
    await expect(page.locator(".orb")).toBeVisible();
    await expect(page.locator(".orb-stage button")).toHaveCount(5);
    expect(errors).toEqual([]);
    await ctx.close();
  });
});

test.describe("navigation", () => {
  test("numbered section links and the indicator follows the section", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    expect(await page.locator("#nav-menu a").allTextContents()).toEqual(["01About", "02Work", "03Skills", "05Journey", "06Contact"]);
    await page.locator("#journey").scrollIntoViewIfNeeded();
    await expect(page.locator('#nav-menu a[href="#journey"]')).toHaveAttribute("aria-current", "true");
  });
  test("case pages keep Home, Work, About, Contact and their anchors land on the home page", async ({ page }) => {
    for (const u of CASES) { await page.goto(u); expect(await page.locator("#site-menu > li > a").allTextContents(), u).toEqual(["Home", "Work", "About", "Contact"]); }
    await page.goto("projects/talentgraph/");
    await page.locator('#site-menu a[href$="#work"]').click();
    await expect(page).toHaveURL(/MyPortfolio\/#work$/);
    await expect(page.locator("#work")).toBeInViewport({ ratio: 0.05 });
  });
  test("command palette works on every case page and the theme action toggles theme", async ({ page }) => {
    for (const p of CASES) {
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
  });
  test("home theme switch persists across reload and pages", async ({ page }) => {
    await page.goto("./");
    const before = await page.evaluate(() => document.documentElement.dataset.theme);
    await page.locator(".theme").click();
    await page.reload();
    const after = await page.evaluate(() => document.documentElement.dataset.theme);
    expect(after).not.toBe(before);
    await page.goto("projects/talentgraph/");
    expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(after);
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
    for (const p of PAGES) { await page.goto(p); expect((await page.content()).toLowerCase(), p).not.toContain("sightline"); }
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
    expect(media).toEqual([]);
  });
  test("only published career facts render; CV, email and internship stay hidden", async ({ page }) => {
    await page.goto("./");
    const main = page.locator("main");
    await expect(main).toContainText("Middlesex University Dubai");
    await expect(main).toContainText("Tatweer Hackathon");
    await expect(main).not.toContainText(/internship/i);
    await expect(page.locator('a[href^="mailto:"], a[href$=".pdf"]')).toHaveCount(0);
    await expect(page.locator("#contact").getByRole("link", { name: /60-second brief/i })).toHaveCount(1);
  });
  test("home page stays compact", async ({ page }) => {
    for (const [w, h, max] of [[1440, 900, 12], [390, 844, 17]]) { await page.setViewportSize({ width: w, height: h }); await page.goto("./"); expect(await page.evaluate(() => document.documentElement.scrollHeight / innerHeight)).toBeLessThan(max); }
  });
});

test.describe("project index rail", () => {
  test("lists the six projects, links each to its card and steps with the arrows", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    const cards = page.locator(".rail .rc:not([aria-hidden]) a");
    await expect(cards).toHaveCount(6);
    for (const [i, slug] of ["talentgraph", "veridian", "flowrescue-ai", "apex-engine", "terranexus-ai", "liwalink-nexus"].entries())
      await expect(cards.nth(i)).toHaveAttribute("href", `#p-${slug}`);
    await page.locator(".rail").scrollIntoViewIfNeeded();
    await expect(page.locator(".rail-n")).toHaveText("01");
    await page.getByRole("button", { name: "Next project" }).click();
    await expect(page.locator(".rail-n")).toHaveText("02");
    await page.getByRole("button", { name: "Previous project" }).click();
    await page.getByRole("button", { name: "Previous project" }).click();
    await expect(page.locator(".rail-n")).toHaveText("06");
  });
});

test.describe("project scenes", () => {
  test("each project card has one decorative looping scene with a caption", async ({ page }) => {
    await page.goto("./");
    const scenes = page.locator(".panel .p-scene");
    await expect(scenes).toHaveCount(6);
    for (let i = 0; i < 6; i++) {
      await expect(scenes.nth(i)).toHaveAttribute("aria-hidden", "true");
      await expect(scenes.nth(i).locator("figcaption")).not.toBeEmpty();
    }
    await scenes.first().scrollIntoViewIfNeeded();
    await expect(scenes.first()).toHaveClass(/run/);
  });
});

test.describe("skills trace", () => {
  test("picking a skill highlights only the projects that use it", async ({ page }) => {
    await page.goto("./");
    await expect(page.getByRole("button", { name: /^Python/ })).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".sk-proj li.on")).toHaveCount(6);
    await page.getByRole("button", { name: /^OR-Tools/ }).click();
    await expect(page.getByRole("button", { name: /^Python/ })).toHaveAttribute("aria-pressed", "false");
    await expect(page.locator(".sk-name")).toHaveText("OR-Tools");
    await expect(page.locator(".sk-cnt")).toHaveText("Used in 2 of 11 projects");
    expect(await page.locator(".sk-proj li.on").allTextContents()).toEqual(["FlowRescue AI", "LiwaLink Nexus"]);
  });

  test("hovering previews a skill without changing the selection", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    await page.locator("#skills").scrollIntoViewIfNeeded();
    await page.getByRole("button", { name: /^HiGHS/ }).hover();
    await expect(page.locator(".sk-name")).toHaveText("HiGHS");
    await expect(page.getByRole("button", { name: /^Python/ })).toHaveAttribute("aria-pressed", "true");
    await page.mouse.move(2, 2);
    await expect(page.locator(".sk-name")).toHaveText("Python");
  });
});
