// 5.0 concepts — shared behaviour: theme, reveals, pointer tracking, tilt, magnetic buttons,
// scrapbook stacks and the capability map. Native scrolling only; every effect has a static fallback.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const doc = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)"), fine = matchMedia("(hover: hover) and (pointer: fine)");

  $$("[data-theme-toggle]").forEach(b => {
    const sync = () => b.setAttribute("aria-label", doc.dataset.theme === "light" ? "Switch to dark theme" : "Switch to light theme");
    sync();
    b.addEventListener("click", () => {
      const next = doc.dataset.theme === "light" ? "dark" : "light";
      const apply = () => { doc.dataset.theme = next; try { localStorage.setItem("mz-theme", next); } catch (_) {} sync(); };
      if (document.startViewTransition && !reduce.matches) document.startViewTransition(apply); else apply();
    });
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".rv").forEach(el => io.observe(el));
  } else $$(".rv").forEach(el => el.classList.add("in"));

  if (fine.matches) {
    $$("[data-track]").forEach(el => el.addEventListener("pointermove", e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    }));
    if (!reduce.matches) {
      $$("[data-tilt]").forEach(el => {
        const max = +el.dataset.tilt || 5;
        el.addEventListener("pointermove", e => {
          const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          el.style.setProperty("--ry", (x * max).toFixed(2) + "deg"); el.style.setProperty("--rx", (-y * max).toFixed(2) + "deg");
        });
        el.addEventListener("pointerleave", () => { el.style.setProperty("--ry", "0deg"); el.style.setProperty("--rx", "0deg"); });
      });
      $$("[data-magnetic]").forEach(el => {
        el.addEventListener("pointermove", e => { const r = el.getBoundingClientRect(); el.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 10}px,${((e.clientY - r.top) / r.height - 0.5) * 8}px)`; });
        el.addEventListener("pointerleave", () => { el.style.transform = ""; });
      });
    }
  }

  const peeks = $$(".peek");
  $$("[data-peek]").forEach(a => {
    const on = v => peeks.forEach(p => p.classList.toggle("on", v && p.dataset.for === a.dataset.peek));
    a.addEventListener("pointerenter", () => on(true)); a.addEventListener("pointerleave", () => on(false));
    a.addEventListener("focus", () => on(true)); a.addEventListener("blur", () => on(false));
  });

  $$("[data-stack]").forEach(stack => {
    const btn = $(".stack-next", stack), cap = $(".stack-cap", stack);
    const cards = () => $$(".stack-card", stack);
    const show = () => { const c = cards(); c.forEach((el, i) => { el.style.setProperty("--i", i); el.setAttribute("aria-hidden", String(i > 0)); }); cap.textContent = c[0].dataset.cap; btn.setAttribute("aria-label", `Next artefact (${c.length} in this stack)`); };
    btn.addEventListener("click", () => { const c = cards(); c[0].parentNode.append(c[0]); show(); });
    show();
  });

  const graph = $("[data-graph]");
  if (graph) {
    const D = JSON.parse($("script[type='application/json']", graph).textContent);
    const stage = $(".cap-stage", graph), svg = $("svg", stage), panel = $(".cap-panel", graph), ns = "http://www.w3.org/2000/svg";
    const pos = {};
    D.domains.forEach((d, i) => { const a = (i / D.domains.length) * Math.PI * 2 - Math.PI / 2; pos[d.id] = [50 + Math.cos(a) * 38, 50 + Math.sin(a) * 38]; });
    D.projects.forEach((p, i) => { const a = (i / D.projects.length) * Math.PI * 2 - Math.PI / 3; pos[p.id] = [50 + Math.cos(a) * 15, 50 + Math.sin(a) * 15]; });
    D.domains.forEach(d => d.projects.forEach(p => {
      const l = document.createElementNS(ns, "line"); const [x1, y1] = pos[d.id], [x2, y2] = pos[p];
      Object.entries({ x1, y1, x2, y2 }).forEach(([k, v]) => l.setAttribute(k, v)); l.dataset.d = d.id; l.dataset.p = p; svg.append(l);
    }));
    const place = (el, id) => { el.style.left = pos[id][0] + "%"; el.style.top = pos[id][1] + "%"; };
    const dBtns = D.domains.map(d => { const b = document.createElement("button"); b.type = "button"; b.className = "cap-domain"; b.dataset.d = d.id; b.textContent = d.t; b.setAttribute("aria-pressed", "false"); place(b, d.id); stage.append(b); return b; });
    const pEls = D.projects.map(p => { const a = document.createElement(p.href ? "a" : "span"); a.className = "cap-project"; a.dataset.p = p.id; a.textContent = p.t; if (p.href) a.href = p.href; place(a, p.id); stage.append(a); return a; });
    const select = id => {
      const d = D.domains.find(x => x.id === id);
      dBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.d === id)));
      $$("line", svg).forEach(l => l.classList.toggle("on", l.dataset.d === id));
      pEls.forEach(p => p.classList.toggle("on", d.projects.includes(p.dataset.p)));
      panel.innerHTML = `<p class="cap-k">${d.t}</p><p class="cap-skills">${d.skills.map(s => `<span>${s}</span>`).join("")}</p><p class="cap-note">${d.note}</p>`;
    };
    dBtns.forEach(b => { b.addEventListener("click", () => select(b.dataset.d)); if (fine.matches) b.addEventListener("pointermove", () => { if (b.getAttribute("aria-pressed") !== "true") select(b.dataset.d); }); });
    select(D.domains[0].id);
  }
})();
