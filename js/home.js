// Home page: letters you can drag, the typed line, and the flickering picture tiles.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.letters span').forEach(s => {
    let from = null;
    s.addEventListener('pointerdown', e => { from = [e.clientX, e.clientY]; s.classList.add('held'); try { s.setPointerCapture(e.pointerId); } catch {} });
    s.addEventListener('pointermove', e => { if (!from) return; const x = e.clientX - from[0], y = e.clientY - from[1]; s.style.transform = `translate(${x}px,${y}px) rotate(${x / 14}deg)`; });
    const drop = () => { from = null; s.classList.remove('held'); s.style.transform = ''; };
    s.addEventListener('pointerup', drop); s.addEventListener('pointercancel', drop);
  });

  const out = document.querySelector('.type b'), words = ['build websites', 'make games', 'animate stories', 'keep secrets'];
  if (!calm) {
    let w = 0, n = words[0].length, dir = -1;
    const tick = () => {
      n += dir; out.textContent = words[w].slice(0, n);
      let wait = dir > 0 ? 75 : 38;
      if (dir > 0 && n === words[w].length) { dir = -1; wait = 1900; }
      else if (dir < 0 && n === 0) { dir = 1; w = (w + 1) % words.length; wait = 260; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 2200);

    const box = document.querySelector('.tiles'), tones = ['#58a9ff', '#0070dc', '#0b0d0e', '#ffffff'];
    for (let i = 0; i < 9; i++) box.append(document.createElement('i'));
    const tiles = [...box.querySelectorAll('i')];
    setInterval(() => { if (document.hidden) return; const t = tiles[Math.floor(Math.random() * tiles.length)]; if (t.style.opacity > 0) { t.style.opacity = 0; return; } t.style.left = Math.floor(Math.random() * 8) * 12.5 + '%'; t.style.top = Math.floor(Math.random() * 9) * 11.1 + '%'; t.style.setProperty('--t', tones[Math.floor(Math.random() * 4)]); t.style.opacity = .78; }, 260);
  }
})();
