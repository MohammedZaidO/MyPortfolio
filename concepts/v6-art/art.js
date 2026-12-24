/* 6.0 art-direction prototype layer: floating nav indicator, aurora lifecycle, card light/tilt, reveals, magnetic CTAs. */
(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const html = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)"), fine = matchMedia("(hover: hover) and (pointer: fine)");
  if (new URLSearchParams(location.search).has("clean")) html.classList.add("clean");

  /* floating nav: sliding indicator follows aria-current, compact after the hero */
  const header = $(".site-header"), list = $("#site-menu");
  const place = () => {
    const a = $('a[aria-current="true"]', list);
    if (!a || !list) { list?.style.setProperty("--iw", "0px"); return; }
    const lr = list.getBoundingClientRect(), r = a.getBoundingClientRect();
    list.style.setProperty("--ix", `${r.left - lr.left}px`); list.style.setProperty("--iw", `${r.width}px`);
  };
  if (list) {
    new MutationObserver(place).observe(list, { subtree: true, attributes: true, attributeFilter: ["aria-current"] });
    addEventListener("resize", place, { passive: true });
  }
  let tick = false;
  const onScroll = () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      header?.style.setProperty("--p", max > 0 ? (scrollY / max).toFixed(4) : 0);
      header?.classList.toggle("compact", scrollY > innerHeight * .55);
      if (scrollY < innerHeight * .4) $$('a[aria-current]', list).forEach(a => a.removeAttribute("aria-current"));
      tick = false;
    });
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* aurora: runs only while the hero is on screen and the tab is visible */
  const hero = $(".hero");
  if (hero && "IntersectionObserver" in window) {
    let vis = true;
    const sync = () => hero.classList.toggle("still", !vis || document.hidden);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; sync(); }).observe(hero);
    document.addEventListener("visibilitychange", sync);
  }

  /* reveals: chapters, cards and mask transitions enter once */
  const rv = $$(".sh, .fg-card, .hero-stack, .cinema .reel");
  if ("IntersectionObserver" in window && !reduce.matches) {
    html.classList.add("rv-on");
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add("in"));

  /* pointer light + slight tilt; one rAF per frame, fine pointers only */
  if (fine.matches && !reduce.matches) {
    const track = (el, tilt) => {
      let raf = 0, ev = null;
      el.addEventListener("pointermove", e => { ev = e; if (!raf) raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        el.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`); el.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        if (tilt) { el.style.setProperty("--rx", `${((.5 - y) * tilt).toFixed(2)}deg`); el.style.setProperty("--ry", `${((x - .5) * tilt).toFixed(2)}deg`); }
        raf = 0; }); });
      el.addEventListener("pointerleave", () => { el.style.removeProperty("--rx"); el.style.removeProperty("--ry"); });
    };
    $$(".fg-card").forEach(c => track(c, 3));
    if (hero) track(hero, 0);
    $$(".btn-primary, .nav-cta").forEach(b => {
      b.addEventListener("pointermove", e => { const r = b.getBoundingClientRect(); b.style.translate = `${((e.clientX - r.left) / r.width - .5) * 6}px ${((e.clientY - r.top) / r.height - .5) * 6}px`; });
      b.addEventListener("pointerleave", () => { b.style.translate = ""; });
    });
  }
})();
