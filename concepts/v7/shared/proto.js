// MyPortfolio 7.0 exploration — shared behaviour: theme, reveals, active section.
const root = document.documentElement;
root.classList.remove("no-js");
const KEY = "mp7-theme-" + (root.dataset.concept || "x");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

function setTheme(t) {
  root.dataset.theme = t;
  try { localStorage.setItem(KEY, t); } catch {}
  document.querySelectorAll("[data-theme-toggle]").forEach(b => {
    b.setAttribute("aria-pressed", t === "dark");
    b.querySelector("[data-theme-label]") && (b.querySelector("[data-theme-label]").textContent = t === "dark" ? "Light" : "Dark");
  });
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = getComputedStyle(root).getPropertyValue("--bg").trim();
}
const saved = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
const qs = new URLSearchParams(location.search).get("theme");
setTheme(qs || saved || root.dataset.theme || "light");

document.querySelectorAll("[data-theme-toggle]").forEach(b => b.addEventListener("click", e => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  // Theme change radiates from the toggle; keyboard-initiated changes are instant.
  if (!document.startViewTransition || reduce.matches || e.detail === 0) return setTheme(next);
  const r = b.getBoundingClientRect();
  root.style.setProperty("--vt-x", r.left + r.width / 2 + "px");
  root.style.setProperty("--vt-y", r.top + r.height / 2 + "px");
  root.classList.add("vt-theme");
  document.startViewTransition(() => setTheme(next)).finished.finally(() => root.classList.remove("vt-theme"));
}));

// Reveal once on entry. Elements already in view on load are shown immediately.
const rv = [...document.querySelectorAll(".rv")];
if (reduce.matches || !("IntersectionObserver" in window)) rv.forEach(e => e.classList.add("in"));
else {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  rv.forEach(e => io.observe(e));
}

// Active section → [aria-current] on matching nav links.
export function trackSections(links) {
  const map = new Map(links.map(a => [a.hash.slice(1), a]));
  const secs = [...map.keys()].map(id => document.getElementById(id)).filter(Boolean);
  const io = new IntersectionObserver(es => {
    es.forEach(e => {
      if (!e.isIntersecting) return;
      links.forEach(a => a.removeAttribute("aria-current"));
      map.get(e.target.id)?.setAttribute("aria-current", "true");
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  secs.forEach(s => io.observe(s));
}
export { reduce };
if (!reduce.matches) root.classList.add("js-draw");
