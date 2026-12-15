/* Mohammed Zaid — Engineering Portfolio 2.0. Progressive enhancement only:
   every section is readable without JavaScript. */
(() => {
  "use strict";
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  doc.classList.add("js");

  /* theme ---------------------------------------------------------------- */
  const themeBtn = $(".theme-toggle");
  const syncThemeLabel = () => {
    if (!themeBtn) return;
    const light = doc.dataset.theme === "light";
    themeBtn.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    themeBtn.setAttribute("aria-pressed", String(light));
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", light ? "#f5f4f0" : "#0b0c0e");
  };
  themeBtn?.addEventListener("click", () => {
    doc.dataset.theme = doc.dataset.theme === "light" ? "dark" : "light";
    try { localStorage.setItem("mz-theme", doc.dataset.theme); } catch (_) {}
    syncThemeLabel();
  });
  syncThemeLabel();

  /* header state + reading progress ------------------------------------- */
  const header = $(".site-header");
  const onScroll = () => {
    const y = scrollY;
    header?.classList.toggle("scrolled", y > 8);
    const max = doc.scrollHeight - innerHeight;
    header?.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : "0");
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* mobile menu ---------------------------------------------------------- */
  const menuBtn = $(".menu-toggle");
  const menu = $("#site-menu");
  const setMenu = open => {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("open", open);
  };
  menuBtn?.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  menu?.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  const menuOpen = () => menuBtn?.getAttribute("aria-expanded") === "true";
  menuBtn?.addEventListener("click", e => { if (menuOpen() && e.detail === 0) requestAnimationFrame(() => $("a", menu)?.focus()); });
  addEventListener("keydown", e => {
    if (e.key === "Escape" && menuOpen()) { setMenu(false); menuBtn.focus(); }
    if (e.key === "Tab" && menuOpen()) {
      const links = $$("a", menu), first = links[0], last = links[links.length - 1];
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); menuBtn.focus(); }
      else if (!e.shiftKey && document.activeElement === menuBtn) { e.preventDefault(); first?.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); menuBtn.focus(); }
      else if (e.shiftKey && document.activeElement === menuBtn) { e.preventDefault(); last?.focus(); }
    }
  });

  /* smooth scrolling (desktop, motion allowed) ---------------------------- */
  let lenis = null;
  if (window.Lenis && finePointer.matches && !reduceMotion.matches) {
    lenis = new window.Lenis({ duration: 1.05, easing: t => 1 - Math.pow(1 - t, 3.2), smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    lenis.on("scroll", onScroll);
  }
  // in-page anchors: smooth via Lenis when active, and move focus for keyboard/screen readers
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute("href").slice(1);
    const target = id && document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    const offset = -(header?.offsetHeight || 64) - 12;
    if (lenis) lenis.scrollTo(target, { offset });
    else target.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
    history.pushState(null, "", "#" + id);
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });

  /* reveal on scroll ----------------------------------------------------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(el => io.observe(el));
  } else revealEls.forEach(el => el.classList.add("in"));

  /* pointer spotlight on cards ------------------------------------------ */
  if (finePointer.matches) {
    document.addEventListener("pointermove", e => {
      const el = e.target.closest?.(".spot");
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  }

  /* active nav link (scroll spy) ---------------------------------------- */
  const spy = (links, cls, attr) => {
    const map = new Map();
    links.forEach(a => { const s = document.getElementById(a.hash.slice(1)); if (s) map.set(s, a); });
    if (!map.size || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        links.forEach(l => { cls && l.classList.remove(cls); attr && l.removeAttribute(attr); });
        const a = map.get(en.target);
        cls && a.classList.add(cls); attr && a.setAttribute(attr, "true");
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, s) => io.observe(s));
  };
  spy($$('.nav-links a[href^="#"]'), null, "aria-current");
  spy($$('.toc a[href^="#"]'), "active", null);

  /* hero schematic: highlight project paths ------------------------------ */
  const schematic = $(".schematic");
  if (schematic) {
    const btns = $$(".legend button", schematic);
    const select = key => {
      btns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.path === key)));
      $$("[data-paths]", schematic).forEach(el => {
        const on = el.dataset.paths.split(" ").includes(key);
        el.classList.toggle("on", on);
      });
      const active = btns.find(b => b.dataset.path === key);
      if (active) schematic.style.setProperty("--c", getComputedStyle(active).getPropertyValue("--c"));
      const out = $("#schematic-status");
      if (out && active) out.textContent = active.dataset.summary || "";
    };
    btns.forEach(b => {
      b.addEventListener("click", () => select(b.dataset.path));
      b.addEventListener("focus", () => select(b.dataset.path));
      if (finePointer.matches) b.addEventListener("mouseenter", () => select(b.dataset.path));
    });
    if (btns[0]) select(btns[0].dataset.path);
    if (!reduceMotion.matches) schematic.classList.add("live");
  }

  /* work: search + filters ---------------------------------------------- */
  const grid = $("#project-grid");
  if (grid) {
    const cards = $$(".card", grid);
    const filters = $$(".filter");
    const input = $("#project-search");
    const status = $("#result-status");
    const empty = $("#empty-state");
    let current = "all";
    const norm = s => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    const index = cards.map(c => norm(c.textContent + " " + (c.dataset.keywords || "")));

    filters.forEach(f => {
      const n = f.dataset.filter === "all" ? cards.length : cards.filter(c => c.dataset.categories.split(" ").includes(f.dataset.filter)).length;
      const badge = document.createElement("span");
      badge.className = "n"; badge.textContent = n; badge.setAttribute("aria-hidden", "true");
      f.append(badge);
    });

    const apply = () => {
      const terms = norm(input?.value.trim() || "").split(/\s+/).filter(Boolean);
      let shown = 0;
      cards.forEach((c, i) => {
        const okCat = current === "all" || c.dataset.categories.split(" ").includes(current);
        const okText = terms.every(t => index[i].includes(t));
        const show = okCat && okText;
        c.classList.toggle("is-hidden", !show);
        if (show) shown++;
      });
      filters.forEach(f => f.setAttribute("aria-pressed", String(f.dataset.filter === current)));
      if (empty) empty.hidden = shown !== 0;
      if (status) {
        const label = filters.find(f => f.dataset.filter === current)?.firstChild?.textContent.trim() || "All";
        status.textContent = `Showing ${shown} of ${cards.length} projects` + (current !== "all" ? ` in ${label}` : "") + (terms.length ? ` matching “${input.value.trim()}”` : "") + ".";
      }
      const params = new URLSearchParams(location.search);
      terms.length ? params.set("q", input.value.trim()) : params.delete("q");
      current !== "all" ? params.set("filter", current) : params.delete("filter");
      const qs = params.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    };
    const animate = fn => (document.startViewTransition && !reduceMotion.matches) ? document.startViewTransition(fn) : fn();

    filters.forEach(f => f.addEventListener("click", () => { current = f.dataset.filter; animate(apply); }));
    let t; input?.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => apply(), 120); });
    $("#clear-search")?.addEventListener("click", () => { if (input) input.value = ""; current = "all"; apply(); input?.focus(); });
    addEventListener("keydown", e => {
      if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement?.tagName || "") && input) { e.preventDefault(); input.focus(); }
    });
    const params = new URLSearchParams(location.search);
    if (params.get("q") && input) input.value = params.get("q");
    if (params.get("filter") && filters.some(f => f.dataset.filter === params.get("filter"))) current = params.get("filter");
    apply();
  }

  /* tabs (capabilities) — WAI-ARIA tabs pattern -------------------------- */
  $$("[role=tablist]").forEach(list => {
    const tabs = $$("[role=tab]", list);
    const activate = (tab, focus) => {
      tabs.forEach(t => {
        const sel = t === tab;
        t.setAttribute("aria-selected", String(sel));
        t.tabIndex = sel ? 0 : -1;
        const panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) {
          panel.hidden = !sel;
          if (sel && !reduceMotion.matches) { panel.removeAttribute("data-entering"); void panel.offsetWidth; panel.setAttribute("data-entering", ""); }
        }
      });
      if (focus) {
        tab.focus({ preventScroll: true });
        if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: reduceMotion.matches ? "auto" : "smooth" });
      }
    };
    const syncOrientation = () => list.setAttribute("aria-orientation", getComputedStyle(list).flexDirection === "row" ? "horizontal" : "vertical");
    syncOrientation(); addEventListener("resize", syncOrientation);
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", e => {
        const horiz = getComputedStyle(list).flexDirection === "row";
        const next = horiz ? "ArrowRight" : "ArrowDown", prev = horiz ? "ArrowLeft" : "ArrowUp";
        let j = null;
        if (e.key === next) j = (i + 1) % tabs.length;
        else if (e.key === prev) j = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === "Home") j = 0;
        else if (e.key === "End") j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); activate(tabs[j], true); }
      });
    });
  });

  /* technology matrix ---------------------------------------------------- */
  const matrix = $(".matrix");
  if (matrix) {
    const chips = $$(".tech-chip");
    const out = $("#matrix-status");
    chips.forEach(chip => chip.addEventListener("click", () => {
      const on = chip.getAttribute("aria-pressed") !== "true";
      chips.forEach(c => c.setAttribute("aria-pressed", "false"));
      chip.setAttribute("aria-pressed", String(on));
      matrix.classList.toggle("filtering", on);
      let n = 0;
      $$("tbody tr", matrix).forEach(tr => {
        const m = on && (tr.dataset.group || "") === chip.dataset.group;
        tr.classList.toggle("match", m);
        if (m) n++;
      });
      if (out) out.textContent = on ? `Highlighting ${n} ${chip.textContent.trim()} technologies.` : "Showing all technologies.";
    }));
  }

  /* bar charts ----------------------------------------------------------- */
  const fmt = (v, d) => Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  $$(".chart-card[data-chart]").forEach(card => {
    const data = JSON.parse($("script[type='application/json']", card).textContent);
    const list = $(".bars", card);
    const caption = $(".chart-caption", card);
    const render = key => {
      const s = data.series[key];
      const max = s.max || Math.max(...s.rows.map(r => r.hi ?? r.v)) * 1.12;
      list.innerHTML = "";
      s.rows.forEach(r => {
        const li = document.createElement("li");
        li.className = "bar" + (r.featured ? " featured" : "");
        if (r.c) li.style.setProperty("--c", `var(--${r.c})`);
        li.innerHTML = `<span class="label">${r.label}${r.sub ? `<small>${r.sub}</small>` : ""}</span>
          <span class="track" aria-hidden="true"><span class="fill" style="--v:${(r.v / max * 100).toFixed(2)}"></span>${r.lo != null ? `<span class="range" style="--lo:${(r.lo / max * 100).toFixed(2)};--hi:${(r.hi / max * 100).toFixed(2)}"></span>` : ""}</span>
          <span class="value">${s.prefix || ""}${fmt(r.v, s.decimals ?? 2)}${s.unit || ""}</span>`;
        list.append(li);
      });
      if (caption) caption.textContent = s.caption || "";
      $$(".seg button", card).forEach(b => b.setAttribute("aria-pressed", String(b.dataset.series === key)));
    };
    $$(".seg button", card).forEach(b => b.addEventListener("click", () => render(b.dataset.series)));
    render(data.initial || Object.keys(data.series)[0]);
  });
  const chartCards = $$(".chart-card[data-chart]");
  if (chartCards.length && "IntersectionObserver" in window && !reduceMotion.matches) {
    doc.classList.add("charts-armed");
    const armed = new Set(chartCards);
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add("drawn"); armed.delete(en.target); io.unobserve(en.target); }
      if (!armed.size) doc.classList.remove("charts-armed");
    }, { threshold: 0.25 });
    chartCards.forEach(c => io.observe(c));
    const style = document.createElement("style");
    style.textContent = ".charts-armed .chart-card.drawn .bar .fill{width:calc(var(--v,0) * 1%)}";
    document.head.append(style);
  }

  /* process steps light up as they scroll in ---------------------------- */
  const steps = $$(".process li");
  if (steps.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        steps.forEach((s, i) => setTimeout(() => s.classList.add("lit"), reduceMotion.matches ? 0 : i * 140));
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(steps[0].parentElement);
  }

  /* interactive architecture diagram ------------------------------------ */
  $$(".arch[data-arch]").forEach(root => {
    const data = JSON.parse($("script[type='application/json']", root).textContent);
    const stage = $(".arch-stage", root);
    const detail = $(".arch-detail", root);
    const lanesEl = document.createElement("div");
    lanesEl.className = "arch-lanes";
    lanesEl.style.setProperty("--cols", data.lanes.length);
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "arch-svg"); svg.setAttribute("aria-hidden", "true");
    const nodes = new Map();
    data.lanes.forEach(lane => {
      const col = document.createElement("div");
      col.className = "arch-lane";
      col.innerHTML = `<h3 class="lane-title">${lane.title}</h3>`;
      lane.nodes.forEach(n => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "arch-node"; b.dataset.id = n.id;
        b.setAttribute("aria-pressed", "false");
        b.innerHTML = `${n.label}<small>${n.tech || ""}</small>`;
        col.append(b); nodes.set(n.id, { el: b, data: n });
      });
      lanesEl.append(col);
    });
    stage.innerHTML = ""; stage.append(svg, lanesEl);
    const paths = data.edges.map(([a, b]) => { const p = document.createElementNS(svgNS, "path"); p.dataset.a = a; p.dataset.b = b; svg.append(p); return p; });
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
          const x2 = (ltr ? B.left : B.right) - s.left, y2 = B.top + B.height / 2 - s.top;
          const mx = (x1 + x2) / 2;
          d = `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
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
      const n = nodes.get(id);
      const linked = new Set([id]);
      paths.forEach(p => {
        const on = p.dataset.a === id || p.dataset.b === id;
        p.classList.toggle("on", on);
        if (on) { linked.add(p.dataset.a); linked.add(p.dataset.b); }
      });
      nodes.forEach((v, k) => { v.el.setAttribute("aria-pressed", String(k === id)); v.el.classList.toggle("linked", linked.has(k)); });
      root.classList.add("has-focus");
      const names = [...linked].filter(k => k !== id).map(k => nodes.get(k).data.label);
      detail.innerHTML = `<h3>${n.data.label}</h3><p>${n.data.detail}</p>` +
        (names.length ? `<p class="small"><strong>Connects to:</strong> ${names.join(", ")}</p>` : "") +
        (n.data.evidence ? `<p class="small"><a class="link ext" href="${n.data.evidence}" target="_blank" rel="noopener">Source reference</a></p>` : "");
    };
    nodes.forEach((v, k) => {
      v.el.addEventListener("click", () => select(k));
      if (finePointer.matches) v.el.addEventListener("mouseenter", () => select(k));
    });
    if ("ResizeObserver" in window) new ResizeObserver(draw).observe(stage);
    addEventListener("load", draw);
    draw();
    if (data.initial) select(data.initial);
  });

  /* screenshot lightbox ------------------------------------------------- */
  const lb = $("dialog.lightbox");
  if (lb && typeof lb.showModal === "function") {
    const img = $("img", lb), cap = $(".lightbox-caption", lb);
    $$("[data-lightbox]").forEach(btn => btn.addEventListener("click", () => {
      img.src = btn.dataset.lightbox; img.alt = btn.querySelector("img")?.alt || "";
      cap.textContent = btn.dataset.caption || img.alt;
      lb.showModal(); lenis?.stop();
    }));
    lb.addEventListener("close", () => lenis?.start());
    lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
    $(".lightbox-close", lb)?.addEventListener("click", () => lb.close());
  }

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
