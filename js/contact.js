// Copy button on the contact page.
const copy = document.getElementById('copy');
copy.addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('notflixx538@gmail.com'); copy.textContent = 'Copied'; }
  catch { copy.textContent = 'Hold the address to copy it'; }
  setTimeout(() => { copy.textContent = 'Copy address'; }, 2200);
});
