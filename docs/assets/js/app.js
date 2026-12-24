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
    $('meta[name="theme-color"]')?.setAttribute("content", dark ? "#090F14" : "#F5F1E8");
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
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => {
    const max = document.documentElement.scrollHeight - innerHeight;
    header?.classList.toggle("scrolled", scrollY > 8);
    header?.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : "0");
    ticking = false; }); };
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

  const navLinks = $$('#site-menu a[href^="#"], .nav-cta[href^="#"]');
  if (navLinks.length && "IntersectionObserver" in window) {
    const map = new Map(navLinks.map(a => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      navLinks.forEach(a => a.removeAttribute("aria-current"));
      map.get(e.target.id)?.setAttribute("aria-current", "true");
    }), { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
    const top = $(".hero");
    if (top) new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) navLinks.forEach(a => a.removeAttribute("aria-current")); }), { rootMargin: "-45% 0px -50% 0px" }).observe(top);
  }
  /* capsule indicator: slides to the current section's link; hidden when none */
  if (menu) {
    const place = () => {
      const a = $('a[aria-current]', menu);
      if (!a || !a.offsetParent || getComputedStyle(menu).flexDirection === "column") { menu.style.setProperty("--io", "0"); return; }
      const lr = menu.getBoundingClientRect(), r = a.getBoundingClientRect();
      menu.style.setProperty("--ix", `${r.left - lr.left}px`); menu.style.setProperty("--iw", `${r.width}px`); menu.style.setProperty("--io", "1");
    };
    new MutationObserver(place).observe(menu, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    addEventListener("resize", place, { passive: true }); place();
    const navEl = $(".nav", header);
    if (navEl && fine.matches) navEl.addEventListener("pointermove", e => { const r = navEl.getBoundingClientRect(); navEl.style.setProperty("--nx", `${((e.clientX - r.left) / r.width * 100).toFixed(1)}%`); });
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
      if (i !== cur) reel.dispatchEvent(new Event("reel:change"));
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
    /* cinema: click-to-load films. Posters only until a film is cleared. A local
       review manifest (docs/media/review.json, git-ignored) is read only with
       ?media=review, so production never requests media before a click. */
    const small = matchMedia("(max-width: 900px)");
    let active = null;
    const fmt = t => { t = Math.max(0, t | 0); return `${(t / 60) | 0}:${String(t % 60).padStart(2, "0")}`; };
    const ICONS = {
      play: '<path d="M5 3.2v9.6a.5.5 0 0 0 .76.43l7.7-4.8a.5.5 0 0 0 0-.86l-7.7-4.8A.5.5 0 0 0 5 3.2Z" fill="currentColor"/>',
      pause: '<path d="M5 3h2v10H5zM9 3h2v10H9z" fill="currentColor"/>',
      cc: '<rect x="1.5" y="3.5" width="13" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M7 7a1.6 1.6 0 1 0 0 2M11.5 7a1.6 1.6 0 1 0 0 2" fill="none" stroke="currentColor" stroke-width="1.2"/>',
      vol: '<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z" fill="currentColor"/><path d="M11 5.5a3.5 3.5 0 0 1 0 5" fill="none" stroke="currentColor" stroke-width="1.3"/>',
      mute: '<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z" fill="currentColor"/><path d="m11 6 3 4m0-4-3 4" stroke="currentColor" stroke-width="1.3"/>',
      full: '<path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" fill="none" stroke="currentColor" stroke-width="1.4"/>',
    };
    const ico = (k) => `<svg viewBox="0 0 16 16" aria-hidden="true">${ICONS[k]}</svg>`;
    const close = () => { if (!active) return; const { v, wrap, img } = active; v.pause(); v.removeAttribute("src"); $$("source", v).forEach(x => x.remove()); v.load(); wrap.replaceWith(img); active.slide.classList.remove("playing"); active.btn.hidden = false; active = null; };
    const open = (s, film, btn) => {
      close(); stopAuto();
      const name = $(".slate-name", s)?.textContent || "Project";
      const img = $("img, .reel-diagram", s);
      const wrap = document.createElement("div"); wrap.className = "player"; wrap.setAttribute("role", "region"); wrap.setAttribute("aria-label", `${name} film player`);
      const v = document.createElement("video");
      v.playsInline = true; v.preload = "metadata";
      if (img?.tagName === "IMG") v.poster = img.currentSrc || img.src;
      v.src = (small.matches && film.mobile) || film.desktop;
      if (film.captions) { const tr = document.createElement("track"); tr.kind = "captions"; tr.srclang = "en"; tr.label = "English"; tr.src = film.captions; tr.default = true; v.append(tr); }
      const bar = document.createElement("div"); bar.className = "pl-bar glass";
      bar.innerHTML = `<button type="button" class="pl-btn" data-a="play" aria-label="Pause">${ico("pause")}</button><span class="pl-t mono" aria-hidden="true">0:00</span><input class="pl-seek" type="range" min="0" max="1000" value="0" aria-label="Seek"><span class="pl-d mono" aria-hidden="true">0:00</span>${film.captions ? `<button type="button" class="pl-btn" data-a="cc" aria-pressed="true" aria-label="Captions">${ico("cc")}</button>` : ""}<button type="button" class="pl-btn" data-a="mute" aria-pressed="false" aria-label="Mute">${ico("vol")}</button><button type="button" class="pl-btn" data-a="full" aria-label="Full screen">${ico("full")}</button>`;
      wrap.append(v, bar); img.replaceWith(wrap); btn.hidden = true; s.classList.add("playing");
      active = { v, wrap, img, slide: s, btn };
      const playBtn = $('[data-a="play"]', bar), seek = $(".pl-seek", bar);
      const sync = () => { const p = v.paused; playBtn.innerHTML = ico(p ? "play" : "pause"); playBtn.setAttribute("aria-label", p ? "Play" : "Pause"); wrap.classList.toggle("paused", p); };
      const toggle = () => (v.paused ? v.play().catch(() => {}) : v.pause());
      const act = {
        play: toggle,
        cc: b => { const t = v.textTracks[0]; if (!t) return; const on = t.mode !== "showing"; t.mode = on ? "showing" : "hidden"; b.setAttribute("aria-pressed", String(on)); },
        mute: b => { v.muted = !v.muted; b.setAttribute("aria-pressed", String(v.muted)); b.innerHTML = ico(v.muted ? "mute" : "vol"); },
        full: () => (document.fullscreenElement ? document.exitFullscreen() : wrap.requestFullscreen?.().catch(() => {})),
      };
      bar.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b) act[b.dataset.a](b); });
      seek.addEventListener("input", () => { if (v.duration) v.currentTime = seek.value / 1000 * v.duration; });
      v.addEventListener("click", toggle);
      v.addEventListener("play", sync); v.addEventListener("pause", sync);
      v.addEventListener("loadedmetadata", () => { $(".pl-d", bar).textContent = fmt(v.duration); });
      v.addEventListener("timeupdate", () => { $(".pl-t", bar).textContent = fmt(v.currentTime); if (v.duration) { seek.value = String(Math.round(v.currentTime / v.duration * 1000)); seek.setAttribute("aria-valuetext", `${fmt(v.currentTime)} of ${fmt(v.duration)}`); } });
      wrap.addEventListener("keydown", e => {
        if (e.target === seek && /Arrow/.test(e.key)) return;
        const k = e.key.toLowerCase();
        if (k === " " || k === "k") { if (e.target.closest("button") && k === " ") return; e.preventDefault(); toggle(); }
        else if (k === "arrowleft" || k === "arrowright") { e.preventDefault(); v.currentTime = Math.max(0, v.currentTime + (k === "arrowleft" ? -5 : 5)); }
        else if (k === "m") act.mute($('[data-a="mute"]', bar)); else if (k === "f") act.full(); else if (k === "c" && film.captions) act.cc($('[data-a="cc"]', bar));
      });
      new IntersectionObserver(([e]) => { if (!e.isIntersecting && !document.fullscreenElement) v.pause(); }, { threshold: .2 }).observe(wrap);
      sync(); v.play().catch(sync); playBtn.focus();
    };
    const attach = (s, film) => {
      if (!film?.desktop || $(".reel-play", s)) return;
      const b = document.createElement("button");
      b.type = "button"; b.className = "reel-play glass";
      b.innerHTML = `${ico("play")}<span>Play film</span>${film.duration ? `<span class="mono">${film.duration}</span>` : ""}`;
      b.setAttribute("aria-label", `Play the ${$(".slate-name", s)?.textContent || ""} film${film.captions ? ", with captions" : ""}`);
      s.append(b); s.classList.add("has-film");
      b.addEventListener("click", () => open(s, film, b));
    };
    slides.filter(s => s.dataset.film).forEach(s => attach(s, { desktop: s.dataset.film, mobile: s.dataset.filmMobile, captions: s.dataset.captions }));
    if (new URLSearchParams(location.search).get("media") === "review") {
      const root = html.dataset.root || "./";
      fetch(root + "media/review.json", { cache: "no-store" }).then(r => (r.ok ? r.json() : null)).then(m => {
        if (!m?.films) return;
        reel.classList.add("review-media");
        slides.forEach(s => { const f = m.films[s.dataset.slug]; if (f) attach(s, { desktop: root + "media/" + f.desktop, mobile: f.mobile && root + "media/" + f.mobile, captions: f.captions && root + "media/" + f.captions, duration: f.duration }); });
      }).catch(() => {});
    }
    reel.addEventListener("reel:change", close);
    return show;
  })() : null;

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

  /* journey: capabilities / lab tabs; #lab in the URL opens the lab -------- */
  const jt = $$('.jr-tabs [role="tab"]');
  if (jt.length) {
    const bar = jt[0].parentElement;
    const sel = (t, focus) => {
      jt.forEach(x => { const on = x === t; x.setAttribute("aria-selected", String(on)); x.tabIndex = on ? 0 : -1; const pn = document.getElementById(x.getAttribute("aria-controls")); if (pn) pn.hidden = !on; });
      bar.style.setProperty("--tx", `${t.offsetLeft}px`); bar.style.setProperty("--tw", `${t.offsetWidth}px`);
      if (focus) t.focus();
    };
    jt.forEach((t, i) => {
      t.addEventListener("click", () => sel(t));
      t.addEventListener("keydown", e => {
        const k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: jt.length - 1 }[e.key];
        if (k !== undefined) { e.preventDefault(); sel(jt[(k + jt.length) % jt.length], true); }
      });
    });
    const fromHash = load => {
      const t = location.hash === "#lab" ? $("#tab-lab") : location.hash === "#caps" ? $("#tab-caps") : null;
      if (!t) return; sel(t);
      if (load) requestAnimationFrame(() => document.getElementById(t.getAttribute("aria-controls"))?.scrollIntoView());
    };
    sel(jt[0]); fromHash(true);
    addEventListener("hashchange", () => fromHash(true));
    addEventListener("resize", () => { const t = jt.find(x => x.getAttribute("aria-selected") === "true"); if (t) { bar.style.setProperty("--tx", `${t.offsetLeft}px`); bar.style.setProperty("--tw", `${t.offsetWidth}px`); } }, { passive: true });
  }

  /* explorer: compact cards; "Details" opens an accessible drawer ---------- */
  const xrs = $$(".xr");
  if (xrs.length && typeof HTMLDialogElement === "function") {
    const dlg = document.createElement("dialog");
    dlg.className = "drawer"; dlg.setAttribute("aria-labelledby", "drawer-title");
    dlg.innerHTML = '<div class="drawer-in"><button type="button" class="icon-btn drawer-x" aria-label="Close details"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button><div class="drawer-body"></div></div>';
    document.body.append(dlg);
    const body = $(".drawer-body", dlg); let opener = null;
    xrs.forEach(li => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "xr-more mono"; b.setAttribute("aria-haspopup", "dialog");
      b.innerHTML = `Details<span class="sr-only">: ${li.dataset.name}</span>`;
      li.append(b);
      b.addEventListener("click", () => {
        opener = b; body.replaceChildren();
        const c = li.cloneNode(true); $(".xr-more", c)?.remove();
        const h = $(".xr-name", c); if (h) h.id = "drawer-title";
        body.append(...c.childNodes); dlg.style.setProperty("--c", li.style.getPropertyValue("--c"));
        dlg.showModal();
      });
    });
    $(".drawer-x", dlg).addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => opener?.focus());
  }

  /* motion: aurora only while the hero is visible; one-time reveals; pointer
     light, card depth and magnetic buttons for fine pointers only --------- */
  const heroEl = $(".hero");
  if (heroEl && "IntersectionObserver" in window) {
    let vis = true;
    const still = () => heroEl.classList.toggle("still", !vis || document.hidden);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; still(); }).observe(heroEl);
    document.addEventListener("visibilitychange", still);
  }
  /* flagships on small screens: swipeable row + picker that tracks the visible card */
  const fgRow = $(".fg");
  if (fgRow) {
    const cells = $$(".fg-cell", fgRow), small = matchMedia("(max-width: 999px)");
    const pick = document.createElement("div");
    pick.className = "fg-pick";
    pick.setAttribute("role", "group");
    pick.setAttribute("aria-label", "Show a flagship project");
    const btns = cells.map((c, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip";
      b.textContent = $(".fg-name a", c).textContent;
      b.setAttribute("aria-pressed", String(i === 0));
      b.addEventListener("click", () => fgRow.scrollTo({ left: c.offsetLeft - cells[0].offsetLeft, behavior: motionOK() ? "smooth" : "auto" }));
      pick.append(b);
      return b;
    });
    fgRow.before(pick);
    let raf = 0;
    fgRow.addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(() => {
      raf = 0; if (!small.matches) return;
      const x = fgRow.scrollLeft, end = fgRow.scrollWidth - fgRow.clientWidth - 2;
      let k = x >= end ? cells.length - 1 : 0, best = Infinity;
      if (x < end) cells.forEach((c, i) => { const d = Math.abs(c.offsetLeft - cells[0].offsetLeft - x); if (d < best) { best = d; k = i; } });
      btns.forEach((b, i) => b.setAttribute("aria-pressed", String(i === k)));
    }); }, { passive: true });
  }
  const rvEls = $$(".band .sh, .fg-card, .hero-stack, .cinema .reel, .xr, .ar, .jr-panel, .contact-grid>*");
  if ("IntersectionObserver" in window && motionOK()) {
    html.classList.add("rv-on");
    const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    rvEls.forEach((el, i) => { el.style.setProperty("--i", String(i % 6)); rio.observe(el); });
  } else rvEls.forEach(el => el.classList.add("in"));
  if (fine.matches && motionOK()) {
    const track = (el, tilt) => {
      let raf = 0, ev = null;
      el.addEventListener("pointermove", e => { ev = e; if (!raf) raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`); el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        if (tilt) { el.style.setProperty("--rx", `${((.5 - y) * tilt).toFixed(2)}deg`); el.style.setProperty("--ry", `${((x - .5) * tilt).toFixed(2)}deg`); }
        raf = 0; }); }, { passive: true });
      el.addEventListener("pointerleave", () => { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); });
    };
    $$(".fg-card").forEach(c => track(c, 3));
    $$(".xr").forEach(c => track(c, 0));
    if (heroEl) track(heroEl, 0);
    $$(".btn-primary, .nav-cta").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 6}px ${((e.clientY - r.top) / r.height - .5) * 6}px`; }, { passive: true });
      b.addEventListener("pointerleave", () => { b.style.translate = ""; });
    });
  }

  /* local time in Dubai, year --------------------------------------------- */
  const clock = $("#dubai-time");
  if (clock) { const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dubai", hour: "2-digit", minute: "2-digit" }); const tick = () => { clock.textContent = f.format(new Date()) + " in Dubai"; }; tick(); setInterval(tick, 30000); }
  const yr = $("#year"); if (yr) yr.textContent = new Date().getFullYear();
})();
