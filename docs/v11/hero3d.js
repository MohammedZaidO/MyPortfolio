(() => {
  const wrap = document.querySelector('.orb');
  const canvas = wrap && wrap.querySelector('canvas');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) { wrap.classList.add('no-gl'); return; }
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = innerWidth < 760 ? 2600 : 5200;
  const TAU = Math.PI * 2;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sph = r => { const u = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a) * r, u * r, s * Math.sin(a) * r]; };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const tube = (A, B, r) => {
    const t = rnd(), d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...d), n = d.map(x => x / L);
    const u = Math.abs(n[1]) < 0.9 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]], ul = Math.hypot(...u), U = u.map(x => x / ul);
    const V = [n[1] * U[2] - n[2] * U[1], n[2] * U[0] - n[0] * U[2], n[0] * U[1] - n[1] * U[0]], a = rnd() * TAU, rr = r * (0.85 + rnd() * 0.15);
    return [0, 1, 2].map(i => A[i] + d[i] * t + rr * (Math.cos(a) * U[i] + Math.sin(a) * V[i]));
  };
  const pick = parts => { let x = rnd() * parts.reduce((s, p) => s + p[0], 0); for (const p of parts) { if ((x -= p[0]) <= 0) return p[1](); } return parts[0][1](); };

  const shapes = [
    () => {
      const o = -0.42, base = [o, -0.95, 0], sh = [o, -0.42, 0], el = [o + 0.5, 0.32, 0.1], wr = [o + 1.05, 0.06, 0.18], g1 = [o + 1.3, 0.24, 0.24], g2 = [o + 1.32, -0.16, 0.2];
      return pick([
        [3, () => { const a = rnd() * TAU, r = 0.55 * Math.sqrt(rnd()); return [o + Math.cos(a) * r, -0.95 + rnd() * 0.08, Math.sin(a) * r]; }],
        [2, () => tube(base, sh, 0.2)], [1.2, () => add(sh, sph(0.2))],
        [3, () => tube(sh, el, 0.13)], [1, () => add(el, sph(0.15))],
        [2.6, () => tube(el, wr, 0.1)], [0.8, () => add(wr, sph(0.11))],
        [0.7, () => tube(wr, g1, 0.04)], [0.7, () => tube(wr, g2, 0.04)]
      ]);
    },
    () => pick([
      [3, () => sph(0.42)],
      [5, () => { const k = Math.floor(rnd() * 3), a = rnd() * TAU, r = 0.78 + k * 0.2, tilt = [1.15, 1.25, 1.2][k], spin = k * 1.05; const p = [Math.cos(a) * r, 0, Math.sin(a) * r], q = [p[0], p[2] * Math.sin(tilt), p[2] * Math.cos(tilt)]; return [q[0] * Math.cos(spin) - q[1] * Math.sin(spin), q[0] * Math.sin(spin) + q[1] * Math.cos(spin), q[2]]; }],
      [1.2, () => sph(0.9 + rnd() * 0.5)]
    ]),
    () => pick([
      [7, () => { const k = Math.floor(rnd() * 3), y = -0.72 + k * 0.56, a = rnd() * TAU, top = rnd() < 0.42; const r = top ? 0.72 * Math.sqrt(rnd()) : 0.72; return [Math.cos(a) * r, y + (top ? 0.2 : rnd() * 0.4 - 0.2), Math.sin(a) * r * 0.9]; }],
      [1, () => { const a = rnd() * TAU; return [Math.cos(a) * 0.95, -1.05 + rnd() * 0.04, Math.sin(a) * 0.95]; }]
    ]),
    () => {
      const layers = [4, 6, 6, 3], nodes = layers.map((n, li) => Array.from({ length: n }, (_, i) => [-1.05 + li * 0.7, (i - (n - 1) / 2) * 0.34, (li % 2 ? 0.12 : -0.12)]));
      return pick([
        [4, () => { const l = nodes[Math.floor(rnd() * 4)]; return add(l[Math.floor(rnd() * l.length)], sph(0.06 + rnd() * 0.02)); }],
        [6, () => { const li = Math.floor(rnd() * 3), a = nodes[li][Math.floor(rnd() * nodes[li].length)], b = nodes[li + 1][Math.floor(rnd() * nodes[li + 1].length)]; return add(lerp(a, b, rnd()), sph(0.008)); }]
      ]);
    },
    () => {
      const t = rnd() * TAU, p = 2, q = 3, r = Math.cos(q * t) + 2.2, c = [r * Math.cos(p * t) * 0.34, -Math.sin(q * t) * 0.34, r * Math.sin(p * t) * 0.34];
      return add(c, sph(0.07 * Math.sqrt(rnd())));
    }
  ];
  const colors = { dark: ['#fbbf24', '#a3e635', '#22d3ee', '#a78bfa', '#f472b6', '#fb923c'], light: ['#b45309', '#4d7c0f', '#0e7490', '#6d28d9', '#be185d', '#c2410c'] };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, `
attribute vec3 a0,a1,c0,c1;attribute float r;
uniform float k,time,size,aspect,fade;uniform vec2 rot;
varying vec3 vc;varying float va;
void main(){
  float s=clamp(k*1.7-r*.7,0.,1.);s=s*s*(3.-2.*s);
  vec3 p=mix(a0,a1,s);
  float m=sin(s*3.14159);
  p+=m*.45*vec3(sin(r*91.+time*.7),cos(r*57.+time*.6),sin(r*33.));
  p+=.014*vec3(sin(time*1.3+r*50.),cos(time*1.1+r*70.),sin(time*.9+r*30.));
  float cy=cos(rot.x),sy=sin(rot.x),cx=cos(rot.y),sx=sin(rot.y);
  p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);
  p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);
  float z=p.z+3.3;
  gl_Position=vec4(p.x*2.75/z/aspect,p.y*2.75/z,0.,1.);
  gl_PointSize=size*(.55+r*.9)/z;
  vc=mix(c0,c1,s);va=fade*(.5+.5*smoothstep(4.6,2.4,z));
}`));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `
precision mediump float;varying vec3 vc;varying float va;
void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,d)*va;gl_FragColor=vec4(vc*a,a);}`));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { wrap.classList.add('no-gl'); return; }
  gl.useProgram(prog);
  const L = n => gl.getAttribLocation(prog, n), U = n => gl.getUniformLocation(prog, n);
  const loc = { a0: L('a0'), a1: L('a1'), c0: L('c0'), c1: L('c1'), r: L('r') };
  const uni = { k: U('k'), time: U('time'), size: U('size'), aspect: U('aspect'), rot: U('rot'), fade: U('fade') };

  const buf = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const posBufs = shapes.map(f => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) a.set(f(), i * 3); return buf(a); });
  const r = new Float32Array(N); for (let i = 0; i < N; i++) r[i] = rnd();
  const rBuf = buf(r);
  let colBufs = [];
  const buildColors = () => {
    colBufs.forEach(b => gl.deleteBuffer(b));
    const pal = colors[root.dataset.theme === 'light' ? 'light' : 'dark'].map(hex);
    colBufs = shapes.map((_, s) => { const a = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const c = r[i] < 0.72 ? pal[s] : pal[(s + 1 + Math.floor(r[i] * 7)) % pal.length]; a.set(c, i * 3); } return buf(a); });
  };
  buildColors();
  const bind = (l, b, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); };
  bind(loc.r, rBuf, 1);

  let from = 0, to = 0, k = 1, auto = !reduce, last = performance.now(), since = 0, fade = 0;
  const btns = [...document.querySelectorAll('.orb-stage button')];
  const cap = document.querySelector('.orb-cap');
  const setStage = (i, user) => {
    if (user) auto = false;
    if (i === to && k >= 1 && btns[i].getAttribute('aria-pressed') === 'true') return;
    from = to; to = i; k = reduce ? 1 : 0; since = 0;
    if (user) auto = false;
    btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    wrap.style.setProperty('--sc', `var(--${btns[i].dataset.c})`);
    if (cap) cap.textContent = btns[i].dataset.cap;
    if (reduce) draw(last);
  };
  btns.forEach((b, i) => b.addEventListener('click', () => setStage(i, true)));

  let mx = 0, my = 0, ex = 0, ey = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  new MutationObserver(() => { buildColors(); if (reduce) draw(last); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  let w = 0, h = 0;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), rc = canvas.getBoundingClientRect();
    w = Math.max(1, Math.round(rc.width * dpr)); h = Math.max(1, Math.round(rc.height * dpr));
    canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
    gl.uniform1f(uni.aspect, w / h); gl.uniform1f(uni.size, Math.min(w, h) * 0.016 * (N < 4000 ? 1.25 : 1));
  };
  resize();
  new ResizeObserver(() => { resize(); if (reduce) draw(last); }).observe(canvas);

  gl.enable(gl.BLEND);
  const draw = now => {
    const dt = Math.min(64, now - last); last = now;
    if (!reduce) { k = Math.min(1, k + dt / 1900); since += dt; fade = Math.min(1, fade + dt / 900); } else fade = 1;
    if (auto && since > 4200 && k >= 1) setStage((to + 1) % shapes.length);
    ex += (mx - ex) * 0.05; ey += (my - ey) * 0.05;
    const light = root.dataset.theme === 'light';
    gl.blendFunc(gl.ONE, light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    bind(loc.a0, posBufs[from], 3); bind(loc.a1, posBufs[to], 3); bind(loc.c0, colBufs[from], 3); bind(loc.c1, colBufs[to], 3);
    gl.uniform1f(uni.k, k); gl.uniform1f(uni.time, reduce ? 0 : now / 1000); gl.uniform1f(uni.fade, fade * (light ? 0.9 : 1));
    gl.uniform2f(uni.rot, (reduce ? 0.6 : now / 1000 * 0.22) + ex * 1.2, -0.18 + ey * 0.6);
    gl.drawArrays(gl.POINTS, 0, N);
  };
  let visible = true, raf = 0;
  const loop = now => { raf = 0; if (!visible || document.hidden) return; draw(now); raf = requestAnimationFrame(loop); };
  const start = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }).observe(wrap);
  document.addEventListener('visibilitychange', start);
  setStage(0);
  wrap.classList.add('on');
  if (reduce) draw(performance.now()); else start();
})();
