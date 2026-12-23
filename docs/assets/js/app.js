/* MyPortfolio 6.0 — shared interactions. Progressive: every page is complete without this file. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const ROOT = html.dataset.root || "./";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const motionOK = () => !reduce.matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* theme ------------------------------------------------------------------ */
  const themeBtn = $(".theme-toggle");
  const syncTheme = () => {
    const dark = html.dataset.theme !== "light";
    themeBtn?.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    $('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0b0b0a" : "#f2ede2");
  };
  const toggleTheme = () => {
    const next = html.dataset.theme === "light" ? "dark" : "light";
    const apply = () => { html.dataset.theme = next; try { localStorage.setItem("mz-theme", next); } catch (e) {} syncTheme(); };
    if (document.startViewTransition && motionOK()) document.startViewTransition(apply); else apply();
  };
  themeBtn?.addEventListener("click", toggleTheme);
  syncTheme();

  /* header: border once scrolled, mobile menu, current section ------------- */
  const header = $(".site-header");
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { header?.classList.toggle("scrolled", scrollY > 8); ticking = false; }); };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  const menuBtn = $(".menu-toggle"), menu = $("#site-menu");
  const setMenu = open => { menuBtn?.setAttribute("aria-expanded", String(open)); menuBtn?.setAttribute("aria-label", open ? "Close menu" : "Open menu"); menu?.classList.toggle("open", open); };
  menuBtn?.addEventListener("click", e => { const open = menuBtn.getAttribute("aria-expanded") !== "true"; setMenu(open); if (open && e.detail === 0) $("a", menu)?.focus(); });
  menu?.addEventListener("keydown", e => {
    if (e.key !== "Tab" || menuBtn?.getAttribute("aria-expanded") !== "true") return;
    const links = $$("a", menu).filter(a => a.offsetParent), last = links[links.length - 1];
    if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); menuBtn.focus(); }
  });
  menu?.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  addEventListener("keydown", e => { if (e.key === "Escape" && menuBtn?.getAttribute("aria-expanded") === "true") { setMenu(false); menuBtn.focus(); } });

  const navLinks = $$('#site-menu a[href^="#"]');
  if (navLinks.length && "IntersectionObserver" in window) {
    const map = new Map(navLinks.map(a => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.removeAttribute("aria-current"));
      map.get(e.target.id)?.setAttribute("aria-current", "true");
    }), { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* reel: flagship posters, synced with the index ------------------------- */
  const reel = $(".reel");
  const setSlide = reel ? (() => {
    const slides = $$(".slide", reel), tabs = $$(".reel-tab", reel), pauseBtn = $(".reel-pause", reel);
    let cur = 0, userPaused = false, visible = true, holdUntilLeave = false;
    const load = s => { const img = $("img[data-src]", s); if (img) { img.srcset = img.dataset.srcset; img.src = img.dataset.src; img.removeAttribute("data-src"); } };
    const show = (i, fromUser) => {
      i = (i + slides.length) % slides.length;
      load(slides[i]);
      slides.forEach((s, k) => { s.classList.toggle("on", k === i); s.toggleAttribute("aria-hidden", k !== i); });
      tabs.forEach((t, k) => t.setAttribute("aria-pressed", String(k === i)));
      if (fromUser) stopAuto();
      cur = i;
      // restart the progress animation on the active tab
      const bar = $(".reel-bar", tabs[i]); if (bar) { bar.style.animation = "none"; void bar.offsetWidth; bar.style.animation = ""; }
    };
    const auto = motionOK() && slides.length > 1;
    const sync = () => reel.classList.toggle("hold", userPaused || !visible || document.hidden || holdUntilLeave);
    const stopAuto = () => { userPaused = true; pauseBtn?.setAttribute("aria-pressed", "true"); pauseBtn?.setAttribute("aria-label", "Play the reel"); sync(); };
    if (auto) {
      reel.classList.add("auto");
      if (pauseBtn) {
        pauseBtn.hidden = false;
        pauseBtn.addEventListener("click", () => {
          userPaused = pauseBtn.getAttribute("aria-pressed") !== "true";
          pauseBtn.setAttribute("aria-pressed", String(userPaused));
          pauseBtn.setAttribute("aria-label", userPaused ? "Play the reel" : "Pause the reel");
          sync();
        });
      }
      reel.addEventListener("animationend", e => { if (e.animationName === "fill" && !reel.classList.contains("hold")) show(cur + 1); });
      reel.addEventListener("pointerenter", () => { holdUntilLeave = true; sync(); });
      reel.addEventListener("pointerleave", () => { holdUntilLeave = false; sync(); });
      reel.addEventListener("focusin", () => { holdUntilLeave = true; sync(); });
      reel.addEventListener("focusout", e => { if (!reel.contains(e.relatedTarget)) { holdUntilLeave = false; sync(); } });
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: .25 }).observe(reel);
      document.addEventListener("visibilitychange", sync);
    }
    tabs.forEach((t, i) => t.addEventListener("click", () => show(i, true)));
    // warm the remaining posters once the page is idle
    const idle = window.requestIdleCallback || (f => setTimeout(f, 1200));
    addEventListener("load", () => idle(() => slides.forEach(load)), { once: true });
    // films: rendered only when a slide carries data-film (published, cleared films)
    slides.filter(s => s.dataset.film).forEach(s => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "reel-play";
      b.innerHTML = '<svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M5 3.2v9.6a.5.5 0 0 0 .76.43l7.7-4.8a.5.5 0 0 0 0-.86l-7.7-4.8A.5.5 0 0 0 5 3.2Z"/></svg>Play film';
      b.setAttribute("aria-label", "Play the " + ($(".slate-name", s)?.textContent || "") + " film");
      s.append(b);
      b.addEventListener("click", () => {
        stopAuto();
        const v = document.createElement("video");
        v.controls = true; v.playsInline = true; v.preload = "metadata";
        const img = $("img", s); if (img) v.poster = img.currentSrc || img.src;
        v.src = s.dataset.film;
        if (s.dataset.captions) { const tr = document.createElement("track"); tr.kind = "captions"; tr.srclang = "en"; tr.label = "English"; tr.src = s.dataset.captions; tr.default = true; v.append(tr); }
        img?.replaceWith(v); b.remove(); v.focus(); v.play().catch(() => {});
      });
    });
    return show;
  })() : null;

  /* flagship index: opening or hovering a row cues its poster -------------- */
  $$(".fx").forEach(li => {
    const d = $("details", li), i = +li.dataset.slide;
    d?.addEventListener("toggle", () => { if (d.open && setSlide) setSlide(i, true); });
    li.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && setSlide && reel && reel.getBoundingClientRect().bottom > 80) setSlide(i, true); });
  });

  /* explorer: filters, search, list/atlas --------------------------------- */
  const xp = $("#explore");
  if (xp) {
    const rows = $$(".xr", xp), chips = $$(".chip[data-filter]", xp), q = $("#xp-q"), status = $("#xp-status");
    const atlas = $("#atlas"), list = $("#xp-list");
    let filter = "all", atlasApi = null, ready = false;
    const apply = () => {
      const terms = (q?.value || "").trim().toLowerCase().split(/\s+/).filter(Boolean);
      let n = 0;
      rows.forEach(r => {
        const ok = (filter === "all" || r.dataset.filters.split(" ").includes(filter)) && terms.every(t => r.dataset.search.includes(t));
        r.hidden = !ok; if (ok) n++;
      });
      const label = filter === "all" ? "" : " in " + chips.find(c => c.dataset.filter === filter)?.firstChild.textContent.trim();
      status.textContent = n ? `Showing ${n} of ${rows.length} projects${label}.` : "No projects match. Try another word or area.";
      atlasApi?.dim(new Set(rows.filter(r => !r.hidden).map(r => r.dataset.slug)), filter);
      if (ready) {
        const u = new URL(location.href);
        filter === "all" ? u.searchParams.delete("area") : u.searchParams.set("area", filter);
        q?.value.trim() ? u.searchParams.set("q", q.value.trim()) : u.searchParams.delete("q");
        if (u.href !== location.href) history.replaceState(history.state, "", u);
      }
    };
    const setFilter = f => { filter = f; chips.forEach(c => c.setAttribute("aria-pressed", String(c.dataset.filter === f))); apply(); };
    chips.forEach(c => c.addEventListener("click", () => setFilter(c.dataset.filter)));
    q?.addEventListener("input", apply);
    $$(".seg button", xp).forEach(b => b.addEventListener("click", () => {
      const v = b.dataset.view;
      $$(".seg button", xp).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      list.hidden = v === "atlas"; atlas.hidden = v !== "atlas";
      if (v === "atlas" && !atlasApi) atlasApi = buildAtlas(atlas, rows, chips, setFilter);
      apply();
    }));
    const sp = new URLSearchParams(location.search), area = sp.get("area");
    if (q && sp.get("q")) q.value = sp.get("q").slice(0, 60);
    if (area && chips.some(c => c.dataset.filter === area)) setFilter(area); else apply();
    ready = true;
  }

  function buildAtlas(box, rows, chips, setFilter) {
    const svg = $("svg", box), NS = "http://www.w3.org/2000/svg";
    const areas = chips.filter(c => c.dataset.filter !== "all").map(c => ({ id: c.dataset.filter, label: c.firstChild.textContent.trim() }));
    const projects = rows.map(r => ({ slug: r.dataset.slug, name: r.dataset.name, href: $(".xr-name a", r)?.getAttribute("href"), ext: $(".xr-name a", r)?.target === "_blank", flag: r.dataset.tier === "flagship", areas: r.dataset.filters.split(" ") }));
    const el = (n, a = {}) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
    let nodes = [], links = [], live = new Set(projects.map(p => p.slug)), liveArea = "all";
    const draw = () => {
      const W = Math.max(320, box.clientWidth), narrow = W < 640;
      const rowH = narrow ? 30 : 36, H = Math.max(areas.length, projects.length) * rowH + 20;
      const ax = narrow ? 104 : Math.min(260, W * .24), px = narrow ? W - 150 : W * .56;
      const ay = i => 10 + (H - 20) / areas.length * (i + .5), py = i => 10 + rowH * (i + .5);
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", W); svg.setAttribute("height", H);
      svg.textContent = ""; nodes = []; links = [];
      const gl = el("g"); svg.append(gl);
      let k = 0;
      projects.forEach((p, j) => p.areas.forEach(a => {
        const i = areas.findIndex(x => x.id === a); if (i < 0) return;
        const x1 = ax, y1 = ay(i), x2 = px, y2 = py(j), mx = (x1 + x2) / 2;
        const path = el("path", { class: "lk", d: `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}` });
        path.dataset.a = a; path.dataset.p = p.slug; path.style.setProperty("--i", k++);
        gl.append(path); links.push(path);
        try { path.style.setProperty("--len", Math.ceil(path.getTotalLength())); } catch (e) {}
      }));
      areas.forEach((a, i) => {
        const g = el("g", { class: "an an-area", tabindex: "0", role: "button", "aria-label": `Show ${a.label} projects` });
        g.dataset.a = a.id;
        g.append(el("circle", { cx: ax, cy: ay(i), r: 6 }));
        const t = el("text", { x: ax - 14, y: ay(i) + 5, "text-anchor": "end" }); t.textContent = a.label; if (narrow) t.setAttribute("font-size", "12"); g.append(t);
        g.addEventListener("click", () => setFilter(liveArea === a.id ? "all" : a.id));
        g.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); g.dispatchEvent(new Event("click")); } });
        svg.append(g); nodes.push(g);
      });
      projects.forEach((p, j) => {
        const g = p.href ? el("a", { href: p.href, class: "an an-proj" + (p.flag ? " flag" : "") }) : el("g", { class: "an an-proj", tabindex: "0", role: "img", "aria-label": p.name + " (private repository)" });
        if (p.href && p.ext) { g.setAttribute("target", "_blank"); g.setAttribute("rel", "noopener"); g.setAttribute("aria-label", p.name + " (opens in new tab)"); }
        else if (p.href) g.setAttribute("aria-label", p.name);
        g.dataset.p = p.slug;
        g.append(el("circle", { cx: px, cy: py(j), r: p.flag ? 7 : 5 }));
        const t = el("text", { x: px + 14, y: py(j) + 5 }); t.textContent = p.name; if (narrow) t.setAttribute("font-size", "12.5"); g.append(t);
        svg.append(g); nodes.push(g);
      });
      nodes.forEach(n => {
        const on = () => hl(n.dataset.a, n.dataset.p), off = () => hl();
        n.addEventListener("pointerenter", on); n.addEventListener("pointerleave", off);
        n.addEventListener("focus", on); n.addEventListener("blur", off);
      });
      dim(live, liveArea);
    };
    const hl = (a, p) => {
      svg.classList.toggle("hl", !!(a || p));
      const hit = new Set();
      links.forEach(l => { const on = (a && l.dataset.a === a) || (p && l.dataset.p === p); l.classList.toggle("on", !!on); if (on) { hit.add("a:" + l.dataset.a); hit.add("p:" + l.dataset.p); } });
      nodes.forEach(n => n.classList.toggle("on", hit.has(n.dataset.a ? "a:" + n.dataset.a : "p:" + n.dataset.p)));
    };
    const dim = (set, area) => {
      live = set; liveArea = area;
      nodes.forEach(n => n.classList.toggle("off", n.dataset.p ? !set.has(n.dataset.p) : area !== "all" && n.dataset.a !== area));
      links.forEach(l => l.classList.toggle("off", !set.has(l.dataset.p) || (area !== "all" && l.dataset.a !== area)));
    };
    draw();
    let t = 0; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(draw, 120); }).observe(box);
    return { dim };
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

  /* screenshot lightbox (case studies) ------------------------------------- */
  const shots = $$("[data-shot],[data-lightbox]");
  if (shots.length) {
    const lb = document.createElement("dialog");
    lb.className = "lightbox"; lb.setAttribute("aria-label", "Screenshot viewer");
    lb.innerHTML = `<img alt=""><div class="lightbox-bar"><p class="cap"></p><div class="lightbox-nav"><button class="icon-btn lightbox-prev" type="button" data-step="-1" aria-label="Previous screenshot"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M10 3 5 8l5 5"/></svg></button><span class="lightbox-count"></span><button class="icon-btn lightbox-next" type="button" data-step="1" aria-label="Next screenshot"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 3 5 5-5 5"/></svg></button></div><button class="icon-btn lb-close" type="button" aria-label="Close"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button></div>`;
    document.body.append(lb);
    const img = $("img", lb), cap = $(".cap", lb), count = $(".lightbox-count", lb);
    let cur = 0;
    const show = i => {
      cur = (i + shots.length) % shots.length; const b = shots[cur];
      if (b.dataset.w && b.dataset.h) { img.width = +b.dataset.w; img.height = +b.dataset.h; } else { img.removeAttribute("width"); img.removeAttribute("height"); }
      img.src = b.dataset.shot || b.dataset.lightbox; img.alt = b.dataset.alt || $("img", b)?.alt || ""; cap.textContent = b.dataset.caption || img.alt;
      count.textContent = `${cur + 1} / ${shots.length}`;
    };
    $(".lightbox-nav", lb).hidden = shots.length < 2;
    $$("[data-step]", lb).forEach(b => b.addEventListener("click", () => show(cur + +b.dataset.step)));
    lb.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(cur + 1); else if (e.key === "ArrowLeft") show(cur - 1); });
    $(".lb-close", lb).addEventListener("click", () => lb.close());
    lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
    shots.forEach((b, i) => b.addEventListener("click", () => { show(i); lb.showModal(); }));
  }

  /* case-study contents: highlight the section in view --------------------- */
  const toc = $$(".cs-toc a");
  if (toc.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      toc.forEach(a => a.toggleAttribute("aria-current", a.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-30% 0px -60% 0px" });
    toc.forEach(a => { const s = document.getElementById(a.getAttribute("href").slice(1)); if (s) io.observe(s); });
  }

  /* .reveal sections: mark .in once visible so section widgets can start ----- */
  const reveals = $$(".reveal");
  if (reveals.length) {
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
      reveals.forEach(r => io.observe(r));
    } else reveals.forEach(r => r.classList.add("in"));
  }

  /* command palette (Ctrl/⌘ K) -------------------------------------------- */
  const pal = $("dialog.palette"), palData = $("#palette-data");
  if (pal && palData && typeof pal.showModal === "function") {
    const items = JSON.parse(palData.textContent), input = $("input", pal), list = $(".palette-list", pal);
    let shown = [], active = 0;
    const resolve = h => /^https?:/.test(h) ? h : h.startsWith("#") ? (document.getElementById(h.slice(1)) ? h : ROOT + h) : ROOT + h;
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      shown = items.filter(it => !q || `${it.t} ${it.s || ""} ${it.g}`.toLowerCase().includes(q));
      active = Math.min(active, Math.max(0, shown.length - 1));
      list.textContent = "";
      if (!shown.length) { list.innerHTML = '<li class="none" role="presentation">No matches.</li>'; input.removeAttribute("aria-activedescendant"); return; }
      let g = "";
      shown.forEach((it, i) => {
        if (it.g !== g) { g = it.g; const h = document.createElement("li"); h.className = "pg"; h.setAttribute("role", "presentation"); h.textContent = g; list.append(h); }
        const li = document.createElement("li");
        li.id = "pal-" + i; li.setAttribute("role", "option");
        const a = document.createElement("span"); a.textContent = it.t;
        if (it.s) { const s = document.createElement("small"); s.textContent = it.s; a.append(" ", s); }
        const k = document.createElement("span"); k.className = "k"; k.textContent = it.x ? "New tab" : it.a ? "Action" : it.k === "case" ? "Case study" : "Go to";
        li.append(a, k);
        li.addEventListener("click", () => run(i));
        li.addEventListener("pointermove", () => { if (active !== i) { active = i; mark(); } });
        list.append(li);
      });
      mark();
    };
    const mark = () => {
      $$("[role=option]", list).forEach((li, i) => li.setAttribute("aria-selected", String(i === active)));
      const el = $("#pal-" + active, list); if (el) { input.setAttribute("aria-activedescendant", el.id); el.scrollIntoView({ block: "nearest" }); }
    };
    const run = i => {
      const it = shown[i]; if (!it) return;
      pal.close();
      if (it.a === "theme") return toggleTheme();
      if (it.x) return void window.open(it.h, "_blank", "noopener");
      const href = resolve(it.h);
      if (href.startsWith("#")) { const t = document.getElementById(href.slice(1)); t.scrollIntoView({ behavior: motionOK() ? "smooth" : "auto" }); history.replaceState(null, "", href); t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
      else location.href = href;
    };
    const open = () => { if (pal.open) return; input.value = ""; active = 0; draw(); pal.showModal(); input.focus(); };
    $(".palette-btn")?.addEventListener("click", open);
    addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.open ? pal.close() : open(); } });
    input.addEventListener("input", () => { active = 0; draw(); });
    input.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % Math.max(1, shown.length); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + shown.length) % Math.max(1, shown.length); mark(); }
      else if (e.key === "Enter") { e.preventDefault(); run(active); }
    });
    pal.addEventListener("click", e => { if (e.target === pal) pal.close(); });
    $(".palette-close", pal)?.addEventListener("click", () => pal.close());
  }

  /* local time in Dubai, year --------------------------------------------- */
  const clock = $("#dubai-time");
  if (clock) { const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dubai", hour: "2-digit", minute: "2-digit" }); const tick = () => { clock.textContent = f.format(new Date()) + " in Dubai"; }; tick(); setInterval(tick, 30000); }
  const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();
})();
