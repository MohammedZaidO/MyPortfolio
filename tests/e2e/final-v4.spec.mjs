// rev 4.0 final — recruiter-first homepage, verified journey, project briefs and gallery stepping.
import { test, expect } from "@playwright/test";

const cases = ["talentgraph", "apex-engine", "terranexus-ai", "liwalink-nexus"];

test.describe("recruiter homepage", () => {
  test("the first screen states study, core tools and contact", async ({ page }) => {
    for (const [width, height] of [[1440, 900], [390, 844]]) {
      await page.setViewportSize({ width, height });
      await page.goto("./");
      const g = page.locator(".glance");
      for (const t of ["MSc Data Science & AI", "Middlesex University Dubai", "Python", "SQL", "PostgreSQL", "Power BI"]) await expect(g).toContainText(t);
      await expect(page.locator('.hero-ctas a[href="#work"]')).toBeVisible();
      await expect(page.locator('.hero-ctas a[href="https://www.linkedin.com/in/mohammedzaidmz/"]')).toBeVisible();
      await expect(page.locator('.hero-ctas a[href="https://github.com/MohammedZaidO"]')).toBeVisible();
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("./");
    await expect(page.locator(".glance")).toBeInViewport();
    await expect(page.locator(".hero-ctas .btn-primary")).toBeInViewport();
  });

  test("projects and problems come before the journey, and each problem links a case study", async ({ page }) => {
    await page.goto("./");
    const order = await page.evaluate(() => [...document.querySelectorAll("main > section[id]")].map(s => s.id));
    expect(order.indexOf("work")).toBeLessThan(order.indexOf("journey"));
    expect(order.indexOf("solve")).toBeLessThan(order.indexOf("journey"));
    const links = await page.locator("#solve .solve-item a").evaluateAll(as => as.map(a => a.getAttribute("href")));
    expect(new Set(links)).toEqual(new Set(cases.map(c => `./projects/${c}/`)));
  });

  test("unconfirmed claims and private status stay off the site", async ({ page }) => {
    for (const p of ["./", ...cases.map(c => `projects/${c}/`)]) {
      await page.goto(p);
      const text = (await page.locator("body").innerText()).toLowerCase();
      for (const bad of ["codtech", "face recognition", "bluetooth", "smart silent", "aivaiter", "dataiku", "emerson", "built for a hackathon", "flowrescue", "sightline", "application status"]) expect(text, `${p}: ${bad}`).not.toContain(bad);
    }
  });

  test("journey dates are years, not invented months", async ({ page }) => {
    await page.goto("./");
    const dates = await page.locator(".journal .entry-date").allInnerTexts();
    for (const d of dates) expect(d.trim()).toMatch(/^(\d{4}|Now)$/i);
    await expect(page.locator("#journey .sec-dek")).toContainText("published on GitHub");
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
