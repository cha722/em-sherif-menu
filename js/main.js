/* Motion and navigation. The full menu is in index.html and reads without this file. */
(() => {
  const all = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = !document.documentElement.classList.contains('js');

  // Reveal titles, ornaments and dishes as they come into view
  if (!calm) {
    const reveal = new IntersectionObserver(entries => {
      let n = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        reveal.unobserve(e.target);
        setTimeout(() => e.target.classList.add('in-view'), Math.min(n++, 8) * 80);
      }
    }, { rootMargin: '0px 0px -7% 0px' });
    all('h2, .star, .items li, footer .logo').forEach(el => reveal.observe(el));
  }

  // Active section, underline and scroll-linked movement
  const nav = document.querySelector('.nav nav');
  const links = all('a', nav), sections = all('section');
  const line = document.getElementById('line');
  const script = document.querySelector('.hero .script');
  const moving = all('section .star, .band');
  let current = -1, queued = false;

  const place = () => {
    const a = links[current];
    if (!a) { line.style.transform = 'scaleX(0)'; return; }
    line.style.transform = `translateX(${a.offsetLeft}px) scaleX(${a.offsetWidth})`;
    nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  };
  const update = () => {
    queued = false;
    const h = innerHeight;
    let i = -1;
    sections.forEach((s, j) => { if (s.getBoundingClientRect().top < h * .4) i = j; });
    if (i !== current) {
      current = i;
      links.forEach((a, j) => j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
      place();
    }
    if (calm) return;
    if (scrollY < h) script.style.marginTop = `${scrollY * .28}px`;
    for (const el of moving) {
      const r = (el.closest('section') || el).getBoundingClientRect();
      if (r.bottom > 0 && r.top < h) el.style.setProperty('--p', ((h - r.top) / (h + r.height)).toFixed(4));
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', () => { update(); place(); });
  document.fonts?.ready.then(place);
  place();
  update();
})();
