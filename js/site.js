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
    window.lenis?.[open ? 'stop' : 'start']();
  };
  burger.addEventListener('click', () => toggle(burger.getAttribute('aria-expanded') !== 'true'));
  panel.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') toggle(false); });

  // Glide between wheel steps on computers. Phones already scroll smoothly.
  if (!calm && window.Lenis && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const lenis = window.lenis = new Lenis({ lerp: .1, autoRaf: true });
    const spot = el => el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
    document.addEventListener('click', e => {
      const href = e.target.closest('a[href^="#"]')?.getAttribute('href'), el = href?.length > 1 && document.getElementById(href.slice(1));
      if (!el || e.defaultPrevented) return;
      e.preventDefault();
      history.replaceState(null, '', href);
      const land = tries => lenis.scrollTo(spot(el), { onComplete: () => { if (tries && Math.abs(spot(el) - scrollY) > 4) land(tries - 1); } });
      land(2);
    });
  }

  // Reveals
  if (!calm) {
    const see = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      see.unobserve(e.target); e.target.classList.add('in-view');
    }), { rootMargin: '0px 0px -8% 0px' });
    all('.rv, .shot, .pour-list').forEach(el => see.observe(el));
  }
  const top = $('.top');
  let last = 0, queued = false;
  const move = () => {
    queued = false;
    const y = scrollY, h = innerHeight;
    if (document.body.classList.contains('home')) {
      top.classList.toggle('solid', y > h * .6);
      if (Math.abs(y - last) > 6) { top.classList.toggle('away', y > last && y > h); last = y; }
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
    dispatchEvent(new CustomEvent('city', { detail: a }));
    all('.place').forEach(p => p.classList.toggle('on', '#' + p.id === a.getAttribute('href')));
  };
  if (cities.length) {
    cities.forEach(a => a.addEventListener('click', e => {
      if (calm) return;
      e.preventDefault(); pick(a);
      a.parentElement.scrollTo({ left: a.offsetLeft - a.parentElement.offsetLeft - 20, behavior: 'smooth' });
    }));
    window.pickCity = pick;
    pick(cities.find(a => a.getAttribute('href') === location.hash) || cities[0]);
  }

  if (calm) return;

  // Page change: patterned tiles sweep across the screen
  const tile = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#fffff7" d="M0 0h64v64H0z"/><path fill="#183861" d="M0 0h26A26 26 0 0 1 0 26ZM64 64H38a26 26 0 0 1 26-26ZM64 0v26A26 26 0 0 1 38 0ZM0 64V38a26 26 0 0 1 26 26Z"/><path fill="#b39152" d="M32 12l7 13 13 7-13 7-7 13-7-13-13-7 13-7Z"/><circle cx="32" cy="32" r="5" fill="#fffff7"/></svg>';
  const sweep = out => {
    const cols = Math.max(4, Math.round(innerWidth / 130)), rows = Math.ceil(innerHeight / (innerWidth / cols));
    const w = document.createElement('div');
    w.id = 'wipe'; w.className = out ? 'out' : '';
    w.style.cssText = `grid-template-columns: repeat(${cols}, 1fr); grid-auto-rows: ${innerWidth / cols}px; --tile: url("data:image/svg+xml,${encodeURIComponent(tile)}")`;
    w.innerHTML = Array.from({ length: cols * rows }, (_, i) => `<i style="--i:${i % cols + Math.floor(i / cols)}"></i>`).join('');
    document.body.append(w);
    return { w, time: (cols + rows) * 18 + 400 };
  };
  const remember = v => { try { v ? sessionStorage.wipe = 1 : sessionStorage.removeItem('wipe'); } catch (e) { } };
  if (document.documentElement.classList.contains('arrive')) {
    remember(false);
    const { w, time } = sweep(true);
    document.documentElement.classList.remove('arrive');
    setTimeout(() => w.remove(), time);
  }
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    const href = a.getAttribute('href'), here = location.pathname.split('/').pop() || 'index.html';
    if (!/^[a-z]+\.html/.test(href) || href.split('#')[0] === here) return;
    e.preventDefault();
    remember(true);
    const { time } = sweep(false);
    setTimeout(() => (window.pageGo || (h => { location.href = h; }))(href), time);
  });
  addEventListener('pageshow', e => { if (e.persisted) { remember(false); $('#wipe')?.remove(); } });

  // Scenes lean towards the pointer
  all('.scene').forEach(s => {
    s.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const r = s.getBoundingClientRect();
      s.style.setProperty('--tx', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(2));
      s.style.setProperty('--ty', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(2));
    });
    s.addEventListener('pointerleave', () => { s.style.setProperty('--tx', 0); s.style.setProperty('--ty', 0); });
  });
})();
