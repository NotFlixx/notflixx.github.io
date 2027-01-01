const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const root = document.documentElement;

// ---------- colour dots ----------
const save = { get: () => { try { return localStorage.tint; } catch { return null; } }, set: v => { try { localStorage.tint = v; } catch {} } };
let tint = [0, 0, 0], deep = [0, 0, 0], ground = [0, 0, 0];
const rgb = n => { const h = getComputedStyle(root).getPropertyValue(n).trim(); return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
const setTint = t => {
  if (t === 'violet') root.removeAttribute('data-tint'); else root.dataset.tint = t;
  $$('.tints button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
  tint = rgb('--a'); deep = rgb('--a2'); ground = rgb('--bg'); save.set(t);
};
$$('.tints button').forEach(b => b.onclick = () => setTint(b.dataset.t));
setTint(['violet', 'red', 'blue', 'gold'].includes(save.get()) ? save.get() : 'violet');

if (innerWidth <= 620) $('footer div').append($('.tints')); // on phones the dots live at the bottom of the page

// ---------- smoke: layered noise that drifts, and swirls away from the cursor ----------
const mouse = { x: .7, y: .4, vx: 0, vy: 0, tx: .7, ty: .4 };
addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth; mouse.ty = 1 - e.clientY / innerHeight; }, { passive: true });
(() => {
  const c = $('#smoke'), gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;uniform vec2 r,m,v;uniform float t;uniform vec3 a,d,g;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float b(vec2 p){float s=0.,w=.5;for(int i=0;i<4;i++){s+=w*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p;w*=.5;}return s;}
  void main(){vec2 u=gl_FragCoord.xy/r,k=vec2(r.x/r.y,1.),p=u*k*1.7,q=(u-m)*k;
  float f=exp(-dot(q,q)*7.);p+=f*(vec2(-q.y,q.x)*1.5-v*9.);
  vec2 w=vec2(b(p+t*.05),b(p+vec2(5.2,1.3)-t*.04));float s=b(p*.9+w*1.9+vec2(t*.03,-t*.05));
  float z=smoothstep(.36,.86,s)*(.55+.45*(1.-u.y))+f*.10;
  vec3 col=g+mix(d,a,smoothstep(.5,1.,s))*z*.62;col+=(h(gl_FragCoord.xy)-.5)*.014;gl_FragColor=vec4(col,1.);}`;
  const mk = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'p'), 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(['r', 'm', 'v', 't', 'a', 'd', 'g'].map(k => [k, gl.getUniformLocation(pr, k)]));
  const draw = now => {
    const w = Math.ceil(c.clientWidth * .5), h = Math.ceil(c.clientHeight * .5);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
    const nx = mouse.x + (mouse.tx - mouse.x) * .06, ny = mouse.y + (mouse.ty - mouse.y) * .06;
    mouse.vx = nx - mouse.x; mouse.vy = ny - mouse.y; mouse.x = nx; mouse.y = ny;
    gl.uniform2f(U.r, w, h); gl.uniform2f(U.m, mouse.x, mouse.y); gl.uniform2f(U.v, mouse.vx, mouse.vy); gl.uniform1f(U.t, now / 1000 + 20);
    gl.uniform3fv(U.a, tint); gl.uniform3fv(U.d, deep); gl.uniform3fv(U.g, ground); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!document.hidden) requestAnimationFrame(calm ? () => setTimeout(() => requestAnimationFrame(() => draw(0)), 400) : draw);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden) requestAnimationFrame(calm ? () => draw(0) : draw); });
  c.classList.add('gl'); requestAnimationFrame(calm ? () => draw(0) : draw);
})();

// ---------- the pass: a weight on a stretchy strap ----------
(() => {
  const rig = $('#rig'), pass = $('#pass'); if (!rig) return;
  const lines = $$('#strap path'), SVGY = 300;
  let ax, ay = -130, L, x, y, vx = 0, vy = 0, r = 0, vr = 0, held = null, moved = 0, last = 0;
  const place = () => { ax = rig.clientWidth / 2; L = (rig.clientWidth && innerWidth <= 780 ? 110 : 120) + 130; };
  place(); x = ax + (calm ? 0 : 170); y = ay + L - (calm ? 0 : 60);
  addEventListener('resize', () => { const o = ax; place(); x += ax - o; });
  const at = e => { const b = rig.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  pass.addEventListener('pointerdown', e => { const [px, py] = at(e); held = { dx: px - x, dy: py - y, px, py }; moved = 0; try { pass.setPointerCapture(e.pointerId); } catch {} });
  pass.addEventListener('pointermove', e => { if (!held) return; const [px, py] = at(e); moved = Math.max(moved, Math.hypot(px - held.px, py - held.py)); held.nx = px - held.dx; held.ny = py - held.dy; });
  const drop = () => { held = null; };
  pass.addEventListener('pointerup', () => { if (held && moved < 6) pass.classList.toggle('back'); drop(); });
  pass.addEventListener('pointercancel', drop);
  pass.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pass.classList.toggle('back'); } });
  const step = dt => {
    if (held && held.nx !== undefined) { const ox = x, oy = y; x += (held.nx - x) * .35; y += (held.ny - y) * .35; vx = (x - ox) / dt; vy = (y - oy) / dt; }
    else if (!held) {
      let fx = -vx * .55, fy = 1900 - vy * .55; const dx = x - ax, dy = y - ay, d = Math.hypot(dx, dy) || 1;
      if (d > L) { const k = (d - L) * 150, rv = (vx * dx + vy * dy) / d; fx -= dx / d * (k + rv * 9); fy -= dy / d * (k + rv * 9); }
      vx += fx * dt; vy += fy * dt; x += vx * dt; y += vy * dt;
    }
    const want = -Math.atan2(x - ax, Math.max(40, y - ay)) * .85 - vx * .00022;
    vr += ((want - r) * 90 - vr * 9) * dt; r += vr * dt;
  };
  const show = () => {
    pass.style.transform = `translate(${x - pass.offsetWidth / 2}px,${y}px) rotate(${r}rad)`;
    const d = Math.hypot(x - ax, y - ay), slack = Math.max(0, L - d), mx = (ax + x) / 2 + slack * .5 * Math.sign(x - ax || 1), my = (ay + y) / 2 + slack * .8;
    const hx = x - Math.sin(r) * 16, hy = y + Math.cos(r) * 16;
    lines.forEach((p, i) => p.setAttribute('d', `M${ax + (i ? 7 : -7)} ${ay - 170 + SVGY} L${ax + (i ? 7 : -7)} ${ay + SVGY} Q${mx + (i ? 9 : -9)} ${my + SVGY} ${hx} ${hy + SVGY}`));
  };
  const loop = now => { let dt = Math.min(.05, (now - last) / 1000 || .016); last = now; for (; dt > 0; dt -= .004) step(Math.min(.004, dt)); show(); requestAnimationFrame(loop); };
  for (let i = 0; calm && i < 2000; i++) step(.004);
  show(); requestAnimationFrame(loop);
})();

// ---------- outlined words slide as you scroll; cards light up under the cursor ----------
const runs = $$('.run span');
if (runs.length && !calm) { const f = () => runs.forEach(s => { const b = s.parentElement.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) s.style.transform = `translateX(${(b.top / innerHeight) * 22 - 24}%)`; }); addEventListener('scroll', f, { passive: true }); f(); }
$$('.card').forEach(c => c.addEventListener('pointermove', e => { const b = c.getBoundingClientRect(); c.style.setProperty('--x', e.clientX - b.left + 'px'); c.style.setProperty('--y', e.clientY - b.top + 'px'); }, { passive: true }));

// ---------- videos play on the page (Claude's preview blocks players, so there they open YouTube) ----------
if (!/claude/.test(location.hostname) && window.HTMLDialogElement) {
  const box = document.createElement('dialog'), x = document.createElement('button'), f = document.createElement('iframe');
  x.className = 'btn'; x.textContent = 'Close'; f.title = 'Video player'; f.allow = 'autoplay; encrypted-media; fullscreen'; box.append(x, f); document.body.append(box);
  x.onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); }; box.onclose = () => { f.src = 'about:blank'; };
  $$('[data-v]').forEach(a => a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); box.style.setProperty('--r', a.dataset.tall ? '9/16' : '16/9'); f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.v}?autoplay=1&playsinline=1&rel=0`; box.showModal(); }));
}
const copy = $('#copy');
if (copy) copy.onclick = async () => { try { await navigator.clipboard.writeText('notflixx538@gmail.com'); copy.textContent = 'Copied'; } catch { copy.textContent = 'Hold the address to copy it'; } setTimeout(() => { copy.textContent = 'Copy address'; }, 2200); };
