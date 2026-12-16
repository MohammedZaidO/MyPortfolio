/* APEX Engine terminal: streaming lab (illustrative re-implementation of receipt rules) + SDK layer stack. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  const layers = $("[data-layers]");
  if (layers) {
    const btns = $$(".layer", layers), notes = $$(".layer-note", layers);
    const pick = k => { btns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.layer === k))); notes.forEach(n => { n.hidden = n.dataset.note !== k; }); };
    btns.forEach(b => b.addEventListener("click", () => pick(b.dataset.layer)));
    pick("core");
  }

  const lab = $("[data-lab]");
  if (!lab) return;
  const cv = $(".lab-canvas", lab), ctx = cv.getContext("2d");
  const strip = $(".lab-strip", lab), receipts = $(".lab-receipts", lab), status = $(".lab-status", lab), ohlc = $(".lab-ohlc", lab);
  const counts = Object.fromEntries($$(".lab-counts dd", lab).map(d => [d.dataset.k, d]));
  const playBtn = $('[data-act="play"]', lab);

  // seeded sequence (mulberry32, seed 7)
  let seed = 7;
  const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const T0 = Date.UTC(2026, 11, 14, 5, 30); // 09:30 GST
  const MIN = 60000;
  const SCRIPT = { 12: "duplicate", 20: "late", 28: "correction", 36: "invalid", 44: "missing", 54: "closure", 62: "duplicate" };
  const N = 70;
  const updates = [];
  { let px = 100, bucket = 0;
    for (let i = 0; i < N; i++) {
      const kind = SCRIPT[i] || "bar";
      if (kind === "missing") bucket += 4; else if (kind === "closure") bucket += 60 * 17; else if (kind === "bar") bucket += 1;
      const o = px, c = +(o + (rnd() - 0.48) * 1.6).toFixed(2), h = +(Math.max(o, c) + rnd() * 0.7).toFixed(2), l = +(Math.min(o, c) - rnd() * 0.7).toFixed(2);
      if (kind === "bar" || kind === "missing" || kind === "closure") px = c;
      updates.push({ kind, bucket, o, h, l, c });
    } }

  const fmtT = ms => new Date(ms + 4 * 3600000).toISOString().slice(11, 16);
  let slots, bars, pos, tally, log;
  const reset = () => { slots = []; bars = new Map(); pos = 0; tally = { accepted: 0, duplicate: 0, out_of_order: 0, corrected: 0, rejected: 0, gaps: 0 }; log = []; strip.innerHTML = ""; receipts.innerHTML = ""; };

  const process = () => {
    if (pos >= updates.length) return null;
    const u = updates[pos], step = pos; pos++;
    const last = slots.filter(s => s.type === "bar").at(-1);
    let st = "accepted", reason = "New bar.", gap = null, ts = T0 + u.bucket * MIN, mark = null;
    if (u.kind === "duplicate") { st = "duplicate"; reason = "Identical tick payload without distinct sequenceId."; ts = last.ts; mark = last; }
    else if (u.kind === "late") { const tgt = slots.filter(s => s.type === "bar").at(-4); st = "out_of_order"; reason = "Late tick for an already-closed bar; quarantined to protect closed OHLC."; ts = tgt.ts; mark = tgt; }
    else if (u.kind === "correction") { const tgt = slots.filter(s => s.type === "bar").at(-6); st = "corrected"; reason = "Authoritative historical candle replaced the stored one."; ts = tgt.ts; tgt.c = +(tgt.c + 0.9).toFixed(2); tgt.h = Math.max(tgt.h, tgt.c); tgt.corrected = true; mark = tgt; }
    else if (u.kind === "invalid") { st = "rejected"; reason = "Invalid payload: price is not a finite number."; ts = last.ts + MIN; }
    else {
      if (u.kind === "missing") { gap = { type: "gap", cls: "confirmed_missing", n: 3 }; }
      if (u.kind === "closure") { gap = { type: "gap", cls: "expected_closure", n: 1 }; }
      if (gap) { slots.push(gap); tally.gaps++; }
      const b = { type: "bar", ts, o: last ? last.c : u.o, h: u.h, l: u.l, c: u.c };
      b.h = Math.max(b.h, b.o, b.c); b.l = Math.min(b.l, b.o, b.c);
      slots.push(b); mark = b;
    }
    if (mark && st !== "accepted") (mark.flags ||= []).push(st);
    tally[st]++;
    const entry = { step, st, ts, reason, gap };
    log.unshift(entry);
    const li = document.createElement("li"); li.dataset.s = gap ? "gap" : st; strip.append(li);
    if (strip.children.length > 90) strip.firstChild.remove();
    return entry;
  };

  const draw = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth || 960, H = Math.round(W * 380 / 960);
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#0b0d07"; ctx.fillRect(0, 0, W, H);
    const view = []; let used = 0;
    for (let i = slots.length - 1; i >= 0 && used < 56; i--) { const s = slots[i]; view.unshift(s); used += s.type === "gap" ? s.n : 1; }
    const pad = { l: 12, r: 56, t: 34, b: 26 }, cw = (W - pad.l - pad.r) / 56;
    const vb = view.filter(s => s.type === "bar");
    const hi = Math.max(...vb.map(b => b.h), 101), lo = Math.min(...vb.map(b => b.l), 99);
    const y = v => pad.t + (hi - v) / (hi - lo || 1) * (H - pad.t - pad.b);
    ctx.strokeStyle = "rgba(220,240,180,.08)"; ctx.lineWidth = 1; ctx.font = "10px 'JetBrains Mono',monospace"; ctx.fillStyle = "#97a083";
    for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * k / 4, yy = Math.round(y(v)) + .5; ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(W - pad.r, yy); ctx.stroke(); ctx.fillText(v.toFixed(2), W - pad.r + 8, yy + 3); }
    let x = pad.l;
    view.forEach((s, idx) => {
      if (s.type === "gap") {
        const w = cw * s.n;
        if (s.cls === "confirmed_missing") { ctx.save(); ctx.beginPath(); ctx.rect(x, pad.t, w, H - pad.t - pad.b); ctx.clip(); ctx.strokeStyle = "rgba(226,128,90,.45)"; for (let k = -H; k < w + H; k += 7) { ctx.beginPath(); ctx.moveTo(x + k, pad.t); ctx.lineTo(x + k - H, H); ctx.stroke(); } ctx.restore(); }
        else { ctx.strokeStyle = "rgba(220,240,180,.4)"; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(x + w / 2, pad.t); ctx.lineTo(x + w / 2, H - pad.b); ctx.stroke(); ctx.setLineDash([]); }
        ctx.fillStyle = s.cls === "confirmed_missing" ? "#e2805a" : "#c3cbb0"; ctx.save(); ctx.translate(x + w / 2 + 3, pad.t + 4); ctx.rotate(Math.PI / 2); ctx.fillText(s.cls, 0, 0); ctx.restore();
        x += w; return;
      }
      const up = s.c >= s.o, col = s.corrected ? "#86c9b9" : up ? "#c9f35c" : "#e2805a", cx = Math.round(x + cw / 2) + .5;
      ctx.strokeStyle = col; ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(cx, y(s.h)); ctx.lineTo(cx, y(s.l)); ctx.stroke();
      const bw = Math.max(2, cw * .62), top = y(Math.max(s.o, s.c)), bh = Math.max(1, Math.abs(y(s.o) - y(s.c)));
      if (up) ctx.fillRect(cx - bw / 2, top, bw, bh); else { ctx.fillStyle = "#0b0d07"; ctx.fillRect(cx - bw / 2, top, bw, bh); ctx.strokeRect(cx - bw / 2 + .5, top + .5, bw - 1, bh - 1); }
      (s.flags || []).forEach((f, k) => { const c2 = { duplicate: "#8fb8ff", out_of_order: "#e2c25a", corrected: "#86c9b9", rejected: "#e2805a" }[f]; ctx.fillStyle = c2; const yy = y(s.h) - 8 - k * 9; ctx.beginPath(); ctx.moveTo(cx, yy + 4); ctx.lineTo(cx - 4, yy - 3); ctx.lineTo(cx + 4, yy - 3); ctx.closePath(); ctx.fill(); });
      if (idx % 10 === 0) { ctx.fillStyle = "#97a083"; ctx.fillText(fmtT(s.ts), x, H - 8); }
      x += cw;
    });
    const lb = vb.at(-1);
    if (lb) { ctx.fillStyle = "#c9f35c"; const yy = y(lb.c); ctx.fillRect(W - pad.r + 2, yy - 8, pad.r - 4, 16); ctx.fillStyle = "#141806"; ctx.fillText(lb.c.toFixed(2), W - pad.r + 6, yy + 3); ohlc.textContent = `SIM · 1m · ${fmtT(lb.ts)}  O ${lb.o.toFixed(2)}  H ${lb.h.toFixed(2)}  L ${lb.l.toFixed(2)}  C ${lb.c.toFixed(2)}`; }
  };

  const render = () => {
    Object.entries(tally).forEach(([k, v]) => { if (counts[k]) counts[k].textContent = v; });
    receipts.innerHTML = log.slice(0, 8).map(e => `<li data-s="${e.gap ? "gap" : e.st}"><span>${fmtT(e.ts)}</span><span class="st">${e.gap ? e.gap.cls : e.st}</span><span>${e.gap ? `Gap classified before the bar: ${e.gap.cls === "confirmed_missing" ? "3 bars missing inside the session" : "session closed overnight"}.` : e.reason}</span></li>`).join("");
    draw();
  };
  const announce = e => { if (e) status.textContent = `Update ${e.step + 1} of ${N}: ${e.gap ? e.gap.cls : e.st}. ${e.gap ? "" : e.reason}`; };

  let timer = 0;
  const stop = () => { clearInterval(timer); timer = 0; playBtn.setAttribute("aria-pressed", "false"); playBtn.textContent = pos >= N ? "Replay" : "Play"; };
  const step = () => { const e = process(); render(); if (!e || pos >= N) stop(); return e; };
  const run = until => { let e; while (pos < N) { e = process(); if (until(e)) break; } render(); announce(e); if (pos >= N) stop(); };

  reset(); run(e => e.step >= 23);
  if (reduce.matches) run(() => false);
  playBtn.textContent = pos >= N ? "Replay" : "Play";

  $$(".lab-btn", lab).forEach(b => b.addEventListener("click", () => {
    const act = b.dataset.act;
    if (act === "play") {
      if (timer) { stop(); announce(log[0]); return; }
      if (pos >= N) { reset(); run(e => e.step >= 23); }
      if (reduce.matches) { run(() => false); return; }
      playBtn.setAttribute("aria-pressed", "true"); playBtn.textContent = "Pause";
      timer = setInterval(step, 420);
    }
    if (act === "step") { stop(); if (pos >= N) { reset(); run(e => e.step >= 23); } announce(step()); }
    if (act === "next") { stop(); if (pos >= N) { reset(); } run(e => e.st !== "accepted" || !!e.gap); }
    if (act === "reset") { stop(); reset(); run(e => e.step >= 23); if (reduce.matches) run(() => false); stop(); }
  }));
  if ("ResizeObserver" in window) new ResizeObserver(() => draw()).observe(cv);
  document.fonts?.ready.then(draw);
})();
