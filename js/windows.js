// The folder tabs inside the windows on About and Skills. Arrow keys work too.
document.querySelectorAll('.win').forEach(win => {
  const tabs = [...win.querySelectorAll('[role=tab]')], name = win.querySelector('.file');
  const show = (t, focus) => tabs.forEach(b => {
    const on = b === t, pane = document.getElementById(b.getAttribute('aria-controls'));
    b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; pane.hidden = !on; pane.classList.toggle('on', on);
    if (on) { name.textContent = b.dataset.file; if (focus) b.focus(); }
  });
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => { const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); show(tabs[(i + k + tabs.length) % tabs.length], true); } });
  });
});
