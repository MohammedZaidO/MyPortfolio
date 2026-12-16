// rev 5.0 — signature project previews on the home page. Each works with pointer, keyboard and touch,
// and shows its final state immediately when reduced motion is requested.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fmt = n => Math.round(n).toLocaleString("en-US");
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* TalentGraph — one recorded GH Archive run flowing through the pipeline stages */
  function talentgraph(root) {
    const track = $(".pv-track", root), btn = $(".pv-play", root), status = $(".pv-status", root);
    const stages = $$(".pv-stage", root), counts = $$("[data-count]", root);
    const dots = [];
    for (let i = 0; i < 18; i++) dots.push({ o: i * 0.045, kind: i === 7 ? "quar" : i === 12 ? "dup" : "ok" });
    dots.forEach(d => { const el = document.createElement("i"); el.className = "pv-dot pv-" + d.kind; el.setAttribute("aria-hidden", "true"); track.append(el); d.el = el; });
    const stops = { quar: 0.36, dup: 0.62 };
    const set = p => {
      root.style.setProperty("--p", p.toFixed(3));
      stages.forEach(s => s.classList.toggle("lit", p >= +s.dataset.at));
      counts.forEach(c => { const at = +(c.dataset.at || 0); c.textContent = fmt(+c.dataset.count * clamp((p - at) / (1 - at || 1), 0, 1)); });
      dots.forEach(d => {
        let x = clamp(p * 1.8 - d.o, 0, 1), y = 0;
        if (d.kind !== "ok" && x >= stops[d.kind]) { y = clamp((x - stops[d.kind]) * 6, 0, 1); x = stops[d.kind]; }
        d.el.style.left = (4 + x * 92) + "%";
        d.el.style.top = (y ? 50 + y * 34 : 50) + "%";
        d.el.style.opacity = p === 0 || (d.kind === "ok" && x >= 1) ? 0 : 1;
      });
    };
    let raf = 0;
    const done = () => { set(1); dots.forEach(d => { if (d.kind === "ok") d.el.style.opacity = 0; }); btn.setAttribute("aria-pressed", "false"); btn.textContent = "Replay run"; status.textContent = "137,019 received · 137,016 inserted · 1 duplicate · 2 quarantined · 16.664 s"; };
    const play = () => {
      cancelAnimationFrame(raf);
      if (reduce.matches) return done();
      btn.setAttribute("aria-pressed", "true"); status.textContent = "Replaying the recorded run…";
      const t0 = performance.now(), D = 3600;
      const step = now => { const p = Math.min(1, (now - t0) / D); set(p); if (p < 1) raf = requestAnimationFrame(step); else done(); };
      raf = requestAnimationFrame(step);
    };
    btn.addEventListener("click", play);
    document.addEventListener("visibilitychange", () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; done(); } });
    if ("IntersectionObserver" in window && !reduce.matches) {
      const seen = new IntersectionObserver(es => { if (es[0].isIntersecting && !root.dataset.played) { root.dataset.played = "1"; play(); seen.disconnect(); } }, { threshold: 0.6 });
      seen.observe(root);
    }
    root.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && !root.dataset.played) { root.dataset.played = "1"; play(); } });
    if (reduce.matches) done(); else set(0);
  }

  /* APEX — a small simulated candle series with SDK-style receipts */
  function apex(root) {
    const cv = $("canvas", root), out = $(".pv-readout", root), status = $(".pv-status", root), replay = $(".pv-play", root);
    let seed = 20261216; const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const N = 56, bars = []; let c = 100;
    for (let i = 0; i < N; i++) { const o = c, ch = (rnd() - 0.48) * 2.2; c = +(o + ch).toFixed(2); const h = Math.max(o, c) + rnd() * 1.1, l = Math.min(o, c) - rnd() * 1.1; bars.push({ o, h: +h.toFixed(2), l: +l.toFixed(2), c }); }
    const receipts = { 14: ["duplicate", "Exact duplicate ignored · duplicateCount 1"], 27: ["gap", "Missing interval · classified, not drawn over"], 41: ["corrected", "Late correction merged · candle revised"] };
    let cur = N - 1, shown = N;
    const ctx = cv.getContext("2d");
    const col = v => getComputedStyle(root).getPropertyValue(v).trim();
    const draw = () => {
      const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight;
      if (!w) return;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const vis = bars.slice(0, shown), hi = Math.max(...bars.map(b => b.h)), lo = Math.min(...bars.map(b => b.l));
      const pad = 10, y = v => pad + (hi - v) / (hi - lo) * (h - pad * 2 - 14), bw = w / N;
      ctx.strokeStyle = col("--pv-line"); ctx.lineWidth = 1;
      for (let g = 1; g < 4; g++) { const gy = Math.round(pad + g * (h - 34) / 4) + 0.5; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
      vis.forEach((b, i) => {
        const x = i * bw + bw / 2, r = receipts[i];
        if (r && r[0] === "gap") { ctx.setLineDash([3, 3]); ctx.strokeStyle = col("--pv-muted"); ctx.strokeRect(i * bw + 1.5, pad, bw - 3, h - 34); ctx.setLineDash([]); return; }
        const up = b.c >= b.o; ctx.strokeStyle = ctx.fillStyle = up ? col("--pv-up") : col("--pv-down");
        ctx.beginPath(); ctx.moveTo(Math.round(x) + 0.5, y(b.h)); ctx.lineTo(Math.round(x) + 0.5, y(b.l)); ctx.stroke();
        const top = y(Math.max(b.o, b.c)), bh = Math.max(1, Math.abs(y(b.o) - y(b.c)));
        ctx.fillRect(x - bw * 0.32, top, bw * 0.64, bh);
        if (r) { ctx.fillStyle = col("--pv-accent"); ctx.beginPath(); ctx.arc(x, h - 9, 3.2, 0, Math.PI * 2); ctx.fill(); }
      });
      if (cur < shown) { const x = Math.round(cur * bw + bw / 2) + 0.5; ctx.strokeStyle = col("--pv-ink"); ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h - 18); ctx.stroke(); ctx.globalAlpha = 1; }
    };
    const read = () => {
      const b = bars[cur], r = receipts[cur];
      const txt = r && r[0] === "gap" ? `Bar ${cur + 1} · no data` : `Bar ${cur + 1} · O ${b.o.toFixed(2)} H ${b.h.toFixed(2)} L ${b.l.toFixed(2)} C ${b.c.toFixed(2)}`;
      out.textContent = txt; status.textContent = r ? r[1] : "Accepted";
      root.dataset.receipt = r ? r[0] : "accepted";
      cv.setAttribute("aria-valuenow", cur + 1); cv.setAttribute("aria-valuetext", txt + (r ? ". " + r[1] : ". Accepted"));
    };
    const pick = i => { cur = clamp(i, 0, shown - 1); read(); draw(); };
    cv.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); pick(Math.floor((e.clientX - r.left) / r.width * N)); });
    cv.addEventListener("keydown", e => {
      const k = { ArrowLeft: -1, ArrowRight: 1, PageDown: -8, PageUp: 8 }[e.key];
      if (k) { e.preventDefault(); pick(cur + k); } else if (e.key === "Home") { e.preventDefault(); pick(0); } else if (e.key === "End") { e.preventDefault(); pick(shown - 1); }
    });
    let raf = 0;
    $$("[data-jump]", root).forEach(b => b.addEventListener("click", () => { cancelAnimationFrame(raf); raf = 0; shown = N; pick(+b.dataset.jump); }));
    replay?.addEventListener("click", () => {
      cancelAnimationFrame(raf);
      if (reduce.matches) { shown = N; pick(N - 1); return; }
      const t0 = performance.now();
      const step = now => { if (document.hidden) { shown = N; pick(N - 1); return; } shown = Math.max(1, Math.min(N, Math.floor((now - t0) / 40))); cur = shown - 1; read(); draw(); if (shown < N) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    });
    new ResizeObserver(draw).observe(cv);
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    cv.setAttribute("aria-valuemax", N); read(); draw();
  }

  /* TerraNexus — layered annotations over the recorded COM6 hardware session */
  function terranexus(root) {
    const stage = $(".pv-lensstage", root), spots = $$(".pv-spot", root), cap = $(".pv-caption", root);
    const move = (x, y) => { stage.style.setProperty("--lx", x + "%"); stage.style.setProperty("--ly", y + "%"); };
    const pick = s => {
      spots.forEach(o => o.setAttribute("aria-pressed", String(o === s)));
      move(+s.dataset.x, +s.dataset.y); cap.innerHTML = s.dataset.note; stage.classList.add("lens-on");
    };
    spots.forEach(s => { s.addEventListener("click", () => pick(s)); s.addEventListener("focus", () => pick(s)); });
    stage.addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect(); stage.classList.add("lens-on");
      move(((e.clientX - r.left) / r.width * 100).toFixed(1), ((e.clientY - r.top) / r.height * 100).toFixed(1));
    });
    const trace = $(".pv-trace", root);
    if (trace) {
      const data = JSON.parse(trace.dataset.series), W = 240, H = 56, lo = 500, hi = 640;
      const pts = data.map((v, i) => `${(i / (data.length - 1) * W).toFixed(1)},${(H - (v - lo) / (hi - lo) * H).toFixed(1)}`).join(" ");
      trace.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="currentColor" stroke-width="1.5" vector-effect="non-scaling-stroke"/></svg>`;
    }
    pick(spots[0]); stage.classList.remove("lens-on");
  }

  /* LiwaLink — public settlements, Haversine distances and the S1 procurement choice */
  function liwalink(root) {
    const data = JSON.parse($("script[type='application/json']", root).textContent);
    const svg = $(".pv-map", root), info = $(".pv-mapinfo", root);
    const X = lon => (lon - 52.62) / 1.85 * 400, Y = lat => (24.28 - lat) / 1.6 * 300;
    const km = (a, b) => { const R = 6371, r = Math.PI / 180, dl = (b.lat - a.lat) * r, dn = (b.lon - a.lon) * r; const h = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
    const ns = "http://www.w3.org/2000/svg", lines = document.createElementNS(ns, "g"); svg.append(lines);
    const keys = Object.keys(data);
    const btns = keys.map(k => {
      const s = data[k], g = document.createElementNS(ns, "g");
      g.setAttribute("class", "pv-site"); g.setAttribute("tabindex", "0"); g.setAttribute("role", "button");
      g.setAttribute("aria-label", `${s.en}, ${s.ar}`); g.dataset.k = k;
      const L = ["mahdar", "arada", "hameem"].includes(k), up = k === "mezairaa" ? -12 : k === "arada" ? 12 : 0, tx = X(s.lon) + (L ? -8 : 8), an = L ? ' text-anchor="end"' : "";
      g.innerHTML = `<circle cx="${X(s.lon)}" cy="${Y(s.lat)}" r="5"/><text x="${tx}" y="${Y(s.lat) - 6 + up}"${an}>${s.en.split(" (")[0]}</text><text class="ar" x="${tx}" y="${Y(s.lat) + 9 + up}"${an} lang="ar">${s.ar.split(" (")[0]}</text>`;
      svg.append(g); return g;
    });
    const pick = k => {
      const a = data[k];
      btns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.k === k)));
      lines.innerHTML = keys.filter(o => o !== k).map(o => { const b = data[o]; return `<line x1="${X(a.lon)}" y1="${Y(a.lat)}" x2="${X(b.lon)}" y2="${Y(b.lat)}" pathLength="1"/>`; }).join("");
      const near = keys.filter(o => o !== k).map(o => [o, km(a, data[o])]).sort((p, q) => p[1] - q[1]).slice(0, 3);
      info.innerHTML = `<b>${a.en}</b> <span lang="ar">${a.ar}</span><br>Nearest: ${near.map(([o, d]) => `${data[o].en.split(" (")[0]} ${d.toFixed(0)} km`).join(" · ")}`;
      root.classList.remove("drawn"); void lines.getBoundingClientRect(); root.classList.add("drawn");
    };
    btns.forEach(b => { b.addEventListener("click", () => pick(b.dataset.k)); b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(b.dataset.k); } }); b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") pick(b.dataset.k); }); });
    const grid = $(".pv-boxes", root);
    if (grid && !grid.children.length) { for (let i = 0; i < 40; i++) { const d = document.createElement("i"); d.style.setProperty("--g", Math.floor(i / 8)); grid.append(d); } }
    const tabs = $$(".pv-method", root), stats = $(".pv-stats", root);
    const M = { lpf: { s: "1", sm: "0%", hhi: "1.000", cost: "AED 7,395.00" }, milp: { s: "5", sm: "100%", hhi: "0.202", cost: "AED 9,247.22" } };
    const method = m => {
      tabs.forEach(t => t.setAttribute("aria-pressed", String(t.dataset.m === m))); root.dataset.method = m;
      const v = M[m]; stats.innerHTML = `<div><dt>Suppliers</dt><dd>${v.s}</dd></div><div><dt>Small producers</dt><dd>${v.sm}</dd></div><div><dt>HHI</dt><dd>${v.hhi}</dd></div><div><dt>Cost</dt><dd>${v.cost}</dd></div>`;
    };
    tabs.forEach(t => t.addEventListener("click", () => method(t.dataset.m)));
    method("milp"); pick("mezairaa"); root.classList.remove("drawn");
  }

  const init = { talentgraph, apex, terranexus, liwalink };
  const start = el => { if (el.dataset.ready) return; el.dataset.ready = "1"; try { init[el.dataset.preview]?.(el); } catch (e) { console.error(e); } };
  const els = $$("[data-preview]");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { start(e.target); io.unobserve(e.target); } }), { rootMargin: "320px 0px" });
    els.forEach(el => io.observe(el));
  } else els.forEach(start);
})();
