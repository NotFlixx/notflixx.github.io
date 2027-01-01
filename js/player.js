// Plays videos on the page. Claude's preview blocks players, so links open YouTube there.
if (!/claude/.test(location.hostname) && window.HTMLDialogElement) {
  const box = document.createElement('dialog'), x = document.createElement('button'), f = document.createElement('iframe');
  x.className = 'btn'; x.textContent = 'Close'; f.title = 'Video player'; f.allow = 'autoplay; encrypted-media; fullscreen';
  box.append(x, f); document.body.append(box);
  x.onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); }; box.onclose = () => { f.src = 'about:blank'; };
  document.querySelectorAll('[data-v]').forEach(a => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey) return;
    e.preventDefault(); f.src = `https://www.youtube-nocookie.com/embed/${a.dataset.v}?autoplay=1&playsinline=1&rel=0`; box.showModal();
  }));
}
