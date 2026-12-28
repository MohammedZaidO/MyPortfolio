(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;

  const toggle = document.querySelector('.theme');
  const label = () => toggle.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  label();
  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('mz-theme', root.dataset.theme); } catch (e) {}
    label();
  });

  const clock = document.querySelector('.clock');
  const tick = () => { clock.textContent = 'GST ' + new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Dubai', hour12: false }); };
  tick(); setInterval(tick, 1000);

  const nav = document.querySelector('.nav');
  const progress = document.querySelector('.progress i');
  const menuBtn = document.querySelector('.menu-btn');
  const setMenu = open => { nav.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
  menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  nav.querySelectorAll('ul a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });

  const links = [...nav.querySelectorAll('ul a')];
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(l => l.hash === '#' + e.target.id ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
  }), { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(l => { const t = document.querySelector(l.hash); if (t) spy.observe(t); });

  let lastY = 0;
  const onScroll = y => {
    const max = root.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    nav.classList.toggle('solid', y > 24);
    nav.classList.toggle('hide', !nav.classList.contains('open') && y > lastY && y > 480);
    lastY = y;
  };

  if (!window.gsap || !window.ScrollTrigger || reduce) {
    addEventListener('scroll', () => onScroll(scrollY), { passive: true });
    onScroll(scrollY);
    return;
  }

  document.querySelectorAll('.h-line').forEach(line => {
    const nodes = [...line.childNodes];
    line.textContent = '';
    nodes.forEach(n => {
      if (n.nodeType === 3) [...n.textContent].forEach(ch => { const s = document.createElement('span'); s.className = 'ch'; s.textContent = ch; line.appendChild(s); });
      else { n.classList.add('ch'); line.appendChild(n); }
    });
  });
  const st = document.querySelector('.statement');
  const words = st.textContent.trim().split(/\s+/);
  st.textContent = '';
  words.forEach((w, i) => {
    const s = document.createElement('span'); s.className = 'w'; s.textContent = w; st.appendChild(s);
    if (i < words.length - 1) st.appendChild(document.createTextNode(' '));
  });

  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('motion');

  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]:not(.skip)').forEach(a => a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.3, offset: a.getAttribute('href') === '#top' ? 0 : -8 });
      history.replaceState(null, '', a.getAttribute('href'));
    }));
  }
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => onScroll(s.scroll()) });

  let introDelay = 0;
  const ld = document.querySelector('.loader');
  if (root.classList.contains('intro') && ld) {
    introDelay = 1.1;
    const o = { v: 0 }, ln = ld.querySelector('.ld-n');
    gsap.timeline({ onComplete: () => { root.classList.remove('intro'); try { sessionStorage.setItem('mz-intro', '1'); } catch (e) {} } })
      .to(o, { v: 100, duration: 0.9, ease: 'power2.inOut', onUpdate: () => { ln.textContent = String(Math.round(o.v)).padStart(3, '0'); } }, 0)
      .to('.ld-bar', { scaleX: 1, duration: 0.9, ease: 'power2.inOut' }, 0)
      .from('.ld-name, .ld-top', { yPercent: 40, opacity: 0, duration: 0.6, ease: 'power3.out' }, 0)
      .to(ld, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.8, ease: 'expo.inOut' }, 0.95);
  }
  const intro = gsap.timeline({ delay: introDelay, defaults: { ease: 'expo.out' } });
  intro.from('.h-line .ch', { yPercent: 110, duration: 1.1, stagger: 0.03 }, 0.1)
    .from('.eyebrow, .h-role, .h-lede, .h-cta > *', { y: 22, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.45)
    .from('.h-status', { opacity: 0, duration: 1 }, 0.3)
    .from('.orb', { y: 30, opacity: 0, duration: 1.3 }, 0.35)
    .from('.console', { y: 60, opacity: 0, duration: 1.3 }, 0.6)
    .from('.cn-log li', { opacity: 0, x: -12, duration: 0.6, stagger: 0.07 }, 1);

  gsap.fromTo('.console', { rotationX: innerWidth < 1024 ? 12 : 22, scale: 0.95 }, { rotationX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: '.console-stage', start: 'top 92%', end: 'top 25%', scrub: 0.6 } });

  const rots = [...document.querySelectorAll('.rot > span')];
  let ri = 0;
  rots[0].classList.add('on');
  setInterval(() => {
    if (document.hidden) return;
    const prev = rots[ri];
    prev.classList.replace('on', 'out');
    setTimeout(() => prev.classList.remove('out'), 800);
    ri = (ri + 1) % rots.length;
    rots[ri].classList.add('on');
  }, 2600);

  gsap.to('.hero-in', { y: 60, opacity: 0.35, ease: 'none', scrollTrigger: { trigger: '.hero-grid', start: 'top top', end: 'bottom top', scrub: true } });

  const later = () => {
    const mq = gsap.to('.mq-track', { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      trigger: '.marquee', start: 'top bottom', end: 'bottom top',
      onUpdate: s => {
        const v = Math.abs(s.getVelocity());
        gsap.to(mq, { timeScale: (s.direction || 1) * (1 + Math.min(v / 400, 4)), duration: 0.2, overwrite: true });
        gsap.to(mq, { timeScale: s.direction || 1, duration: 1.2, delay: 0.2, ease: 'power2.out' });
      }
    });

    const ws = st.querySelectorAll('.w');
    let lit = -1;
    ScrollTrigger.create({
      trigger: st, start: 'top 85%', end: 'bottom 55%',
      onUpdate: s => { const n = Math.round(s.progress * ws.length); if (n === lit) return; lit = n; ws.forEach((w, i) => w.classList.toggle('lit', i < n)); },
      onLeave: () => ws.forEach(w => w.classList.add('lit'))
    });

    const rise = (targets, trigger, extra = {}) => gsap.from(targets, { y: 40, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger, start: 'top 85%' }, ...extra });
    document.querySelectorAll('.s-head').forEach(h => rise(h.querySelectorAll('.s-k, .s-title, .legend'), h));
    rise('.stat', '.stats');
    document.querySelectorAll('[data-count]').forEach(el => {
      const txt = el.textContent.trim(), sr = document.createElement('span'), odo = document.createElement('span');
      sr.className = 'sr'; sr.textContent = txt;
      odo.className = 'odo'; odo.setAttribute('aria-hidden', 'true');
      [...txt].forEach((ch, k) => {
        const c = document.createElement('i');
        if (/\d/.test(ch)) { c.className = 'od'; c.style.setProperty('--d', ch); c.style.setProperty('--k', k); }
        else { c.className = 'os'; c.dataset.c = ch === ' ' ? '\u00a0' : ch; }
        odo.appendChild(c);
      });
      el.textContent = ''; el.append(sr, odo);
      ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => el.classList.add('go') });
    });

    const panels = gsap.utils.toArray('.panel');
    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      document.querySelector('.w-list').classList.add('stack');
      panels.forEach((p, i) => {
        gsap.from(p.querySelectorAll('.p-text > *'), { y: 30, opacity: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 80%' } });
        gsap.from(p.querySelector('.frame img'), { scale: 1.12, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: p, start: 'top 80%' } });
        const next = panels[i + 1];
        if (next) gsap.to(p, { scale: 0.94, '--dim': 0.6, ease: 'none', scrollTrigger: { trigger: next, start: 'top 85%', end: () => `top ${96 + (i + 1) * 14}px`, scrub: true } });
      });
      return () => document.querySelector('.w-list').classList.remove('stack');
    });
    mm.add('(max-width: 1023px)', () => {
      panels.forEach(p => rise(p.querySelectorAll('.p-shot, .p-text > *'), p, { y: 30, stagger: 0.05 }));
    });

    rise('.m-row', '.m-list', { y: 24, stagger: 0.06 });
    const jl = document.querySelector('.j-list');
    gsap.fromTo(jl, { '--jp': 0 }, { '--jp': 1, ease: 'none', scrollTrigger: { trigger: jl, start: 'top 80%', end: 'bottom 60%', scrub: true } });
    rise('.j-list li', jl, { stagger: 0.12 });
    rise('.c-card > :not(.c-light)', '.c-card', { stagger: 0.07 });
    gsap.fromTo('.c-card', { clipPath: 'inset(7% 6% 0% 6% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 16px)', ease: 'none', scrollTrigger: { trigger: '.contact', start: 'top 95%', end: 'top 35%', scrub: true } });
    rise('.rail-top > *', '.rail', { y: 24 });
    const fmk = document.querySelector('.foot-mark');
    if (fmk) {
      const dot = fmk.querySelector('span');
      fmk.textContent = '';
      [...'Mohammed Zaid'].forEach(ch => { const s = document.createElement('span'); s.className = 'fm'; s.textContent = ch === ' ' ? '\u00a0' : ch; fmk.appendChild(s); });
      dot.classList.add('fm'); fmk.appendChild(dot);
      gsap.from(fmk.children, { yPercent: 105, stagger: 0.025, ease: 'none', scrollTrigger: { trigger: fmk, start: 'top bottom', end: 'bottom 92%', scrub: 0.6 } });
    }
    gsap.from('.rail-track', { x: 160, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.rail', start: 'top 85%' } });
    ScrollTrigger.refresh();
  };
  requestAnimationFrame(() => setTimeout(later, 0));

  if (fine) {
    root.classList.add('has-cursor');
    const cur = document.querySelector('.cursor');
    const ring = cur.querySelector('.c-ring'), ringText = ring.querySelector('b');
    const dx = gsap.quickTo('.c-dot', 'x', { duration: 0.08 }), dy = gsap.quickTo('.c-dot', 'y', { duration: 0.08 });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    addEventListener('pointermove', e => { cur.classList.add('live'); dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', e => {
      const v = e.target.closest('[data-cursor]'), l = e.target.closest('a, button');
      cur.classList.toggle('view', !!v);
      cur.classList.toggle('link', !v && !!l);
      ringText.textContent = v ? v.dataset.cursor : '';
    });
    document.querySelectorAll('[data-magnetic]').forEach(el => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.2); my((e.clientY - r.top - r.height / 2) * 0.2); });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
})();

(() => {
  const cv = document.querySelector('.c-light canvas');
  if (!cv || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ctx = cv.getContext('2d'); let w = 0, h = 0, on = false, raf = 0;
  const dust = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + 0.4, v: Math.random() * 0.00025 + 0.00008, p: Math.random() * 6.28 }));
  const size = () => { const d = Math.min(devicePixelRatio, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  const draw = t => {
    ctx.clearRect(0, 0, w, h);
    const c = getComputedStyle(document.documentElement).getPropertyValue('--acc').trim() || '#ff5b14';
    ctx.fillStyle = c;
    for (const p of dust) {
      p.y -= p.v; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      const x = (p.x + Math.sin(t / 3000 + p.p) * 0.01) * w, y = p.y * h;
      const beam = Math.max(0, 1 - Math.abs(x / w - (0.62 - y / h * 0.3)) * 4);
      ctx.globalAlpha = 0.12 + beam * 0.55;
      ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (on) raf = requestAnimationFrame(draw);
  };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) { size(); raf = requestAnimationFrame(draw); } }).observe(cv);
  addEventListener('resize', () => on && size(), { passive: true });
})();

(() => {
  const rail = document.querySelector('.rail');
  if (!rail) return;
  const track = rail.querySelector('.rail-track'), num = rail.querySelector('.rail-n');
  const orig = [...track.children], n = orig.length, btns = rail.querySelectorAll('.rail-b');
  const setNum = i => { num.textContent = String(i + 1).padStart(2, '0'); };
  const gap = () => parseFloat(getComputedStyle(track).columnGap) || 0;

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const w = () => orig[0].offsetWidth + gap();
    btns.forEach(b => b.addEventListener('click', () => track.scrollBy({ left: +b.dataset.dir * w() })));
    track.addEventListener('scroll', () => setNum(Math.min(n - 1, Math.round(track.scrollLeft / w()))), { passive: true });
    return;
  }

  orig.forEach(li => {
    const c = li.cloneNode(true);
    c.setAttribute('aria-hidden', 'true');
    c.querySelectorAll('a').forEach(a => { a.tabIndex = -1; });
    track.appendChild(c);
  });
  rail.classList.add('rail-on');
  const items = [...track.children], imgs = items.map(li => li.querySelector('.rc-shot img'));
  let iw = 0, step = 0, W = 0, cw = 0, x = 0, target = 0, raf = 0, vis = false, drag = null, moved = 0, vel = 0, snapT = 0, cur = -1;

  const measure = () => { iw = items[0].offsetWidth; step = iw + gap(); W = step * items.length; cw = track.clientWidth; };
  const render = () => {
    x += (target - x) * 0.09;
    if (!drag && Math.abs(target - x) < 0.05) x = target;
    const half = W / 2, base = (cw - iw) / 2, narrow = cw < 700, arc = Math.min(cw, 1600) * (narrow ? 0.14 : 0.28), rot = narrow ? 7 : 14;
    let best = 0, bd = Infinity;
    for (let i = 0; i < items.length; i++) {
      const w = ((i * step + x + half) % W + W) % W - half;
      const d = w / cw, ad = Math.min(Math.abs(d), 1.2);
      items[i].style.transform = `translate3d(${base + w}px,${d * d * arc}px,0) rotate(${d * rot}deg) scale(${1 - ad * 0.08})`;
      if (imgs[i]) imgs[i].style.transform = `translateX(${-d * 36}px)`;
      if (Math.abs(w) < bd) { bd = Math.abs(w); best = i; }
    }
    if (best !== cur) { cur = best; setNum(best % n); items.forEach((li, i) => li.classList.toggle('on', i === best)); }
    raf = vis && (drag || x !== target) ? requestAnimationFrame(render) : 0;
  };
  const kick = () => { if (!raf && vis) raf = requestAnimationFrame(render); };
  const snap = () => { target = Math.round(target / step) * step; kick(); };
  const go = dir => { target = Math.round(target / step) * step - dir * step; kick(); };

  btns.forEach(b => b.addEventListener('click', () => go(+b.dataset.dir)));
  rail.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); go(e.key === 'ArrowRight' ? 1 : -1);
  });
  track.addEventListener('focusin', e => {
    const i = items.indexOf(e.target.closest('.rc'));
    if (i < 0) return;
    let t = -i * step;
    t += Math.round((target - t) / W) * W;
    target = t; kick();
  });
  track.addEventListener('dragstart', e => e.preventDefault());
  track.addEventListener('pointerdown', e => {
    if (e.button) return;
    drag = { x: e.clientX, y: e.clientY, id: e.pointerId, on: false }; moved = 0; vel = 0;
  });
  addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x;
    if (!drag.on) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) { drag = null; return; }
      drag.on = true; track.classList.add('grab');
    }
    drag.x = e.clientX; moved += Math.abs(dx); vel = dx;
    target += dx * 1.15; kick();
  }, { passive: true });
  const up = () => {
    if (!drag) return;
    const was = drag.on; drag = null; track.classList.remove('grab');
    if (was) { target += vel * 10; snap(); }
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  track.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  track.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || !window.__lenis) return;
    e.preventDefault();
    window.__lenis.scrollTo(a.getAttribute('href'), { duration: 1.3, offset: -8 });
  });
  track.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault();
    target -= e.deltaX; kick();
    clearTimeout(snapT); snapT = setTimeout(snap, 140);
  }, { passive: false });

  measure();
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); } }).observe(rail);
  addEventListener('resize', () => { const k = step ? target / step : 0; measure(); target = x = k * step; cancelAnimationFrame(raf); raf = 0; vis && (raf = requestAnimationFrame(render)); }, { passive: true });
})();

(() => {
  const sc = document.querySelectorAll('.p-scene');
  if (!sc.length || !('IntersectionObserver' in window)) { sc.forEach(s => s.classList.add('run')); return; }
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('run', e.isIntersecting)), { rootMargin: '80px 0px' });
  sc.forEach(s => io.observe(s));
})();

(() => {
  const out = document.querySelector('.sk-out');
  if (!out) return;
  const btns = [...document.querySelectorAll('.sk')], rows = [...out.querySelectorAll('.sk-proj li')];
  const name = out.querySelector('.sk-name'), cnt = out.querySelector('.sk-cnt'), meter = out.querySelector('.sk-meter b');
  let cur;
  const show = (b, commit = true) => {
    const ks = b.dataset.p.split(' ');
    if (commit) { cur = b; btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); }
    btns.forEach(x => x.classList.toggle('pv', !commit && x === b));
    rows.forEach(r => r.classList.toggle('on', ks.includes(r.dataset.k)));
    out.classList.add('sel');
    name.textContent = b.firstChild.textContent;
    cnt.textContent = `Used in ${ks.length} of ${rows.length} projects`;
    meter.style.setProperty('--f', ks.length / rows.length);
  };
  btns.forEach(b => b.addEventListener('click', () => show(b)));
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    btns.forEach(b => b.addEventListener('pointerenter', () => show(b, b === cur)));
    document.querySelector('.sk-groups').addEventListener('pointerleave', () => cur && show(cur));
  }
  if (btns[0]) show(btns[0]);
})();
