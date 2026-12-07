const root = document.documentElement;
const toggle = document.querySelector('#theme');
let dark = matchMedia('(prefers-color-scheme: dark)').matches;
try {
  const saved = localStorage.getItem('portfolio-theme');
  if (saved) dark = saved === 'dark';
} catch { /* Storage is optional. */ }

function applyTheme() {
  root.dataset.theme = dark ? 'dark' : 'light';
  toggle.setAttribute('aria-pressed', String(dark));
}
applyTheme();
toggle.hidden = false;
toggle.addEventListener('click', () => {
  dark = !dark;
  applyTheme();
  try { localStorage.setItem('portfolio-theme', root.dataset.theme); } catch {}
});

const canvas = document.querySelector('#art');
if (canvas) {
  const ctx = canvas.getContext('2d');
  const colors = ['#183c35', '#38826a', '#abc2a2', '#f5dbab', '#e88a56'];
  const size = canvas.width / 8;
  function draw(seed) {
    let state = seed >>> 0;
    function random() {
      state = (1664525 * state + 1013904223) >>> 0;
      return state / 4294967296;
    }
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        const x = col * size, y = row * size;
        const base = Math.floor(random() * colors.length);
        const other = (base + 1 + Math.floor(random() * (colors.length - 1))) % colors.length;
        ctx.fillStyle = colors[base];
        ctx.fillRect(x, y, size, size);
        ctx.fillStyle = colors[other];
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + size, y);
        ctx.lineTo(random() < 0.5 ? x : x + size, y + size);
        ctx.closePath();
        ctx.fill();
      }
    }
    document.querySelector('#seed-label').textContent = 'Seed ' + seed;
  }
  draw(42);
  const shuffle = document.querySelector('#shuffle');
  shuffle.hidden = false;
  shuffle.addEventListener('click', () => {
    draw(Math.floor(Math.random() * 4294967296));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      canvas.animate([{opacity: 0.65}, {opacity: 1}], {duration: 280});
    }
  });
}
