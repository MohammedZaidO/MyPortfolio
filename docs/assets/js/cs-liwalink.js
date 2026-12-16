/* LiwaLink report: settlement map, scenario tabs. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let lastMove = 0;
  addEventListener("pointermove", () => { lastMove = performance.now(); }, { passive: true });

  const reg = $("[data-region]");
  if (reg) {
    const hubs = JSON.parse($("script[type='application/json']", reg).textContent);
    const btns = $$(".hub-btn", reg), dots = $$(".map .hub", reg), read = $(".hub-read", reg);
    const R = 6371, rad = d => d * Math.PI / 180;
    const hav = (a, b) => { const dl = rad(b.lat - a.lat), dn = rad(b.lon - a.lon); const h = Math.sin(dl / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
    const pick = k => {
      btns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.hub === k)));
      dots.forEach(d => d.classList.toggle("on", d.dataset.hub === k));
      const h = hubs[k], z = hubs.zayed;
      const d = k === "zayed" ? "" : ` · ${hav(h, z).toFixed(1)} km straight-line to Madinat Zayed`;
      read.innerHTML = `${h.en} · <span lang="ar" dir="rtl">${h.ar}</span><br>${h.lat.toFixed(4)}° N, ${h.lon.toFixed(4)}° E${d}`;
    };
    btns.forEach(b => {
      b.addEventListener("click", () => pick(b.dataset.hub));
      if (fine.matches) b.addEventListener("mouseenter", () => { if (performance.now() - lastMove < 120) pick(b.dataset.hub); });
    });
    pick("mezairaa");
  }

  const sc = $("[data-scen]");
  if (sc) {
    const tabs = $$("[role=tab]", sc), panel = $(".sc-panel", sc), tpl = $("#sc-panels", sc);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const activate = (t, focus) => {
      tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; });
      panel.innerHTML = tpl.content.querySelector(`[data-sc="${t.dataset.sc}"]`).innerHTML;
      panel.setAttribute("aria-labelledby", t.id);
      if (!reduce.matches) { panel.classList.remove("swap"); void panel.offsetWidth; panel.classList.add("swap"); }
      if (focus) t.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => activate(t));
      t.addEventListener("keydown", e => {
        const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault(); activate(tabs[(n + tabs.length) % tabs.length], true);
      });
    });
  }
})();
