/* MyPortfolio 7.0 — home page interactions. Progressive: the page is complete without this file. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const motionOK = () => !reduce.matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* hero: the lineage draws once, three packets travel the wire, the nearest stage lights up */
  const hero = $(".hero"), lin = $(".lineage"), wire = $("#wire");
  if (lin && wire) {
    const dots = $$(".pk circle", lin), stages = $$(".lbl [data-stage]", lin), xs = [0, 288, 493, 952], len = wire.getTotalLength();
    let running = 0;
    const travel = (dot, delay, dur = 2600) => new Promise(res => {
      if (!motionOK()) return res();
      running++;
      const t0 = performance.now() + delay;
      const step = now => {
        const k = (now - t0) / dur;
        if (k < 0) return requestAnimationFrame(step);
        if (k >= 1) { dot.style.opacity = 0; running--; return res(); }
        const pt = wire.getPointAtLength(len * k);
        dot.setAttribute("cx", pt.x); dot.setAttribute("cy", pt.y); dot.style.opacity = Math.min(1, k * 8, (1 - k) * 8);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    if (motionOK()) {
      lin.classList.add("draw");
      (async () => { for (let pass = 0; pass < 3; pass++) await Promise.all(dots.map((d, i) => travel(d, 1400 * (pass === 0) + i * 420))); })();
    }
    const svg = $("svg", lin);
    const light = n => { lin.classList.toggle("focus", n >= 0); stages.forEach((g, i) => g.classList.toggle("on", i === n)); };
    if (fine.matches) {
      svg.addEventListener("pointermove", e => {
        const x = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()).x;
        let n = 0; xs.forEach((v, i) => { if (x >= v) n = i; }); light(n);
      }, { passive: true });
      svg.addEventListener("pointerleave", () => light(-1));
      let extra = 0;
      svg.addEventListener("pointerenter", () => { if (!running && extra < 3) { extra++; travel(dots[0], 0, 1800); } });
      if (motionOK()) hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); hero.style.setProperty("--lx", `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`); hero.style.setProperty("--ly", `${((e.clientY - r.top) / r.height * 100).toFixed(1)}%`); }, { passive: true });
    }
  }

  /* one-time state changes when a row enters (FlowRescue lanes resolve) */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -15% 0px" });
    $$(".ex").forEach(el => io.observe(el));
  } else $$(".ex").forEach(el => el.classList.add("in"));

  /* detail rooms: the project visual travels into the dialog and back */
  let origin = null;
  let busy = null;
  const vt = (fn, from, to) => {
    if (busy) busy.skipTransition();
    if (!document.startViewTransition || !motionOK() || !from) return fn();
    from.style.viewTransitionName = "ex-art";
    const t = busy = document.startViewTransition(() => { from.style.viewTransitionName = ""; fn(); const el = to(); if (el) el.style.viewTransitionName = "ex-art"; });
    t.ready.catch(() => {}); t.updateCallbackDone.catch(() => {});
    t.finished.catch(() => {}).finally(() => { const el = to(); if (el) el.style.viewTransitionName = ""; if (busy === t) busy = null; });
  };
  const openRoom = btn => {
    const ex = btn.closest(".ex"), dlg = $(".room", ex), art = $(".ex-vis .ex-zoom", ex);
    origin = btn;
    vt(() => {
      const slot = $(".room-art", dlg);
      if (!slot.firstChild && art) { const c = art.cloneNode(true); c.removeAttribute("data-open"); c.setAttribute("tabindex", "-1"); c.setAttribute("aria-hidden", "true"); $$("img", c).forEach(i => i.removeAttribute("loading")); slot.append(c); }
      dlg.showModal(); $(".room-close", dlg).focus();
    }, art, () => $(".room-art .ex-zoom", dlg));
  };
  const closeRoom = dlg => {
    const ex = dlg.closest(".ex");
    const back = origin;
    vt(() => { dlg.close(); back?.focus({ preventScroll: true }); }, $(".room-art .ex-zoom", dlg), () => $(".ex-vis .ex-zoom", ex));
    requestAnimationFrame(() => { if (!dlg.open && document.activeElement === document.body) back?.focus({ preventScroll: true }); });
  };
  $$("[data-open]").forEach(b => { b.disabled = false; b.addEventListener("click", () => openRoom(b)); });
  $$(".room").forEach(d => {
    d.addEventListener("cancel", e => { e.preventDefault(); closeRoom(d); });
    d.addEventListener("click", e => { if (e.target === d) closeRoom(d); });
    $(".room-close", d).addEventListener("click", () => closeRoom(d));
  });

  /* small screens: swipeable gallery + picker that tracks the visible project */
  const list = $(".ex-list"), pick = $(".ex-pick");
  if (list && pick) {
    const rows = $$(".ex", list), small = matchMedia("(max-width: 899px)");
    const btns = rows.map((r, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = $("h3", r).textContent;
      b.setAttribute("aria-pressed", String(i === 0)); b.setAttribute("aria-controls", r.id);
      b.addEventListener("click", () => {
        const behavior = motionOK() ? "smooth" : "auto";
        list.scrollTo({ left: r.offsetLeft - rows[0].offsetLeft, behavior });
        if (list.getBoundingClientRect().bottom > innerHeight) list.scrollIntoView({ block: "nearest", behavior });
      });
      pick.append(b); return b;
    });
    let raf = 0;
    list.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => {
      raf = 0; if (!small.matches) return;
      const x = list.scrollLeft, end = list.scrollWidth - list.clientWidth - 2;
      let k = 0, best = Infinity;
      if (x >= end) k = rows.length - 1; else rows.forEach((r, i) => { const d = Math.abs(r.offsetLeft - rows[0].offsetLeft - x); if (d < best) { best = d; k = i; } });
      btns.forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
      const a = btns[k]; pick.scrollTo({ left: a.offsetLeft - pick.clientWidth / 2 + a.offsetWidth / 2, behavior: "auto" });
    }); }, { passive: true });
  }

  /* lab: integrity receipts on a simulated feed --------------------------- */
  const lab = $("#integrity-lab");
  if (lab) {
    const cv = $("canvas", lab), log = $(".labx-log", lab), ctx = cv.getContext("2d");
    let seed = 6061; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const mk = (t, o) => { const c = +(o + (rnd() - .48) * 2).toFixed(2); return { t, o, c, h: +(Math.max(o, c) + rnd() * .9).toFixed(2), l: +(Math.min(o, c) - rnd() * .9).toFixed(2) }; };
    let bars = [], gaps = new Set(), marks = new Map(), dups = 0, grow = 1;
    for (let t = 1, o = 100; t <= 34; t++) { const b = mk(t, o); bars.push(b); o = b.c; }
    const head = () => bars[bars.length - 1];
    const css = v => getComputedStyle(lab).getPropertyValue(v).trim();
    const draw = () => {
      const dpr = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w) return;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      const N = 40, t0 = head().t - N + 1, vis = bars.filter(b => b.t >= t0);
      const hi = Math.max(...vis.map(b => b.h)) + .4, lo = Math.min(...vis.map(b => b.l)) - .4, pad = 12;
      const y = v => pad + (hi - v) / (hi - lo) * (h - pad * 2 - 12), bw = w / N, X = t => (t - t0) * bw + bw / 2;
      ctx.strokeStyle = css("--line"); ctx.lineWidth = 1;
      for (let g = 1; g < 4; g++) { const gy = Math.round(g * h / 4) + .5; ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
      gaps.forEach(t => { if (t < t0) return; ctx.setLineDash([3, 3]); ctx.strokeStyle = css("--k-simulated"); ctx.strokeRect(X(t) - bw / 2 + 1.5, pad, bw - 3, h - pad * 2 - 12); ctx.setLineDash([]); });
      vis.forEach((b, i) => {
        const last = i === vis.length - 1, k = last ? grow : 1, x = X(b.t), up = b.c >= b.o;
        ctx.strokeStyle = ctx.fillStyle = up ? css("--k-recorded") : css("--fr");
        const mid = y((b.o + b.c) / 2), sy = v => mid + (y(v) - mid) * k;
        ctx.beginPath(); ctx.moveTo(Math.round(x) + .5, sy(b.h)); ctx.lineTo(Math.round(x) + .5, sy(b.l)); ctx.stroke();
        const top = sy(Math.max(b.o, b.c)), bh = Math.max(1, Math.abs(sy(b.o) - sy(b.c)));
        ctx.fillRect(x - bw * .3, top, bw * .6, bh);
        const m = marks.get(b.t);
        if (m) { ctx.fillStyle = css(m); ctx.beginPath(); ctx.arc(x, h - 8, 3, 0, Math.PI * 2); ctx.fill(); }
      });
    };
    const receipt = (s, title, text) => {
      const li = document.createElement("li"); li.dataset.s = s;
      li.innerHTML = `<b>${title}</b><span>${text}</span>`;
      log.prepend(li); while (log.children.length > 6) log.lastElementChild.remove();
    };
    const animate = () => {
      if (!motionOK()) { grow = 1; draw(); return; }
      const t0 = performance.now(); const step = now => { grow = clamp((now - t0) / 260, 0, 1); grow = 1 - Math.pow(1 - grow, 3); draw(); if (grow < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const send = kind => {
      const hd = head();
      if (kind === "ok") { const b = mk(hd.t + 1, hd.c); bars.push(b); receipt("accepted", "accepted", `t=${b.t} · close ${b.c.toFixed(2)} drawn`); animate(); }
      else if (kind === "dup") { dups++; marks.set(hd.t, "--k-planned"); receipt("ignored", "ignored", `t=${hd.t} · exact duplicate (duplicates seen: ${dups}) · nothing redrawn`); draw(); }
      else if (kind === "gap") { gaps.add(hd.t + 1); const b = mk(hd.t + 2, hd.c); bars.push(b); marks.set(b.t, "--k-simulated"); receipt("gap", "gap flagged", `t=${hd.t + 1} missing · shown as a gap, not interpolated`); animate(); }
      else if (kind === "late") { const t = Math.max(1, hd.t - 3); marks.set(t, "--fr"); receipt("flagged", "out of order", `t=${t} arrived after head t=${hd.t} · held for review, chart unchanged`); draw(); }
      else if (kind === "fix") { const before = hd.c; hd.c = +(hd.c + (rnd() - .5) * 1.6).toFixed(2); hd.h = Math.max(hd.h, hd.c); hd.l = Math.min(hd.l, hd.c); marks.set(hd.t, "--k-synthetic"); receipt("merged", "correction merged", `t=${hd.t} · close ${before.toFixed(2)} → ${hd.c.toFixed(2)}`); animate(); }
      if (bars.length > 80) bars = bars.slice(-60);
    };
    $$("[data-send]", lab).forEach(b => b.addEventListener("click", () => send(b.dataset.send)));
    receipt("accepted", "ready", "34 simulated bars loaded · send an update");
    new ResizeObserver(draw).observe(cv);
    new MutationObserver(draw).observe(html, { attributes: true, attributeFilter: ["data-theme"] });
  }

})();
