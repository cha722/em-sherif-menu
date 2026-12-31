/* Motion and navigation. The full menu is in index.html and reads without this file. */
(() => {
  const $ = s => document.querySelector(s);
  const all = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = !document.documentElement.classList.contains('js');
  const paused = () => $('#still')?.getAttribute('aria-pressed') === 'true';

  // Tile border
  const tile = '<svg width="48" height="48" viewBox="0 0 64 64"><path fill="#fffff7" d="M0 0h64v64H0z"/><path fill="#1a3a9c" d="M0 0h26A26 26 0 0 1 0 26ZM64 64H38a26 26 0 0 1 26-26ZM64 0v26A26 26 0 0 1 38 0ZM0 64V38a26 26 0 0 1 26 26Z"/><path fill="#c4163f" d="M32 12l7 13 13 7-13 7-7 13-7-13-13-7 13-7Z"/><circle cx="32" cy="32" r="5" fill="#ffc23f"/></svg>';
  const count = Math.ceil(Math.max(innerWidth, screen.width) / 48) + 1;
  all('.tiles').forEach(t => { t.innerHTML = Array.from({ length: count }, (_, i) => `<i style="--i:${i % 40}">${tile}</i>`).join(''); });

  // Prices count up once, then rest on the exact printed price
  const countUp = el => {
    const end = el.textContent, start = performance.now(), time = 900;
    const step = now => {
      const k = Math.min(1, (now - start) / time);
      if (k === 1) { el.textContent = end; return; }
      el.textContent = (end * (1 - (1 - k) ** 3)).toFixed(2);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
    setTimeout(() => { el.textContent = end; }, time + 200);
  };

  if (!calm) {
    // Reveal titles and dishes as they come into view
    const reveal = new IntersectionObserver(entries => {
      let n = 0;
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        reveal.unobserve(e.target);
        setTimeout(() => {
          e.target.classList.add('in-view');
          const price = e.target.querySelector('.price');
          if (price) countUp(price);
        }, Math.min(n++, 8) * 80);
      }
    }, { rootMargin: '0px 0px -7% 0px' });
    all('h2, .items li, .tiles, footer .logo').forEach(el => reveal.observe(el));

    // Scenes only move while they are on screen
    const live = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)));
    all('.scene, .mq, .feast, .slim').forEach(el => live.observe(el));

    // Plates lean towards the pointer
    const hero = $('.hero, .feast');
    hero?.addEventListener('pointermove', e => {
      if (paused() || e.pointerType !== 'mouse') return;
      hero.style.setProperty('--mx', (e.clientX / innerWidth - .5) * 2);
      hero.style.setProperty('--my', (e.clientY / innerHeight - .5) * 2);
    });

    // Click a dish or a scene: a small scatter of herbs and pomegranate
    const herbs = all('.fall svg');
    $('main').addEventListener('click', e => {
      if (paused() || !e.target.closest('li, .scene')) return;
      for (let i = 0; i < 9; i++) {
        const b = document.createElement('div');
        b.className = 'bit';
        if (!herbs.length) return;
        b.append(herbs[i % herbs.length].cloneNode(true));
        b.style.left = `${e.clientX - 9}px`; b.style.top = `${e.clientY - 14}px`;
        document.body.append(b);
        const a = Math.random() * 6.28, d = 40 + Math.random() * 80, x = Math.cos(a) * d, y = Math.sin(a) * d - 40;
        b.animate([
          { transform: 'scale(0)' },
          { transform: `translate(${x}px, ${y}px) rotate(${x * 2}deg)`, offset: .4, easing: 'ease-in' },
          { transform: `translate(${x * 1.3}px, ${y + 200}px) rotate(${x * 4}deg)`, opacity: 0 }
        ], { duration: 1600, easing: 'ease-out' }).onfinish = () => b.remove();
      }
    });
  }

  $('#still')?.addEventListener('click', e => {
    const on = !paused();
    e.currentTarget.setAttribute('aria-pressed', on);
    document.body.classList.toggle('still', on);
  });

  // Highlight the section being read
  const nav = $('.nav nav'), links = nav ? all('a', nav) : [], sections = all('section'), pill = $('#pill');
  if (!nav) return;  // the home page has no section bar
  let current = -1, queued = false;
  const place = () => {
    const a = links[current];
    if (!a) { pill.style.width = 0; return; }
    pill.style.width = `${a.offsetWidth}px`;
    pill.style.transform = `translateX(${a.offsetLeft}px)`;
    nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  };
  const update = () => {
    queued = false;
    let i = -1;
    sections.forEach((s, j) => { if (s.getBoundingClientRect().top < innerHeight * .4) i = j; });
    if (i === current) return;
    current = i;
    links.forEach((a, j) => j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    place();
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  let width = innerWidth;  // phones fire resize whenever the address bar hides
  addEventListener('resize', () => { update(); if (innerWidth !== width) { width = innerWidth; place(); } });
  document.fonts?.ready.then(place);
  update();
})();
