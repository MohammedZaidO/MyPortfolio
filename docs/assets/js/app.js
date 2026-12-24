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
    $('meta[name="theme-color"]')?.setAttribute("content", dark ? "#121314" : "#ECECE8");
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
