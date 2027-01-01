// Light and dark switch. Runs first, so the page never flashes the wrong colours.
(() => {
  const root = document.documentElement;
  const read = () => { try { return localStorage.theme; } catch { return null; } };
  const saved = read();
  root.dataset.theme = saved === 'dark' || saved === 'light' ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  addEventListener('DOMContentLoaded', () => {
    const b = document.getElementById('theme');
    const say = () => b.setAttribute('aria-pressed', root.dataset.theme === 'dark');
    b.addEventListener('click', () => { root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.theme = root.dataset.theme; } catch {} say(); dispatchEvent(new Event('themechange')); });
    say();
    const menu = document.getElementById('menu'), bar = document.querySelector('.bar');
    menu.addEventListener('click', () => menu.setAttribute('aria-expanded', bar.classList.toggle('open')));
  });
})();
