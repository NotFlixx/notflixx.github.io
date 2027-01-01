// Graph paper behind every page. Squares light up where you move, and now and then by themselves.
(() => {
  const c = document.getElementById('grid'), g = c.getContext('2d'), S = 46, lit = new Map();
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, d, line, cell, accent, mx = -1, my = -1, last = 0;
  const colours = () => { const s = getComputedStyle(document.documentElement); line = s.getPropertyValue('--grid'); cell = s.getPropertyValue('--cell'); accent = s.getPropertyValue('--a'); };
  const size = () => { d = Math.min(devicePixelRatio || 1, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; draw(); };
  const draw = () => {
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    lit.forEach((v, k) => { const [x, y] = k.split(','); g.globalAlpha = Math.min(1, v.a); g.fillStyle = v.hot ? accent : cell; g.fillRect(x * S, y * S, S, S); });
    g.globalAlpha = 1; g.strokeStyle = line; g.lineWidth = 1; g.beginPath();
    for (let x = .5; x < w; x += S) { g.moveTo(x, 0); g.lineTo(x, h); } for (let y = .5; y < h; y += S) { g.moveTo(0, y); g.lineTo(w, y); } g.stroke();
  };
  addEventListener('pointermove', e => { const x = Math.floor(e.clientX / S), y = Math.floor(e.clientY / S); if (x === mx && y === my) return; mx = x; my = y; if (!calm) lit.set(x + ',' + y, { a: .55, hot: true }); }, { passive: true });
  const loop = t => {
    if (t - last > 33) {
      last = t;
      if (Math.random() < .12) lit.set(Math.floor(Math.random() * w / S) + ',' + Math.floor(Math.random() * h / S), { a: .9 });
      if (lit.size) { lit.forEach((v, k) => { v.a -= v.hot ? .022 : .009; if (v.a <= 0) lit.delete(k); }); draw(); }
    }
    requestAnimationFrame(loop);
  };
  colours(); size(); addEventListener('resize', size); addEventListener('themechange', () => { colours(); draw(); });
  if (!calm) requestAnimationFrame(loop);
})();
