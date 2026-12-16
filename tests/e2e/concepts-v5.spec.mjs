// rev 5.0 concepts — C1 (magazine) and C2 (studio) prototypes: content, previews, a11y fallbacks, responsiveness.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const concepts = ["concepts/c1/", "concepts/c2/"];

for (const path of concepts) {
  test.describe(path, () => {
    test("loads clean, is noindex and carries the real projects only", async ({ page }) => {
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      for (const [id, t] of [["tg", "TalentGraph"], ["apex", "APEX Engine"], ["terra", "TerraNexus AI"], ["liwa", "LiwaLink Nexus"]]) await expect(page.locator(`#${id}-h`)).toContainText(t);
      for (const slug of ["talentgraph", "apex-engine", "terranexus-ai", "liwalink-nexus"]) await expect(page.locator(`a[href="../../projects/${slug}/"]`).first()).toBeAttached();
      await expect(page.locator('a[href="https://www.linkedin.com/in/mohammedzaidmz/"]').first()).toBeVisible();
      const text = (await page.locator("body").innerText()).toLowerCase();
      for (const bad of ["flowrescue", "sightline", "emerson", "dataiku", "codtech"]) expect(text).not.toContain(bad);
      await expect(page.locator(".pv-apex .pv-k")).toContainText("Simulated");
      await expect(page.locator(".pv-tg .pv-note")).toContainText("not a live workload");
      await expect(page.locator(".pv-terra .pv-note")).toContainText("uncalibrated");
      await expect(page.locator(".pv-liwa .pv-note")).toContainText("not commercial activity");
      expect(errors).toEqual([]);
    });

    test("TalentGraph replay ends on the recorded counts", async ({ page }) => {
      await page.goto(path);
      await page.locator(".pv-tg .pv-play").click();
      await expect(page.locator(".pv-tg .pv-status")).toContainText("137,016 inserted", { timeout: 8000 });
      await expect(page.locator('.pv-tg [data-count="137019"]')).toHaveText("137,019");
    });

    test("APEX chart is keyboard operable and explains receipts", async ({ page }) => {
      await page.goto(path);
      const cv = page.locator(".pv-apex canvas");
      await cv.focus();
      await page.keyboard.press("Home");
      await expect(cv).toHaveAttribute("aria-valuenow", "1");
      await page.keyboard.press("ArrowRight");
      await expect(cv).toHaveAttribute("aria-valuenow", "2");
      await page.locator('.pv-apex [data-jump="27"]').click();
      await expect(page.locator(".pv-apex .pv-status")).toContainText("Missing interval");
      await expect(cv).toHaveAttribute("aria-valuetext", /no data/);
    });

    test("TerraNexus annotations and LiwaLink scenario respond to clicks", async ({ page }) => {
      await page.goto(path);
      await page.locator(".pv-terra .pv-spot").nth(2).click();
      await expect(page.locator(".pv-terra .pv-caption")).toContainText("34 packets");
      await expect(page.locator(".pv-terra .pv-spot").nth(2)).toHaveAttribute("aria-pressed", "true");
      const stats = page.locator(".pv-liwa .pv-stats");
      await expect(stats).toContainText("0.202");
      await page.locator('.pv-liwa .pv-method[data-m="lpf"]').click();
      await expect(stats).toContainText("1.000");
      await expect(stats).toContainText("AED 7,395.00");
      await page.locator('.pv-liwa .pv-site[data-k="zayed"] circle').click();
      await expect(page.locator(".pv-liwa .pv-mapinfo")).toContainText("Madinat Zayed");
      await expect(page.locator(".pv-liwa .pv-map line")).toHaveCount(7);
    });

    test("capability map selects areas and has a table fallback", async ({ page }) => {
      await page.goto(path);
      const robo = page.locator(".cap-domain", { hasText: "Robotics" });
      await robo.click();
      await expect(robo).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".cap-panel")).toContainText("Arduino");
      await expect(page.locator(".cap-project.on")).toHaveCount(2);
      await expect(page.locator(".cap-list tbody tr")).toHaveCount(6);
    });

    test("journey stacks cycle and memories expand", async ({ page }) => {
      await page.goto(path);
      const stack = page.locator("[data-stack]").filter({ has: page.locator(".stack-next:not([hidden])") }).first();
      const cap = stack.locator(".stack-cap");
      const before = await cap.textContent();
      await stack.locator(".stack-next").click();
      await expect(cap).not.toHaveText(before);
      const more = page.locator(".j-more").first();
      await more.locator("summary").click();
      await expect(more).toHaveAttribute("open", "");
    });

    test("axe finds no serious violations in either theme", async ({ page }) => {
      for (const theme of ["light", "dark"]) {
        await page.addInitScript(t => localStorage.setItem("mz-theme", t), theme);
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(path, { waitUntil: "networkidle" });
        const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
        expect(axe.violations.filter(v => ["serious", "critical"].includes(v.impact)).map(v => `${theme} ${v.id}: ${v.nodes.slice(0, 3).map(n => n.target.join(" ")).join(", ")}`)).toEqual([]);
      }
    });

    test("theme toggle persists across reloads", async ({ page }) => {
      await page.goto(path);
      const start = await page.evaluate(() => document.documentElement.dataset.theme);
      await page.locator("[data-theme-toggle]").click();
      await expect(page.locator("html")).not.toHaveAttribute("data-theme", start);
      await page.reload();
      await expect(page.locator("html")).not.toHaveAttribute("data-theme", start);
    });

    test("no sideways scrolling at any test width, in either theme", async ({ page }) => {
      for (const theme of ["light", "dark"]) {
        await page.addInitScript(t => localStorage.setItem("mz-theme", t), theme);
        for (const width of [320, 375, 390, 768, 1024, 1440]) {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(path);
          await page.evaluate(() => { document.querySelectorAll("img[loading=lazy]").forEach(i => { i.loading = "eager"; }); document.querySelectorAll(".rv").forEach(e => e.classList.add("in")); });
          await page.waitForLoadState("networkidle");
          expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${theme} ${width}`).toBeLessThanOrEqual(0);
        }
      }
    });
  });
}

test.describe("reduced motion and touch", () => {
  test.use({ hasTouch: true });
  for (const path of concepts) {
    test(`${path} shows content and final states without animation`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(path);
      await expect(page.locator(".pv-tg .pv-status")).toContainText("137,016 inserted");
      expect(await page.locator("h1").evaluate(el => getComputedStyle(el).opacity)).toBe("1");
      await page.locator(".pv-terra .pv-spot").nth(4).tap();
      await expect(page.locator(".pv-terra .pv-caption")).toContainText("Raw soil ADC 613");
    });
  }
});
