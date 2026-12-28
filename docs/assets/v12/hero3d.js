(() => {
  const wrap = document.querySelector('.orb');
  const canvas = wrap && wrap.querySelector('canvas');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) { wrap.classList.add('no-gl'); return; }
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = innerWidth < 760;
  const N = small ? 3000 : 6400, F = Math.round(N * 0.14), M = N - F;
  const TAU = Math.PI * 2;
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sph = r => { const u = rnd() * 2 - 1, a = rnd() * TAU, s = Math.sqrt(1 - u * u); return [s * Math.cos(a) * r, u * r, s * Math.sin(a) * r]; };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const tube = (A, B, r, t = rnd()) => {
    const d = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], L = Math.hypot(...d), n = d.map(x => x / L);
    const u = Math.abs(n[1]) < 0.9 ? [n[2], 0, -n[0]] : [0, -n[2], n[1]], ul = Math.hypot(...u), U = u.map(x => x / ul);
    const V = [n[1] * U[2] - n[2] * U[1], n[2] * U[0] - n[0] * U[2], n[0] * U[1] - n[1] * U[0]], a = rnd() * TAU, rr = r * (0.9 + rnd() * 0.1);
    return [0, 1, 2].map(i => A[i] + d[i] * t + rr * (Math.cos(a) * U[i] + Math.sin(a) * V[i]));
  };
  const torus = (c, R, r) => { const u = rnd() * TAU, v = rnd() * TAU, q = R + r * Math.cos(v); return [c[0] + q * Math.cos(u), c[1] + q * Math.sin(u), c[2] + r * Math.sin(v)]; };
  const ring = (c, r, y) => { const a = rnd() * TAU; return [c[0] + Math.cos(a) * r, y, c[2] + Math.sin(a) * r]; };
  const seg = (A, B) => lerp(A, B, rnd());
  const box = (c, s) => { const e = Math.floor(rnd() * 12), ax = e >> 2, sg = [(e & 1) * 2 - 1, (e & 2) - 1], p = [0, 0, 0]; let j = 0; for (let i = 0; i < 3; i++) p[i] = i === ax ? (rnd() * 2 - 1) * s[i] : sg[j++] * s[i]; return add(c, p); };
  // Each sampler returns [x, y, z, g]: g in 0..1 is where a signal pulse passes the point, -1 for none.
  const G = (p, g) => [p[0], p[1], p[2], g];
  const pick = parts => { let x = rnd() * parts.reduce((s, p) => s + p[0], 0); for (const p of parts) { if ((x -= p[0]) <= 0) return p[1](); } return parts[0][1](); };

  const shapes = [
    () => {
      const o = -0.38, sh = [o, -0.46, 0], el = [o + 0.46, 0.36, 0], wr = [o + 1.04, 0.12, 0], k1 = [o + 1.24, 0.3, 0], k2 = [o + 1.24, -0.06, 0], t1 = [o + 1.42, 0.22, 0], t2 = [o + 1.42, 0.02, 0];
      return pick([
        [1.6, () => G(ring([o, 0, 0], 0.62, -0.98), -1)],
        [1.6, () => { const a = rnd() * TAU, r = 0.62 * Math.sqrt(rnd()); return G([o + Math.cos(a) * r, -0.98, Math.sin(a) * r], -1); }],
        [0.8, () => G(ring([o, 0, 0], 0.44, -0.98 + rnd() * 0.04), -1)],
        [2, () => { const t = rnd(); return G(tube([o, -0.98, 0], [o, -0.6, 0], 0.24, t), t * 0.12); }],
        [1.4, () => G(torus(sh, 0.17, 0.045), 0.16)],
        [1.8, () => { const t = rnd(), z = rnd() < 0.5 ? -0.075 : 0.075; return G(tube([sh[0], sh[1], z], [el[0], el[1], z], 0.055, t), 0.18 + t * 0.3); }],
        [1.1, () => G(torus(el, 0.13, 0.04), 0.5)],
        [2.2, () => { const t = rnd(); return G(tube(el, wr, 0.075, t), 0.52 + t * 0.28); }],
        [0.8, () => G(torus(wr, 0.09, 0.03), 0.8)],
        [0.6, () => { const t = rnd(); return G(t < 0.5 ? tube(wr, k1, 0.03, t * 2) : tube(k1, t1, 0.03, t * 2 - 1), 0.82 + t * 0.18); }],
        [0.6, () => { const t = rnd(); return G(t < 0.5 ? tube(wr, k2, 0.03, t * 2) : tube(k2, t2, 0.03, t * 2 - 1), 0.82 + t * 0.18); }]
      ]);
    },
    () => {
      const b = [-0.05, -0.28, 0], ant = [0.38, -0.24, -0.22], top = [0.38, 0.36, -0.22];
      return pick([
        [2.6, () => G(box(b, [0.66, 0.035, 0.46]), -1)],
        [1.4, () => G([b[0] + (rnd() * 2 - 1) * 0.66, b[1] + 0.035, b[2] + (rnd() * 2 - 1) * 0.46], -1)],
        [1.6, () => { const c = [[-0.36, b[1] + 0.09, -0.12], [-0.02, b[1] + 0.08, 0.2], [-0.4, b[1] + 0.07, 0.24]][Math.floor(rnd() * 3)]; return G(box(c, [0.14, 0.05, 0.1]), 0.05); }],
        [1.2, () => { const k = Math.floor(rnd() * 3), s = [[-0.36, -0.12], [-0.02, 0.2], [-0.4, 0.24]][k], t = rnd(); const A = [s[0], b[1] + 0.04, s[1]], B = [ant[0], b[1] + 0.04, s[1]], C = [ant[0], b[1] + 0.04, ant[2]]; return G(t < 0.6 ? lerp(A, B, t / 0.6) : lerp(B, C, (t - 0.6) / 0.4), 0.08 + t * 0.2); }],
        [1.2, () => { const t = rnd(); return G(tube(ant, top, 0.026, t), 0.3 + t * 0.2); }],
        [0.4, () => G(add(top, sph(0.05)), 0.5)],
        [3, () => { const k = Math.floor(rnd() * 3), r = 0.2 + k * 0.17, a = (rnd() - 0.5) * 2.1 + Math.PI / 2, z = (rnd() - 0.5) * 0.05; return G([top[0] + Math.cos(a) * r, top[1] + Math.sin(a) * r * 0.85, top[2] + z], 0.56 + k * 0.16); }],
        [1.4, () => { const t = rnd(), x = rnd() < 0.5 ? -0.36 : -0.12; return G(tube([x, b[1] - 0.04, 0], [x, -0.98, 0], 0.035, t), 0.04 * (1 - t)); }]
      ]);
    },
    () => pick([
      [4, () => { const k = Math.floor(rnd() * 3), y = -0.78 + k * 0.56, top = rnd() < 0.5; return G(ring([0, 0, 0], 0.7, y + (top ? 0.2 : -0.2)), (k + (top ? 0.9 : 0.1)) / 3); }],
      [3, () => { const k = Math.floor(rnd() * 3), y = -0.78 + k * 0.56, a = rnd() * TAU, h = rnd(); return G([Math.cos(a) * 0.7, y - 0.2 + h * 0.4, Math.sin(a) * 0.7], (k + h) / 3); }],
      [1.6, () => { const k = Math.floor(rnd() * 3), y = -0.78 + k * 0.56, a = rnd() * TAU, r = 0.7 * Math.sqrt(rnd()); return G([Math.cos(a) * r, y + 0.2, Math.sin(a) * r], (k + 1) / 3); }],
      [0.5, () => { const k = Math.floor(rnd() * 3), a = k * TAU / 3 + 0.4, t = rnd(); return G(add([Math.cos(a) * 0.25, 1.02 - t * 0.42, Math.sin(a) * 0.25], sph(0.012)), 0.9 + t * 0.1); }]
    ]),
    () => {
      const layers = [4, 6, 6, 3], nodes = layers.map((n, li) => Array.from({ length: n }, (_, i) => [-1.05 + li * 0.7, (i - (n - 1) / 2) * 0.32, (li % 2 ? 0.12 : -0.12)]));
      return pick([
        [4, () => { const li = Math.floor(rnd() * 4), l = nodes[li]; return G(add(l[Math.floor(rnd() * l.length)], sph(0.055 + rnd() * 0.02)), li / 3); }],
        [6, () => { const li = Math.floor(rnd() * 3), a = nodes[li][Math.floor(rnd() * nodes[li].length)], b = nodes[li + 1][Math.floor(rnd() * nodes[li + 1].length)], t = rnd(); return G(add(lerp(a, b, t), sph(0.006)), (li + t) / 3); }]
      ]);
    },
    () => {
      const t = rnd() * TAU, p = 2, q = 3, r = Math.cos(q * t) + 2.2, c = [r * Math.cos(p * t) * 0.34, -Math.sin(q * t) * 0.34, r * Math.sin(p * t) * 0.34];
      return G(add(c, sph(0.065 * Math.sqrt(rnd()))), t / TAU);
    }
  ];
  const floor = () => {
    const x = rnd();
    if (x < 0.55) { const k = 1 + Math.floor(rnd() * 5), a = rnd() * TAU, r = k * 0.26; return [Math.cos(a) * r, -1.12, Math.sin(a) * r]; }
    const s = Math.floor(rnd() * 24) * TAU / 24, r = 0.2 + rnd() * 1.1; return [Math.cos(s) * r, -1.12, Math.sin(s) * r];
  };
  const theme = { dark: ['#e9e8e2', '#ff5b14'], light: ['#1a1a1a', '#d9480f'] };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, `
attribute vec3 a0,a1;attribute float g0,g1,r,fl;
uniform float k,time,size,aspect,fade,pulse,mAmt;uniform vec2 rot,mouse;uniform vec3 cBase,cAcc;
varying vec3 vc;varying float va;
void main(){
  float s=clamp(k*1.7-r*.7,0.,1.);s=s*s*(3.-2.*s);
  vec3 p=mix(a0,a1,s);
  float g=mix(g0,g1,s);
  float m=sin(s*3.14159)*(1.-fl);
  p+=m*.45*vec3(sin(r*91.+time*.7),cos(r*57.+time*.6),sin(r*33.));
  p+=(1.-fl)*.012*vec3(sin(time*1.3+r*50.),cos(time*1.1+r*70.),sin(time*.9+r*30.));
  float cy=cos(rot.x),sy=sin(rot.x),cx=cos(rot.y),sx=sin(rot.y);
  p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);
  p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);
  p.y+=.12;
  float z=p.z+3.3;
  vec2 sp=vec2(p.x*2.75/z/aspect,p.y*2.75/z);
  vec2 d=sp-mouse;d.x*=aspect;float l=length(d);
  float push=mAmt*(1.-fl)*exp(-l*l*22.);
  sp+=normalize(d+1e-4)*vec2(1./aspect,1.)*push*.07;
  gl_Position=vec4(sp,0.,1.);
  float ph=fract(time*.3);float e=g-ph;e=min(abs(e),min(abs(e+1.),abs(e-1.)));
  float pl=g<0.?0.:exp(-e*e*260.)*pulse;
  float acc=max(step(.86,r)*(1.-fl),max(pl,push*.8));
  gl_PointSize=size*(.55+r*.9)/z*(1.+pl*.9)*(fl>.5?.75:1.);
  vc=mix(cBase,cAcc,acc);
  float depth=smoothstep(4.6,2.4,z);
  va=fade*(fl>.5?.32*smoothstep(1.4,.2,length(a0.xz)):(.45+.55*depth))*(1.+pl*.6);
}`));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, `
precision mediump float;varying vec3 vc;varying float va;
void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,d)*min(va,1.);gl_FragColor=vec4(vc*a,a);}`));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { wrap.classList.add('no-gl'); return; }
  gl.useProgram(prog);
  const L = n => gl.getAttribLocation(prog, n), U = n => gl.getUniformLocation(prog, n);
  const loc = { a0: L('a0'), a1: L('a1'), g0: L('g0'), g1: L('g1'), r: L('r'), fl: L('fl') };
  const uni = {}; ['k', 'time', 'size', 'aspect', 'fade', 'pulse', 'mAmt', 'rot', 'mouse', 'cBase', 'cAcc'].forEach(n => uni[n] = U(n));

  const buf = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return b; };
  const fl = new Float32Array(N), fpos = [];
  for (let i = M; i < N; i++) { fl[i] = 1; fpos.push(floor()); }
  const posBufs = [], gBufs = [];
  shapes.forEach(f => {
    const a = new Float32Array(N * 3), g = new Float32Array(N);
    for (let i = 0; i < M; i++) { const v = f(); a.set(v.slice(0, 3), i * 3); g[i] = v[3]; }
    for (let i = M; i < N; i++) { a.set(fpos[i - M], i * 3); g[i] = -1; }
    posBufs.push(buf(a)); gBufs.push(buf(g));
  });
  const r = new Float32Array(N); for (let i = 0; i < N; i++) r[i] = rnd();
  const bind = (l, b, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 0, 0); };
  bind(loc.r, buf(r), 1); bind(loc.fl, buf(fl), 1);
  const setColors = () => { const p = theme[root.dataset.theme === 'light' ? 'light' : 'dark'].map(hex); gl.uniform3fv(uni.cBase, p[0]); gl.uniform3fv(uni.cAcc, p[1]); };
  setColors();

  let from = 0, to = 0, k = 1, auto = !reduce, last = performance.now(), since = 0, fade = 0;
  const btns = [...document.querySelectorAll('.orb-stage button')];
  const cap = document.querySelector('.orb-cap');
  const setStage = (i, user) => {
    if (user) auto = false;
    if (i === to && k >= 1 && btns[i].getAttribute('aria-pressed') === 'true') return;
    from = to; to = i; k = reduce ? 1 : 0; since = 0;
    btns.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    const n = wrap.querySelector('.orb-n'); if (n) n.textContent = String(i + 1).padStart(2, '0');
    if (cap) cap.textContent = btns[i].dataset.cap;
    if (reduce) draw(last);
  };
  btns.forEach((b, i) => b.addEventListener('click', () => setStage(i, true)));

  let mx = 0, my = 0, ex = 0, ey = 0, cmx = 9, cmy = 9, inside = false, mAmt = 0;
  let drag = null, spin = 0, vel = 0;
  const view = canvas.parentElement;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  view.addEventListener('pointermove', e => {
    const rc = canvas.getBoundingClientRect();
    cmx = (e.clientX - rc.left) / rc.width * 2 - 1; cmy = 1 - (e.clientY - rc.top) / rc.height * 2;
    inside = e.pointerType === 'mouse';
    if (drag) { const dx = e.clientX - drag; drag = e.clientX; spin += dx * 0.008; vel = dx * 0.008; if (reduce) draw(performance.now()); }
  }, { passive: true });
  view.addEventListener('pointerleave', () => { inside = false; });
  view.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; drag = e.clientX; vel = 0; view.setPointerCapture(e.pointerId); view.classList.add('grab'); });
  const end = () => { drag = null; view.classList.remove('grab'); };
  view.addEventListener('pointerup', end); view.addEventListener('pointercancel', end);
  new MutationObserver(() => { setColors(); if (reduce) draw(last); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  let w = 0, h = 0;
  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), rc = canvas.getBoundingClientRect();
    w = Math.max(1, Math.round(rc.width * dpr)); h = Math.max(1, Math.round(rc.height * dpr));
    canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
    gl.uniform1f(uni.aspect, w / h); gl.uniform1f(uni.size, Math.min(w, h) * 0.015 * (small ? 1.25 : 1));
  };
  resize();
  new ResizeObserver(() => { resize(); if (reduce) draw(last); }).observe(canvas);

  const hud = wrap.querySelector('.orb-hud b');
  let fpsAt = -1e9;
  gl.enable(gl.BLEND);
  const draw = now => {
    const dt = Math.min(64, now - last); last = now;
    if (!reduce) { k = Math.min(1, k + dt / 1900); since += dt; fade = Math.min(1, fade + dt / 900); } else fade = 1;
    if (auto && since > 4600 && k >= 1 && !drag) setStage((to + 1) % shapes.length);
    ex += (mx - ex) * 0.05; ey += (my - ey) * 0.05;
    if (!drag && !reduce) { spin += vel; vel *= 0.94; }
    mAmt += ((inside && !drag && !reduce ? 1 : 0) - mAmt) * 0.08;
    const light = root.dataset.theme === 'light';
    gl.blendFunc(gl.ONE, light ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    bind(loc.a0, posBufs[from], 3); bind(loc.a1, posBufs[to], 3); bind(loc.g0, gBufs[from], 1); bind(loc.g1, gBufs[to], 1);
    gl.uniform1f(uni.k, k); gl.uniform1f(uni.time, reduce ? 0 : now / 1000); gl.uniform1f(uni.fade, fade * (light ? 0.9 : 1));
    gl.uniform1f(uni.pulse, reduce ? 0 : 1); gl.uniform1f(uni.mAmt, mAmt); gl.uniform2f(uni.mouse, cmx, cmy);
    gl.uniform2f(uni.rot, (reduce ? 0.6 : now / 1000 * 0.2) + spin + ex * 1.2, -0.2 + ey * 0.6);
    gl.drawArrays(gl.POINTS, 0, N);
    if (hud && now - fpsAt > 120) { const a = ((reduce ? 0.6 : now / 1000 * 0.2) + spin + ex * 1.2) * 180 / Math.PI; hud.textContent = 'rot ' + String(Math.round(((a % 360) + 360) % 360)).padStart(3, '0') + '°'; fpsAt = now; }
  };
  let visible = true, raf = 0;
  const loop = now => { raf = 0; if (!visible || document.hidden) return; draw(now); raf = requestAnimationFrame(loop); };
  const start = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }).observe(wrap);
  document.addEventListener('visibilitychange', start);
  const pts = wrap.querySelector('.orb-hud span'); if (pts) pts.textContent = M.toLocaleString('en-US') + ' pts';
  setStage(0);
  wrap.classList.add('on');
  if (reduce) draw(performance.now()); else start();
})();
