/* Header, home page photos, gallery, family panels and locations. */
(() => {
  const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
  const calm = !document.documentElement.classList.contains('js');

  // Phone navigation
  const burger = $('#burger'), panel = $('#site-links');
  const toggle = open => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    panel.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => toggle(burger.getAttribute('aria-expanded') !== 'true'));
  panel.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });

  // Reveals and slow photo drift
  if (!calm) {
    const see = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      see.unobserve(e.target); e.target.classList.add('in-view');
    }), { rootMargin: '0px 0px -8% 0px' });
    all('.rv, .shot, .pour-list').forEach(el => see.observe(el));
  }
  const shots = all('.shot'), top = $('.top');
  let last = 0, queued = false;
  const move = () => {
    queued = false;
    const y = scrollY, h = innerHeight;
    if (document.body.classList.contains('home')) {
      top.classList.toggle('solid', y > h * .6);
      if (Math.abs(y - last) > 6) { top.classList.toggle('away', y > last && y > h); last = y; }
    }
    if (calm) return;
    for (const s of shots) {
      const r = s.getBoundingClientRect();
      if (r.bottom > 0 && r.top < h) s.style.setProperty('--p', ((h - r.top) / (h + r.height)).toFixed(3));
    }
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(move); } }, { passive: true });
  move();

  // Gallery
  const reel = $('.reel');
  if (reel) {
    const go = d => reel.scrollBy({ left: d * innerWidth * .6, behavior: calm ? 'auto' : 'smooth' });
    $('#g-prev').addEventListener('click', () => go(-1));
    $('#g-next').addEventListener('click', () => go(1));
    reel.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    });
  }

  // Family panels open on hover, focus or tap
  const panels = all('.panel');
  const open = p => panels.forEach(x => x.classList.toggle('on', x === p));
  panels.forEach(p => ['pointerenter', 'focusin', 'click'].forEach(t => p.addEventListener(t, () => open(p))));

  // Locations: choose a city, see its card
  const cities = all('#cities a');
  const pick = a => {
    cities.forEach(c => c === a ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'));
    all('.place').forEach(p => p.classList.toggle('on', '#' + p.id === a.getAttribute('href')));
  };
  if (cities.length) {
    cities.forEach(a => a.addEventListener('click', e => {
      if (calm) return;
      e.preventDefault(); pick(a);
      a.parentElement.scrollTo({ left: a.offsetLeft - a.parentElement.offsetLeft - 20, behavior: 'smooth' });
    }));
    pick(cities.find(a => a.getAttribute('href') === location.hash) || cities[0]);
  }
})();
