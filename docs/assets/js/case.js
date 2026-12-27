/* MyPortfolio 6.0 — case-study widgets shared by every project page: architecture diagram, measured bar charts. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motionOK = () => !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  $$(".arch[data-arch]").forEach(root => {
    const data = JSON.parse($("script[type='application/json']", root).textContent);
    const stage = $(".arch-stage", root), detail = $(".arch-detail", root);
    const lanesEl = document.createElement("div");
    lanesEl.className = "arch-lanes"; lanesEl.style.setProperty("--cols", data.lanes.length);
    const NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "arch-svg"); svg.setAttribute("aria-hidden", "true");
    const nodes = new Map();
    data.lanes.forEach(lane => {
      const col = document.createElement("div");
      col.className = "arch-lane"; col.innerHTML = `<h3 class="lane-title">${esc(lane.title)}</h3>`;
      lane.nodes.forEach(n => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "arch-node"; b.dataset.id = n.id; b.setAttribute("aria-pressed", "false");
        b.innerHTML = `${esc(n.label)}<small>${esc(n.tech || "")}</small>`;
        col.append(b); nodes.set(n.id, { el: b, data: n });
      });
      lanesEl.append(col);
    });
    stage.innerHTML = ""; stage.append(svg, lanesEl);
    const paths = data.edges.map(([a, b]) => { const p = document.createElementNS(NS, "path"); p.dataset.a = a; p.dataset.b = b; svg.append(p); return p; });
    const draw = () => {
      const s = stage.getBoundingClientRect();
      const stacked = getComputedStyle(lanesEl).gridTemplateColumns.split(" ").length === 1;
      paths.forEach(p => {
        const A = nodes.get(p.dataset.a)?.el.getBoundingClientRect(), B = nodes.get(p.dataset.b)?.el.getBoundingClientRect();
        if (!A || !B) return;
        let d;
        if (!stacked && Math.abs(A.left - B.left) > 10) {
          const ltr = A.left < B.left;
          const x1 = (ltr ? A.right : A.left) - s.left, y1 = A.top + A.height / 2 - s.top;
          const x2 = (ltr ? B.left : B.right) - s.left, y2 = B.top + B.height / 2 - s.top, mx = (x1 + x2) / 2;
          d = `M${x1},${y1} H${mx} V${y2} H${x2}`;
        } else {
          const down = A.top < B.top;
          const x1 = A.left + 18 - s.left, y1 = (down ? A.bottom : A.top) - s.top;
          const x2 = B.left + 18 - s.left, y2 = (down ? B.top : B.bottom) - s.top;
          d = `M${x1},${y1} C${x1 - 14},${(y1 + y2) / 2} ${x2 - 14},${(y1 + y2) / 2} ${x2},${y2}`;
        }
        p.setAttribute("d", d);
      });
    };
    const select = id => {
      const n = nodes.get(id), linked = new Set([id]);
      paths.forEach(p => { const on = p.dataset.a === id || p.dataset.b === id; p.classList.toggle("on", on); if (on) { linked.add(p.dataset.a); linked.add(p.dataset.b); } });
      nodes.forEach((v, k) => { v.el.setAttribute("aria-pressed", String(k === id)); v.el.classList.toggle("linked", linked.has(k)); });
      root.classList.add("has-focus");
      const names = [...linked].filter(k => k !== id).map(k => esc(nodes.get(k).data.label));
      detail.innerHTML = `<h3>${esc(n.data.label)}</h3><p>${n.data.detail}</p>` +
        (names.length ? `<p class="small"><strong>Connects to:</strong> ${names.join(", ")}</p>` : "") +
        (n.data.evidence ? `<p class="small"><a class="link ext" href="${esc(n.data.evidence)}" target="_blank" rel="noopener">Source reference<span class="sr-only"> (opens in new tab)</span></a></p>` : "");
    };
    let lastMove = 0;
    root.addEventListener("pointermove", () => { lastMove = performance.now(); }, { passive: true });
    nodes.forEach((v, k) => {
      v.el.addEventListener("click", () => select(k));
      if (fine.matches) v.el.addEventListener("mouseenter", () => { if (performance.now() - lastMove < 120) select(k); });
    });
    new ResizeObserver(draw).observe(stage);
    addEventListener("load", draw);
    draw();
    if (data.initial) select(data.initial);
  });

  const fmt = (v, d) => Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const cards = $$(".chart-card[data-chart]");
  cards.forEach(card => {
    const data = JSON.parse($("script[type='application/json']", card).textContent);
    const list = $(".bars", card), caption = $(".chart-caption", card);
    const render = key => {
      const s = data.series[key], max = s.max || Math.max(...s.rows.map(r => r.hi ?? r.v)) * 1.12;
      list.innerHTML = "";
      s.rows.forEach(r => {
        const li = document.createElement("li");
        li.className = "bar" + (r.featured ? " featured" : "");
        if (r.c) li.style.setProperty("--c", `var(--${r.c})`);
        li.innerHTML = `<span class="label">${r.label}${r.sub ? `<small>${r.sub}</small>` : ""}</span><span class="track" aria-hidden="true"><span class="fill" style="--v:${(r.v / max * 100).toFixed(2)}"></span>${r.lo != null ? `<span class="range" style="--lo:${(r.lo / max * 100).toFixed(2)};--hi:${(r.hi / max * 100).toFixed(2)}"></span>` : ""}</span><span class="value">${s.prefix || ""}${fmt(r.v, s.decimals ?? 2)}${s.unit || ""}</span>`;
        list.append(li);
      });
      if (caption) caption.textContent = s.caption || "";
      $$(".seg button", card).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.series === key)));
    };
    $$(".seg button", card).forEach(b => b.addEventListener("click", () => render(b.dataset.series)));
    render(data.initial || Object.keys(data.series)[0]);
  });
  if (cards.length && motionOK() && "IntersectionObserver" in window) {
    document.documentElement.classList.add("charts-armed");
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("drawn"); io.unobserve(e.target); } }), { threshold: .25 });
    cards.forEach(c => io.observe(c));
  }

  const toc = $$(".toc a");
  if (toc.length && "IntersectionObserver" in window) {
    const map = new Map(toc.map(a => [document.getElementById(a.hash.slice(1)), a]).filter(([s]) => s));
    const set = a => { toc.forEach(x => { x.classList.remove("active"); x.removeAttribute("aria-current"); }); if (a) { a.classList.add("active"); a.setAttribute("aria-current", "location"); } };
    // near the end the last short sections never reach the band, so the lowest one in view wins
    const atEnd = () => innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    const endPick = () => set([...map].filter(([s]) => s.getBoundingClientRect().top < innerHeight * .7).pop()?.[1]);
    const io = new IntersectionObserver(es => { if (atEnd()) return endPick(); es.forEach(e => { if (e.isIntersecting) set(map.get(e.target)); }); }, { rootMargin: "-30% 0px -60% 0px" });
    map.forEach((_, s) => io.observe(s));
    addEventListener("scroll", () => { if (atEnd()) endPick(); }, { passive: true });
  }
})();
