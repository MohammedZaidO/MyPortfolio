/* TalentGraph notebook: interactive ER diagram + stepped run log. Progressive enhancement. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  let lastMove = 0;
  addEventListener("pointermove", () => { lastMove = performance.now(); }, { passive: true });

  const er = $("[data-er]");
  if (er) {
    const data = JSON.parse($("script[type='application/json']", er).textContent);
    const stage = $(".er-stage", er), detail = $(".er-detail", er);
    const cards = new Map($$(".er-t", er).map(b => [b.dataset.t, b]));
    const info = new Map(data.tables.map(t => [t.id, t]));
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", "er-svg"); svg.setAttribute("aria-hidden", "true");
    stage.prepend(svg);
    const paths = data.edges.map(([a, b, fk]) => { const p = document.createElementNS(ns, "path"); p.dataset.a = a; p.dataset.b = b; if (!fk) p.classList.add("log"); svg.append(p); return p; });
    const draw = () => {
      const s = stage.getBoundingClientRect();
      paths.forEach(p => {
        const A = cards.get(p.dataset.a).getBoundingClientRect(), B = cards.get(p.dataset.b).getBoundingClientRect();
        let d;
        if (A.right < B.left - 8 || B.right < A.left - 8) {
          const ltr = A.right < B.left;
          const x1 = (ltr ? A.right : A.left) - s.left, x2 = (ltr ? B.left : B.right) - s.left;
          const y1 = A.top + Math.min(A.height / 2, 44) - s.top;
          const y2 = Math.min(Math.max(y1 + s.top, B.top + 14), B.bottom - 14) - s.top;
          const mx = (x1 + x2) / 2;
          d = `M${x1},${y1} H${mx} V${y2} H${x2}`;
        } else {
          const down = A.top > B.bottom;
          const x = Math.max(A.left, B.left) + 24 - s.left;
          d = down ? `M${x},${A.top - s.top} V${B.bottom - s.top}` : `M${x},${A.bottom - s.top} V${B.top - s.top}`;
        }
        p.setAttribute("d", d);
      });
    };
    const clear = () => { cards.forEach(c => { c.setAttribute("aria-pressed", "false"); c.classList.remove("linked"); }); $$(".er-v", er).forEach(v => v.setAttribute("aria-pressed", "false")); paths.forEach(p => p.classList.remove("on")); };
    const selectTable = id => {
      clear();
      const refs = [], by = [];
      paths.forEach(p => {
        if (p.dataset.a === id || p.dataset.b === id) { p.classList.add("on"); }
        if (p.dataset.a === id) refs.push(p.dataset.b + (p.classList.contains("log") ? " (logical)" : ""));
        if (p.dataset.b === id) by.push(p.dataset.a + (p.classList.contains("log") ? " (logical)" : ""));
      });
      [...refs, ...by].forEach(n => cards.get(n.split(" ")[0])?.classList.add("linked"));
      cards.get(id).setAttribute("aria-pressed", "true");
      er.classList.add("has-sel");
      const t = info.get(id);
      detail.innerHTML = `<h3>${id}</h3><p>${t.note}</p><p class="cols">${t.cols.map(c => `<b>${c[0]}</b> ${c[1]}`).join(" · ")}</p>` + (refs.length ? `<p class="small"><strong>References:</strong> ${refs.join(", ")}</p>` : "") + (by.length ? `<p class="small"><strong>Referenced by:</strong> ${by.join(", ")}</p>` : "") + (!refs.length && !by.length ? `<p class="small muted">No foreign keys.</p>` : "");
    };
    const selectView = id => {
      clear();
      const v = data.views.find(x => x.id === id);
      v.reads.forEach(t => cards.get(t)?.classList.add("linked"));
      paths.forEach(p => { if (v.reads.includes(p.dataset.a) && v.reads.includes(p.dataset.b)) p.classList.add("on"); });
      $(`.er-v[data-v="${id}"]`, er).setAttribute("aria-pressed", "true");
      er.classList.add("has-sel");
      detail.innerHTML = `<h3>view · ${id}</h3><p>${v.note}</p><p class="small"><strong>Reads:</strong> ${v.reads.join(", ")}</p>`;
    };
    cards.forEach((c, id) => {
      c.addEventListener("click", () => selectTable(id));
      if (fine.matches) c.addEventListener("mouseenter", () => { if (performance.now() - lastMove < 120) selectTable(id); });
    });
    $$(".er-v", er).forEach(v => v.addEventListener("click", () => selectView(v.dataset.v)));
    if ("ResizeObserver" in window) new ResizeObserver(draw).observe(stage);
    addEventListener("load", draw);
    draw();
    selectTable("runs");
  }

  const rl = $("[data-runlog]");
  if (rl) {
    const lines = $$(".rl-line", rl);
    let i = lines.length, timer = 0;
    const show = n => { lines.forEach((l, k) => { l.classList.toggle("shown", k < n); l.classList.toggle("cur", k === n - 1 && n < lines.length + 1 && rl.classList.contains("playing")); }); };
    const stop = () => { clearInterval(timer); timer = 0; };
    const finish = () => { stop(); i = lines.length; rl.classList.remove("playing"); lines.forEach(l => l.classList.remove("cur")); };
    const step = () => {
      if (!rl.classList.contains("playing") || i >= lines.length) { rl.classList.add("playing"); i = 0; }
      i++; show(i);
      if (i >= lines.length) { stop(); setTimeout(() => { if (!timer && i >= lines.length) { lines[i - 1].classList.add("cur"); } }, 0); }
    };
    $$(".rl-btn", rl).forEach(b => b.addEventListener("click", () => {
      const act = b.dataset.act;
      if (act === "step") { stop(); step(); }
      if (act === "reset") finish();
      if (act === "play") {
        stop();
        if (reduce.matches) { finish(); return; }
        rl.classList.add("playing"); i = 0; show(0);
        timer = setInterval(() => { step(); if (i >= lines.length) stop(); }, 650);
      }
    }));
  }
})();
