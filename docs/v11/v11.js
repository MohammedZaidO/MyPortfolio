(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const palette = ['cyan', 'violet', 'pink', 'amber', 'lime', 'orange'];

  const toggle = document.querySelector('.theme');
  const label = () => toggle.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  label();
  toggle.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('mz-theme', root.dataset.theme); } catch (e) {}
    label();
  });

  document.querySelectorAll('.h-line').forEach((line, li) => {
    const text = line.textContent;
    line.textContent = '';
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = ch;
      if (li === 1) s.style.setProperty('--c', `var(--${palette[i % palette.length]})`);
      line.appendChild(s);
    });
  });

  const keys = { robotics: 'amber', embedded: 'lime', systems: 'lime', 'voice-controlled': 'amber', data: 'cyan', pipelines: 'cyan', ai: 'violet', guardrails: 'violet', optimisation: 'pink', software: 'pink', evidence: 'orange' };
  const st = document.querySelector('.statement');
  const words = st.textContent.trim().split(/\s+/);
  st.textContent = '';
  words.forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'w';
    s.textContent = w;
    const k = keys[w.toLowerCase().replace(/[^a-z-]/g, '')];
    if (k) { s.classList.add('k'); s.style.setProperty('--c', `var(--${k})`); }
    st.appendChild(s);
    if (i < words.length - 1) st.appendChild(document.createTextNode(' '));
  });

  const progress = document.querySelector('.progress i');
  const nav = document.querySelector('.nav');

  if (!window.gsap || !window.ScrollTrigger || reduce) {
    addEventListener('scroll', () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    }, { passive: true });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  root.classList.add('pin-on', 'motion');

  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]:not(.skip)').forEach(a => a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { duration: 1.4 });
      history.replaceState(null, '', a.getAttribute('href'));
    }));
  }

  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: s => {
      progress.style.transform = `scaleX(${s.progress})`;
      nav.classList.toggle('hide', s.direction === 1 && s.scroll() > 400);
    }
  });

  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro.from('.blobs i', { scale: 0.5, opacity: 0, duration: 2, stagger: 0.12 }, 0)
    .from('.h-line .ch', { yPercent: 110, duration: 1.2, stagger: 0.035 }, 0.15)
    .from('.eyebrow', { y: 20, opacity: 0, duration: 1 }, 0.2)
    .from('.h-role, .h-lede, .h-cta > *, .h-proof li', { y: 26, opacity: 0, duration: 1, stagger: 0.07 }, 0.55)
    .from('.orb', { scale: 0.85, opacity: 0, duration: 1.6 }, 0.3)
    .from('.floor', { opacity: 0, duration: 2 }, 0.4)
    .from('.nav', { y: -30, opacity: 0, duration: 1 }, 0.5);

  const rots = [...document.querySelectorAll('.rot > span')];
  let ri = 0;
  rots[0].classList.add('on');
  setInterval(() => {
    if (document.hidden) return;
    rots[ri].classList.replace('on', 'out');
    const prev = rots[ri];
    setTimeout(() => prev.classList.remove('out'), 800);
    ri = (ri + 1) % rots.length;
    rots[ri].classList.add('on');
  }, 2600);

  document.querySelectorAll('.blobs i').forEach((b, i) => {
    gsap.to(b, { x: `random(-8, 8)vw`, y: `random(-8, 8)vh`, duration: 7 + i * 1.5, ease: 'sine.inOut', repeat: -1, yoyo: true, repeatRefresh: true });
  });
  if (fine) {
    const bx = gsap.quickTo('.blobs', 'x', { duration: 1.6, ease: 'power3' });
    const by = gsap.quickTo('.blobs', 'y', { duration: 1.6, ease: 'power3' });
    const ox = gsap.quickTo('.orb', 'rotationY', { duration: 1.2, ease: 'power3' });
    const oy = gsap.quickTo('.orb', 'rotationX', { duration: 1.2, ease: 'power3' });
    gsap.set('.orb', { transformPerspective: 1200 });
    addEventListener('pointermove', e => { const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5; bx(nx * 60); by(ny * 60); ox(nx * 10); oy(-ny * 8); }, { passive: true });
  }

  const heroScroll = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
  gsap.to('.hero-in', { y: 90, opacity: 0.2, scrollTrigger: heroScroll });
  gsap.to('.orb', { y: 140, scale: 0.9, scrollTrigger: heroScroll });
  gsap.to('.blobs', { opacity: 0.2, scrollTrigger: heroScroll });

  const later = [() => {
  const mq = gsap.to('.mq-track', { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    trigger: '.marquee', start: 'top bottom', end: 'bottom top',
    onUpdate: s => {
      const v = s.getVelocity();
      gsap.to(mq, { timeScale: (s.direction || 1) * (1 + Math.min(Math.abs(v) / 300, 6)), duration: 0.2, overwrite: true });
      gsap.to(mq, { timeScale: s.direction || 1, duration: 1.2, delay: 0.2, ease: 'power2.out' });
      gsap.to('.mq-track span', { skewX: gsap.utils.clamp(-12, 12, -v / 200), duration: 0.3, overwrite: true });
      gsap.to('.mq-track span', { skewX: 0, duration: 0.8, delay: 0.2 });
    }
  });

  const ws = st.querySelectorAll('.w');
  let lit = -1;
  ScrollTrigger.create({
    trigger: '.statement', start: 'top 80%', end: 'bottom 45%',
    onUpdate: s => {
      const n = Math.round(s.progress * ws.length);
      if (n === lit) return;
      lit = n;
      ws.forEach((w, i) => w.classList.toggle('lit', i < n));
    }
  });
  gsap.from('.stat', { y: 60, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.stats', start: 'top 85%' } });
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), suffix = el.dataset.suffix || '';
    const fmt = v => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
    const o = { v: 0 };
    el.innerHTML = fmt(0);
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: end, duration: 2, ease: 'power3.out', onUpdate: () => { el.innerHTML = fmt(o.v); } }) });
  });

  gsap.from('.w-title', { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.w-head', start: 'top 80%' } });

  }, () => {
  const work = document.querySelector('.work');
  const panels = gsap.utils.toArray('.panel');
  const count = document.querySelector('.w-count b');
  const wbar = document.querySelector('.w-bar i');
  const setTint = i => { work.style.setProperty('--tint', `var(--${panels[i].dataset.color})`); count.textContent = String(i + 1).padStart(2, '0'); };
  setTint(0);

  const mm = gsap.matchMedia();
  mm.add('(min-width: 1024px)', () => {
    const track = document.querySelector('.w-track');
    const dist = () => track.scrollWidth - innerWidth;
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.w-pin', pin: true, start: 'top top', end: () => '+=' + dist(), scrub: 1, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate: s => {
          const i = Math.min(panels.length - 1, Math.round(s.progress * (panels.length - 1)));
          setTint(i);
          wbar.style.transform = `scaleX(${(s.progress * (panels.length - 1) + 1) / panels.length})`;
        }
      }
    });
    panels.forEach((p, i) => {
      gsap.fromTo(p.querySelector('.frame img'), { xPercent: 5 }, { xPercent: -5, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      if (i === 0) {
        gsap.from(p.querySelectorAll('.p-text > *, .p-shot'), { y: 60, opacity: 0, duration: 1, stagger: 0.07, ease: 'power3.out', scrollTrigger: { trigger: '.w-pin', start: 'top 70%' } });
      } else {
        gsap.from(p.querySelectorAll('.p-text > *'), { x: 120, opacity: 0, duration: 1, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 75%' } });
        gsap.from(p.querySelector('.p-shot'), { rotate: 4, scale: 0.86, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: p, containerAnimation: tween, start: 'left 85%' } });
      }
    });
    const pin = document.querySelector('.w-pin');
    const onFocus = e => {
      const p = e.target.closest('.panel');
      if (!p) return;
      pin.scrollLeft = 0;
      const y = tween.scrollTrigger.start + Math.min(p.offsetLeft, dist());
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
    };
    track.addEventListener('focusin', onFocus);
    return () => { track.removeEventListener('focusin', onFocus); root.classList.remove('pin-on'); };
  });
  mm.add('(max-width: 1023px)', () => {
    root.classList.remove('pin-on');
    panels.forEach((p, i) => {
      ScrollTrigger.create({ trigger: p, start: 'top 60%', end: 'bottom 40%', onToggle: s => s.isActive && setTint(i) });
      gsap.from(p.querySelectorAll('.p-text > *, .p-shot'), { y: 50, opacity: 0, duration: 0.9, stagger: 0.06, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 85%' } });
    });
    return () => root.classList.add('pin-on');
  });

  gsap.from('.m-row', { y: 50, opacity: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '.m-list', start: 'top 85%' } });
  gsap.fromTo('.j-line line', { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.j-wrap', start: 'top 75%', end: 'bottom 60%', scrub: true } });
  gsap.utils.toArray('.j-list li').forEach(li => gsap.from(li, { x: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: li, start: 'top 85%' } }));
  gsap.from('.c-title', { yPercent: 40, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.contact', start: 'top 75%' } });
  gsap.from('.c-actions > *', { y: 30, opacity: 0, duration: 1, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.c-actions', start: 'top 90%' } });

  }];
  const run = () => { const f = later.shift(); if (f) { f(); setTimeout(run, 0); } else ScrollTrigger.refresh(); };
  requestAnimationFrame(() => setTimeout(run, 0));

  if (fine) {
    document.querySelectorAll('.p-shot').forEach(el => {
      gsap.set(el, { transformPerspective: 1100 });
      const tx = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' }), ty = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' });
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); tx(((e.clientX - r.left) / r.width - 0.5) * 12); ty(-((e.clientY - r.top) / r.height - 0.5) * 9); });
      el.addEventListener('pointerleave', () => { tx(0); ty(0); });
    });
  }

  if (fine) {
    root.classList.add('has-cursor');
    const cur = document.querySelector('.cursor');
    const ring = cur.querySelector('.c-ring'), ringText = ring.querySelector('b');
    const dx = gsap.quickTo('.c-dot', 'x', { duration: 0.08 }), dy = gsap.quickTo('.c-dot', 'y', { duration: 0.08 });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
    addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', e => {
      const v = e.target.closest('[data-cursor]');
      const l = e.target.closest('a, button');
      cur.classList.toggle('view', !!v);
      cur.classList.toggle('link', !v && !!l);
      ringText.textContent = v ? v.dataset.cursor : '';
    });
    document.querySelectorAll('[data-magnetic]').forEach(el => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3' }), my = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3' });
      el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * 0.3); my((e.clientY - r.top - r.height / 2) * 0.3); });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
