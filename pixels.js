// Sample the title once, then draw its pixels only while they are moving.
const title = document.querySelector('.hero h1');
const pixels = title.querySelector('canvas');
const paint = pixels.getContext('2d');
const mask = document.createElement('canvas');
mask.width = 100;
mask.height = 42;
const stencil = mask.getContext('2d', { willReadFrequently: true });
if (paint && stencil) {
  stencil.font = 'bold 20px monospace';
  stencil.fillText('SOFTWARE', 0, 16);
  stencil.fillText('DEVELOPER', 0, 38, 99);
  const rgba = stencil.getImageData(0, 0, mask.width, mask.height).data;
  const dots = [];
  for (let y = 0; y < mask.height; y++) {
    for (let x = 0; x < mask.width; x++) {
      if (rgba[(y * mask.width + x) * 4 + 3] > 105) {
        dots.push({ x, y, drift: Math.sin(x * 23 + y * 41) });
      }
    }
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const started = performance.now();
  let pointer = null;
  let strength = 0;
  let frame = 0;

  function render(now) {
    frame = 0;
    const progress = motion.matches ? 1 : Math.min(1, (now - started) / 850);
    strength = motion.matches ? 0 : strength + ((pointer?.active ? 1 : 0) - strength) * .25;
    paint.clearRect(0, 0, pixels.width, pixels.height);
    paint.fillStyle = getComputedStyle(title).color;
    for (const dot of dots) {
      const remaining = 1 - Math.min(1, Math.max(0, progress * 1.45 - dot.x * .004));
      let x = dot.x + remaining * remaining * dot.drift * 9;
      let y = dot.y + remaining * remaining * (4 + dot.drift * 4);
      if (pointer && strength > .01) {
        const dx = x - pointer.x, dy = y - pointer.y;
        const distance = Math.hypot(dx, dy);
        const force = Math.max(0, 1 - distance / 9) * strength * 2.8;
        x += dx / Math.max(distance, .1) * force;
        y += dy / Math.max(distance, .1) * force;
      }
      paint.fillRect(x * 8, y * 8, 6.8, 6.8);
    }
    if (progress < 1 || Math.abs(strength - (pointer?.active && !motion.matches ? 1 : 0)) > .01) queue();
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  pixels.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || motion.matches) return;
    const bounds = pixels.getBoundingClientRect();
    pointer = { x: (event.clientX - bounds.left) * 100 / bounds.width,
      y: (event.clientY - bounds.top) * 42 / bounds.height, active: true };
    queue();
  });
  pixels.addEventListener('pointerleave', () => {
    if (pointer) pointer.active = false;
    queue();
  });
  motion.addEventListener('change', queue);
  new MutationObserver(queue).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  render(started);
  title.classList.add('pixel-ready');
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        entry.target.animate([{opacity: .65, transform: 'translateY(16px)'}, {opacity: 1, transform: 'none'}],
          {duration: 450, easing: 'ease-out'});
      }
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  document.querySelectorAll('.projects article, .journals a').forEach(card => observer.observe(card));
}
