/* Mohammed Zaid — Portfolio rev 5.0. Progressive enhancement only:
   every section is readable without JavaScript, and all motion respects
   prefers-reduced-motion. No dependencies. */
(() => {
  "use strict";
  const doc = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  let lastMove = 0;
  addEventListener("pointermove", () => { lastMove = performance.now(); }, { passive: true });
  const wide = matchMedia("(min-width: 901px)");
  const motionOK = () => !reduceMotion.matches;
  const hasIO = "IntersectionObserver" in window;
  const idle = cb => ("requestIdleCallback" in window ? requestIdleCallback(cb, { timeout: 1200 }) : setTimeout(cb, 200));
  doc.classList.add("js");
  requestAnimationFrame(() => requestAnimationFrame(() => doc.classList.add("loaded")));

  /* theme ---------------------------------------------------------------- */
  const themeBtn = $(".theme-toggle");
  const syncThemeLabel = () => {
    if (!themeBtn) return;
    const light = doc.dataset.theme === "light";
    themeBtn.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
    themeBtn.setAttribute("aria-pressed", String(light));
    $('meta[name="theme-color"]')?.setAttribute("content", light ? "#f1ece2" : "#0c0c0a");
  };
  const setTheme = (next, origin) => {
    const apply = () => {
      doc.dataset.theme = next;
      try { localStorage.setItem("mz-theme", next); } catch (_) {}
      syncThemeLabel();
    };
    if (document.startViewTransition && motionOK()) {
      const r = origin?.getBoundingClientRect();
      const x = r ? r.left + r.width / 2 : innerWidth - 40, y = r ? r.top + r.height / 2 : 0;
      doc.style.setProperty("--vt-x", x + "px"); doc.style.setProperty("--vt-y", y + "px");
      doc.style.setProperty("--vt-r", Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + "px");
      doc.classList.add("theme-vt");
      const vt = document.startViewTransition(apply);
      vt.finished.finally(() => doc.classList.remove("theme-vt"));
    } else {
      if (motionOK()) { doc.classList.add("theme-fade"); setTimeout(() => doc.classList.remove("theme-fade"), 450); }
      apply();
    }
  };
  const toggleTheme = origin => setTheme(doc.dataset.theme === "light" ? "dark" : "light", origin);
  themeBtn?.addEventListener("click", () => toggleTheme(themeBtn));
  syncThemeLabel();

  /* header state + reading progress ------------------------------------- */
  const header = $(".site-header");
  let ticking = false;
  const scrollJobs = [];
  const onScroll = () => {
    const y = scrollY;
    header?.classList.toggle("scrolled", y > 8);
    const max = doc.scrollHeight - innerHeight;
    header?.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : "0");
    scrollJobs.forEach(f => f());
    ticking = false;
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", () => requestAnimationFrame(onScroll));

  /* mobile menu ---------------------------------------------------------- */
  const menuBtn = $(".menu-toggle");
  const menu = $("#site-menu");
  const setMenu = open => {
    if (!menuBtn || !menu) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("open", open);
  };
  const menuOpen = () => menuBtn?.getAttribute("aria-expanded") === "true";
  menuBtn?.addEventListener("click", e => {
    setMenu(!menuOpen());
    if (menuOpen() && e.detail === 0) requestAnimationFrame(() => $("a", menu)?.focus());
  });
  menu?.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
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

  /* in-page anchors: native smooth scroll + move focus for keyboard/AT users */
  const goTo = id => {
    const target = id && document.getElementById(id);
    if (!target) return false;
    target.scrollIntoView({ behavior: motionOK() ? "smooth" : "auto", block: "start" });
    history.pushState(null, "", "#" + id);
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    return true;
  };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]');
    if (a && goTo(a.getAttribute("href").slice(1))) e.preventDefault();
  });

  /* split display headings into words for a staggered mask reveal -------- */
  $$(".split").forEach(el => {
    let i = 0;
    [...el.childNodes].forEach(node => {
      if (node.nodeType !== 3 || !node.textContent.trim()) return;
      const frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.append(part); return; }
        const w = document.createElement("span"); w.className = "w";
        const s = document.createElement("span"); s.textContent = part; s.style.setProperty("--i", i++);
        w.append(s); frag.append(w);
      });
      node.replaceWith(frag);
    });
  });

  /* reveal on scroll ----------------------------------------------------- */
  const revealEls = $$(".reveal, .split");
  if (hasIO && motionOK()) {
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    revealEls.forEach(el => io.observe(el));
  } else revealEls.forEach(el => el.classList.add("in"));

  /* nav: animated ink indicator + scroll spy ----------------------------- */
  const navList = $(".nav-links");
  const navInk = $(".nav-ink");
  const navLinks = $$('.nav-links a[href*="#"]').filter(a => !a.closest(".menu-only"));
  const placeInk = a => {
    if (!navInk || !navList) return;
    if (!a || !wide.matches) { navList.style.setProperty("--ink-o", "0"); return; }
    navList.style.setProperty("--ink-x", a.offsetLeft + 11 + "px");
    navList.style.setProperty("--ink-w", Math.max(0, a.offsetWidth - 22) + "px");
    navList.style.setProperty("--ink-o", "1");
  };
  const current = () => navLinks.find(a => a.getAttribute("aria-current") === "true");
  navLinks.forEach(a => { a.addEventListener("mouseenter", () => placeInk(a)); a.addEventListener("focus", () => placeInk(a)); });
  navList?.addEventListener("mouseleave", () => placeInk(current()));
  if (hasIO && $("body.home")) {
    const map = new Map();
    navLinks.forEach(a => { const s = document.getElementById(a.hash.slice(1)); if (s) map.set(s, a); });
    const io = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        navLinks.forEach(l => l.removeAttribute("aria-current"));
        const a = map.get(en.target); a.setAttribute("aria-current", "true"); placeInk(a);
      }
    }, { rootMargin: "-45% 0px -50% 0px" });
    map.forEach((_, s) => io.observe(s));
    const first = [...map.keys()][0];
    scrollJobs.push(() => {
      if (first && first.getBoundingClientRect().top > innerHeight * 0.5) { navLinks.forEach(l => l.removeAttribute("aria-current")); placeInk(null); }
    });
  }

  /* hero schematic: trace a project's path -------------------------------- */
  const schematic = $(".schematic");
  if (schematic) {
    const btns = $$(".legend button", schematic);
    const select = key => {
      btns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.path === key)));
      const active = btns.find(b => b.dataset.path === key);
      const c = active ? getComputedStyle(active).getPropertyValue("--c") : "";
      $$("[data-paths]", schematic).forEach(el => {
        const on = el.dataset.paths.split(" ").includes(key);
        el.classList.toggle("on", on);
        if (on) el.style.setProperty("--c", c); else el.style.removeProperty("--c");
      });
      schematic.classList.add("has-sel");
      const out = $("#schematic-status");
      if (out && active) out.textContent = active.dataset.summary || "";
    };
    btns.forEach(b => {
      b.addEventListener("click", () => select(b.dataset.path));
      b.addEventListener("focus", () => select(b.dataset.path));
      if (finePointer.matches) b.addEventListener("mouseenter", () => { if (performance.now() - lastMove < 120) select(b.dataset.path); });
    });
    if (btns[0]) select(btns[0].dataset.path);
    if (motionOK()) schematic.classList.add("live");
  }

  /* journey: highlight one thread + pen line that follows reading ---------- */
  const journal = $(".journal");
  if (journal) {
    const threadBtns = $$(".thread"), entries = $$(".entry", journal), tStatus = $("#thread-status");
    threadBtns.forEach(b => b.addEventListener("click", () => {
      const t = b.dataset.thread;
      threadBtns.forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      let n = 0;
      entries.forEach(e => { const m = t === "all" || e.dataset.threads.split(" ").includes(t); e.classList.toggle("match", m && t !== "all"); if (m) n++; });
      journal.classList.toggle("filtering", t !== "all");
      if (tStatus) tStatus.textContent = t === "all" ? `Showing all ${entries.length} entries` : `${n} of ${entries.length} entries highlighted: ${b.textContent.trim()}`;
    }));
    let jq = false;
    const jprog = () => {
      jq = false;
      const r = journal.getBoundingClientRect(), mark = innerHeight * 0.62;
      journal.style.setProperty("--jp", Math.min(1, Math.max(0, (mark - r.top) / r.height)).toFixed(3));
      entries.forEach(e => e.classList.toggle("lit", e.getBoundingClientRect().top + 30 < mark));
    };
    addEventListener("scroll", () => { if (!jq) { jq = true; requestAnimationFrame(jprog); } }, { passive: true });
    addEventListener("resize", jprog);
    idle(jprog);
  }

  /* index: search + filters ---------------------------------------------- */
  const grid = $("#project-grid");
  if (grid) {
    const rows = $$("[data-categories]", grid);
    const filters = $$(".filter");
    const input = $("#project-search");
    const status = $("#result-status");
    const empty = $("#empty-state");
    let current = "all";
    const norm = s => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    const index = rows.map(c => norm(c.textContent + " " + (c.dataset.keywords || "")));
    filters.forEach(f => {
      const n = f.dataset.filter === "all" ? rows.length : rows.filter(c => c.dataset.categories.split(" ").includes(f.dataset.filter)).length;
      const badge = document.createElement("span");
      badge.className = "n"; badge.textContent = n; badge.setAttribute("aria-hidden", "true");
      f.append(badge);
    });
    const apply = () => {
      const terms = norm(input?.value.trim() || "").split(/\s+/).filter(Boolean);
      let shown = 0;
      rows.forEach((c, i) => {
        const show = (current === "all" || c.dataset.categories.split(" ").includes(current)) && terms.every(t => index[i].includes(t));
        c.classList.toggle("is-hidden", !show);
        if (show) shown++;
      });
      filters.forEach(f => f.setAttribute("aria-pressed", String(f.dataset.filter === current)));
      if (empty) empty.hidden = shown !== 0;
      if (status) {
        const label = filters.find(f => f.dataset.filter === current)?.firstChild?.textContent.trim() || "All";
        status.textContent = `Showing ${shown} of ${rows.length} projects` + (current !== "all" ? ` in ${label}` : "") + (terms.length ? ` matching “${input.value.trim()}”` : "") + ".";
      }
      const params = new URLSearchParams(location.search);
      terms.length ? params.set("q", input.value.trim()) : params.delete("q");
      current !== "all" ? params.set("filter", current) : params.delete("filter");
      const qs = params.toString();
      history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    };
    const animate = fn => (document.startViewTransition && motionOK()) ? document.startViewTransition(fn) : fn();
    filters.forEach(f => f.addEventListener("click", () => { current = f.dataset.filter; animate(apply); }));
    let t; input?.addEventListener("input", () => { clearTimeout(t); t = setTimeout(apply, 120); });
    $("#clear-search")?.addEventListener("click", () => { if (input) input.value = ""; current = "all"; apply(); input?.focus(); });
    addEventListener("keydown", e => {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !/input|textarea|select/i.test(document.activeElement?.tagName || "") && !$("dialog[open]") && input) { e.preventDefault(); input.focus(); }
    });
    const params = new URLSearchParams(location.search);
    if (params.get("q") && input) input.value = params.get("q");
    if (params.get("filter") && filters.some(f => f.dataset.filter === params.get("filter"))) current = params.get("filter");
    apply();

    /* hover / focus preview of real screenshots */
    const pv = $(".index-preview"), pvImg = pv && $("img", pv);
    if (pv) {
      let src = "", lastX = 0;
      const show = row => {
        const s = row.dataset.preview;
        if (!s || !wide.matches) return hide();
        if (s !== src) { src = s; pvImg.src = s; pv.classList.remove("swap"); void pv.offsetWidth; pv.classList.add("swap"); }
        pv.classList.add("show");
      };
      const hide = () => pv.classList.remove("show");
      const place = (x, y) => {
        const w = pv.offsetWidth, h = pv.offsetHeight;
        const px = Math.min(innerWidth - w - 16, x + 28), py = Math.max(16, Math.min(innerHeight - h - 16, y - h / 2));
        pv.style.setProperty("--px", px + "px"); pv.style.setProperty("--py", py + "px");
      };
      if (finePointer.matches) {
        rows.forEach(r => {
          r.addEventListener("pointerenter", e => { show(r); place(e.clientX, e.clientY); });
          r.addEventListener("pointermove", e => {
            place(e.clientX, e.clientY);
            if (motionOK()) { const v = Math.max(-6, Math.min(6, (e.clientX - lastX) * .4)); pv.style.setProperty("--pr", v + "deg"); }
            lastX = e.clientX;
          });
          r.addEventListener("pointerleave", () => { hide(); pv.style.setProperty("--pr", "0deg"); });
        });
      }
      rows.forEach(r => {
        r.addEventListener("focusin", e => {
          if (!e.target.matches(":focus-visible")) return;
          show(r);
          const b = r.getBoundingClientRect();
          place(b.right - pv.offsetWidth - 120, b.top + b.height / 2);
        });
        r.addEventListener("focusout", hide);
      });
      addEventListener("scroll", () => {
        const r = document.activeElement?.closest?.("#project-grid .row");
        if (r && document.activeElement.matches(":focus-visible")) { const b = r.getBoundingClientRect(); place(b.right - pv.offsetWidth - 120, b.top + b.height / 2); }
        else hide();
      }, { passive: true });
    }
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
          if (sel && motionOK()) { panel.removeAttribute("data-entering"); void panel.offsetWidth; panel.setAttribute("data-entering", ""); }
        }
      });
      if (focus) {
        tab.focus({ preventScroll: true });
        if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2, behavior: motionOK() ? "smooth" : "auto" });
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

  /* bar charts (measured data only, from the JSON next to each chart) ---- */
  const fmt = (v, d) => Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const chartCards = $$(".chart-card[data-chart]");
  chartCards.forEach(card => {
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
    idle(() => render(data.initial || Object.keys(data.series)[0]));
  });
  if (chartCards.length && hasIO && motionOK()) {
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

  /* process steps light up in sequence ---------------------------------- */
  const steps = $$(".process li");
  if (steps.length && hasIO) {
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        steps.forEach((s, i) => setTimeout(() => s.classList.add("lit"), motionOK() ? i * 130 : 0));
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(steps[0].parentElement);
  }

  /* sticky project stories: the active step drives the screenshot -------- */
  $$(".story").forEach(story => {
    const stepEls = $$(".step", story), frames = $$(".frame", story), label = $(".story-step-label", story);
    if (!hasIO || !stepEls.length) return;
    const io = new IntersectionObserver(entries => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const k = en.target.dataset.step;
        stepEls.forEach(s => s.classList.toggle("on", s.dataset.step === k));
        frames.forEach(f => f.classList.toggle("on", f.dataset.step === k));
        if (label) label.textContent = $(".step-k", en.target)?.textContent.split("—").pop().trim() || "";
      }
    }, { rootMargin: "-42% 0px -42% 0px" });
    stepEls.forEach(s => io.observe(s));
  });

  /* subtle layered parallax (desktop, motion allowed) -------------------- */
  const parallax = $$("[data-parallax]");
  if (parallax.length && finePointer.matches && motionOK()) {
    const job = () => {
      if (!wide.matches) { parallax.forEach(el => el.style.transform = ""); return; }
      const vh = innerHeight;
      parallax.forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const f = parseFloat(el.dataset.parallax) || 0.04;
        el.style.transform = `translate3d(0,${((r.top + r.height / 2 - vh / 2) * -f).toFixed(1)}px,0)`;
      });
    };
    scrollJobs.push(job); job();
  }

  /* magnetic CTAs (fine pointer only) ------------------------------------ */
  if (finePointer.matches && motionOK()) {
    $$("[data-magnetic]").forEach(el => {
      el.addEventListener("pointermove", e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) / (r.width / 2), dy = (e.clientY - r.top - r.height / 2) / (r.height / 2);
        el.style.transform = `translate(${(dx * 6).toFixed(1)}px,${(dy * 5).toFixed(1)}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* context-aware cursor ring (desktop; native cursor stays visible) ----- */
  const cursor = $(".cursor");
  if (cursor && finePointer.matches && motionOK()) {
    doc.classList.add("has-cursor");
    const lbl = $(".cursor-label", cursor);
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      cursor.style.setProperty("--cx", cx.toFixed(1) + "px"); cursor.style.setProperty("--cy", cy.toFixed(1) + "px");
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY; cursor.classList.add("show");
      if (!raf) raf = requestAnimationFrame(loop);
      const t = e.target.closest?.("[data-cursor], .row, .gallery button, .cs-shot-btn, .arch-node");
      let text = "";
      if (t) text = t.dataset.cursor || $("[data-cursor]", t)?.dataset.cursor || (t.matches(".gallery button, .cs-shot-btn") ? "Enlarge" : t.matches(".arch-node") ? "Trace" : "");
      cursor.classList.toggle("label", !!text);
      if (text) lbl.textContent = text;
    }, { passive: true });
    document.addEventListener("pointerleave", () => cursor.classList.remove("show"));
    addEventListener("blur", () => cursor.classList.remove("show"));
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
        (n.data.evidence ? `<p class="small"><a class="link ext" href="${n.data.evidence}" target="_blank" rel="noopener">Source reference<span class="sr-only"> (opens in new tab)</span></a></p>` : "");
    };
    nodes.forEach((v, k) => {
      v.el.addEventListener("click", () => select(k));
      if (finePointer.matches) v.el.addEventListener("mouseenter", () => { if (performance.now() - lastMove < 120) select(k); });
    });
    if ("ResizeObserver" in window) new ResizeObserver(draw).observe(stage);
    addEventListener("load", draw);
    draw();
    if (data.initial) select(data.initial);
  });

  /* case-study table of contents: active section ------------------------ */
  const tocLinks = $$(".toc a");
  if (tocLinks.length && hasIO) {
    const map = new Map(tocLinks.map(a => [document.getElementById(a.hash.slice(1)), a]).filter(([s]) => s));
    const io = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { tocLinks.forEach(a => { a.classList.remove("active"); a.removeAttribute("aria-current"); }); const a = map.get(en.target); if (a) { a.classList.add("active"); a.setAttribute("aria-current", "location"); } }
    }, { rootMargin: "-30% 0px -60% 0px" });
    map.forEach((_, s) => io.observe(s));
  }

  /* screenshot lightbox ------------------------------------------------- */
  const lb = $("dialog.lightbox");
  if (lb && typeof lb.showModal === "function") {
    const img = $("img", lb), cap = $(".lightbox-caption", lb), shots = $$("[data-lightbox]");
    let cur = 0;
    const count = document.createElement("span");
    count.className = "lightbox-count";
    count.setAttribute("aria-live", "polite");
    const show = i => {
      cur = (i + shots.length) % shots.length;
      const btn = shots[cur];
      img.src = btn.dataset.lightbox; img.alt = btn.querySelector("img")?.alt || "";
      const w = btn.dataset.w, h = btn.dataset.h;
      if (w && h) { img.width = +w; img.height = +h; } else { img.width = 1440; img.height = 900; }
      cap.textContent = btn.dataset.caption || img.alt;
      count.textContent = `${cur + 1} / ${shots.length}`;
      if (lb.open && motionOK()) img.animate([{ opacity: .35, transform: "scale(.985)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: "cubic-bezier(.2,.7,.2,1)" });
    };
    if (shots.length > 1) {
      const nav = document.createElement("div");
      nav.className = "lightbox-nav";
      const mk = (cls, label, d, step) => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "icon-btn " + cls; b.setAttribute("aria-label", label);
        b.innerHTML = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="${d}"/></svg>`;
        b.addEventListener("click", () => show(cur + step));
        return b;
      };
      nav.append(mk("lightbox-prev", "Previous screenshot", "M10 3 5 8l5 5", -1), count, mk("lightbox-next", "Next screenshot", "m6 3 5 5-5 5", 1));
      $(".lightbox-bar", lb).insertBefore(nav, $(".lightbox-close", lb));
      lb.addEventListener("keydown", e => {
        if (e.key === "ArrowRight") { e.preventDefault(); show(cur + 1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1); }
      });
    }
    shots.forEach((btn, i) => btn.addEventListener("click", () => { show(i); lb.showModal(); }));
    lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
    $(".lightbox-close", lb)?.addEventListener("click", () => lb.close());
  }

  /* command palette (Ctrl/⌘ K) ------------------------------------------ */
  const pal = $("dialog.palette");
  if (pal && typeof pal.showModal === "function") {
    const items = JSON.parse($("script[type='application/json']", pal).textContent);
    const input = $("input", pal), list = $(".palette-list", pal);
    let shown = [], active = 0;
    const draw = () => {
      const q = input.value.trim().toLowerCase();
      shown = items.filter(it => !q || (it.t + " " + (it.s || "") + " " + it.g).toLowerCase().includes(q));
      active = Math.min(active, Math.max(0, shown.length - 1));
      list.innerHTML = "";
      if (!shown.length) { list.innerHTML = '<li class="none" role="presentation">No matches.</li>'; input.removeAttribute("aria-activedescendant"); return; }
      let g = "";
      shown.forEach((it, i) => {
        if (it.g !== g) { g = it.g; const h = document.createElement("li"); h.className = "pg"; h.setAttribute("role", "presentation"); h.textContent = g; list.append(h); }
        const li = document.createElement("li");
        li.id = "pal-opt-" + i; li.setAttribute("role", "option"); li.setAttribute("aria-selected", String(i === active));
        li.innerHTML = `<span>${it.t}${it.s ? ` <small>${it.s}</small>` : ""}</span><span class="k">${it.x ? "Opens new tab" : it.a ? "Action" : it.k === "case" ? "Case study" : "Go to"}</span>`;
        li.addEventListener("click", () => run(i));
        li.addEventListener("pointermove", () => { if (active !== i) { active = i; mark(); } });
        list.append(li);
      });
      mark();
    };
    const mark = () => {
      $$("[role=option]", list).forEach((li, i) => li.setAttribute("aria-selected", String(i === active)));
      const el = $("#pal-opt-" + active, list);
      if (el) { input.setAttribute("aria-activedescendant", el.id); el.scrollIntoView({ block: "nearest" }); }
    };
    const run = i => {
      const it = shown[i]; if (!it) return;
      pal.close();
      if (it.a === "theme") return toggleTheme(themeBtn);
      if (it.x) return void window.open(it.h, "_blank", "noopener");
      if (it.h.startsWith("#")) return void goTo(it.h.slice(1));
      location.href = it.h;
    };
    const open = () => { if (pal.open) return; input.value = ""; active = 0; draw(); pal.showModal(); input.focus(); };
    $(".palette-btn")?.addEventListener("click", open);
    addEventListener("keydown", e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.open ? pal.close() : open(); }
    });
    input.addEventListener("input", () => { active = 0; draw(); });
    input.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % Math.max(1, shown.length); mark(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + shown.length) % Math.max(1, shown.length); mark(); }
      else if (e.key === "Home" && e.ctrlKey) { active = 0; mark(); }
      else if (e.key === "Enter") { e.preventDefault(); run(active); }
    });
    pal.addEventListener("click", e => { if (e.target === pal) pal.close(); });
    $(".palette-close", pal)?.addEventListener("click", () => pal.close());
  }

  /* footer: local time in Dubai + year ----------------------------------- */
  const clock = $("#dubai-time");
  if (clock) {
    const f = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dubai", hour: "2-digit", minute: "2-digit" });
    const tick = () => { clock.textContent = f.format(new Date()) + " GST"; };
    tick(); setInterval(tick, 30000);
  }
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
  /* rev 5.0 — pointer light + tilt (rAF-batched), hero previews, artefact stacks,
     and animation lifecycle (SVG packets pause off-screen or in a hidden tab) */
  if (finePointer.matches) {
    let pending = null, rafL = 0;
    const flush = () => {
      rafL = 0; if (!pending) return;
      const { el, x, y } = pending; pending = null;
      const r = el.getBoundingClientRect(), fx = (x - r.left) / r.width, fy = (y - r.top) / r.height;
      el.style.setProperty("--mx", (fx * 100).toFixed(1) + "%"); el.style.setProperty("--my", (fy * 100).toFixed(1) + "%");
      if (el.dataset.tilt && motionOK()) {
        const max = +el.dataset.tilt;
        el.style.setProperty("--ry", ((fx - 0.5) * max).toFixed(2) + "deg"); el.style.setProperty("--rx", ((0.5 - fy) * max).toFixed(2) + "deg");
      }
    };
    $$("[data-light]").forEach(el => {
      el.addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; pending = { el, x: e.clientX, y: e.clientY }; if (!rafL) rafL = requestAnimationFrame(flush); }, { passive: true });
      el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
  }

  const peekWrap = $(".hero-peeks");
  if (peekWrap && schematic) {
    const peeks = $$(".hero-peek", peekWrap);
    const load = () => peeks.forEach(p => { const i = $("img", p); if (i && !i.getAttribute("src")) i.src = i.dataset.src; });
    const show = key => peeks.forEach(p => p.classList.toggle("on", p.dataset.peek === key));
    schematic.addEventListener("pointerenter", load, { once: true });
    schematic.addEventListener("focusin", load, { once: true });
    $$(".legend button", schematic).forEach(b => {
      b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") { load(); show(b.dataset.path); } });
      b.addEventListener("focus", () => { load(); show(b.dataset.path); });
      let wasOn = false;
      b.addEventListener("pointerdown", () => { wasOn = !!peeks.find(p => p.dataset.peek === b.dataset.path)?.classList.contains("on"); });
      b.addEventListener("click", () => { load(); show(wasOn && !finePointer.matches ? null : b.dataset.path); wasOn = false; });
    });
    schematic.addEventListener("pointerleave", () => show(null));
    schematic.addEventListener("focusout", e => { if (!schematic.contains(e.relatedTarget)) show(null); });
  }

  $$(".art-stack-wrap").forEach(w => {
    const imgs = $$(".art-stack img", w), cap = $("figcaption", w), btn = $(".art-next", w);
    let i = 0;
    btn?.addEventListener("click", () => { imgs[i].classList.remove("on"); i = (i + 1) % imgs.length; imgs[i].classList.add("on"); if (cap) cap.textContent = imgs[i].dataset.cap; });
  });

  const schemSvg = $(".schematic svg");
  if (schemSvg && typeof schemSvg.pauseAnimations === "function") {
    let visible = true;
    const sync = () => { if (visible && !document.hidden && motionOK()) schemSvg.unpauseAnimations(); else schemSvg.pauseAnimations(); };
    if (hasIO) new IntersectionObserver(es => { visible = es[0].isIntersecting; sync(); }).observe(schemSvg);
    document.addEventListener("visibilitychange", sync);
    sync();
  }

  onScroll();
})();
