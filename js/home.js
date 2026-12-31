/* Home page set pieces: flying through the logo, the spinning table, the kitchen ride and the globe. */
(() => {
  if (!document.documentElement.classList.contains('js')) return;
  const $ = s => document.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const phone = matchMedia('(max-width: 860px)');
  const fit = (c, max = 2) => {
    const d = Math.min(devicePixelRatio || 1, max), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g, w, h, d };
  };
  const visible = new Map();
  const watch = new IntersectionObserver(es => es.forEach(e => visible.set(e.target, e.isIntersecting)), { rootMargin: '10%' });

  /* 1. The logo is a window. Scrolling flies through it. */
  const zoom = $('.zoom'), cover = $('.zoom .cover'), veil = $('#veil');
  const letters = all('#mark-ar path').map(p => new Path2D(p.getAttribute('d')));
  const [fx, fy] = veil.dataset.focus.split(',').map(Number);
  const born = performance.now();
  let lastT = -1, lastW = 0, lastH = 0, written = 0;
  const drawVeil = now => {
    const r = zoom.getBoundingClientRect(), t = clamp(-r.top / (r.height - cover.clientHeight));
    const w0 = veil.clientWidth, h0 = veil.clientHeight;
    const write = clamp((now - born - 250) / 1700), wrote = 1 - (1 - write) ** 3;
    if (t === lastT && w0 === lastW && h0 === lastH && written === 1) return;
    lastT = t; lastW = w0; lastH = h0; written = wrote;
    const { g, w, h } = fit(veil);
    const out = clamp((t - .62) / .14), copy = clamp((t - .7) / .2);
    zoom.style.setProperty('--t', t.toFixed(4));
    zoom.style.setProperty('--copy', copy.toFixed(3));
    zoom.classList.toggle('inside', copy > 0);
    g.clearRect(0, 0, w, h);
    const wide = Math.min(w * .84, h * 1.02, 1040), s0 = wide / 985;
    const top = h * (w < 861 ? .47 : .4) - 201 * s0;
    zoom.style.setProperty('--base', ((top + 440 * s0) / h * 100).toFixed(2));
    if (out >= 1) return;
    const k = clamp(t / .7), s = s0 * Math.exp(Math.log(90 / s0) * k ** 1.7);
    const px = mix(w / 2 + (fx - 732.5) * s0, w / 2, clamp(k * 1.6)), py = mix(top + fy * s0, h / 2, clamp(k * 1.6));
    const sky = g.createRadialGradient(w / 2, h * .42, 0, w / 2, h * .42, Math.max(w, h) * .75);
    sky.addColorStop(0, '#2f5fd6'); sky.addColorStop(1, '#122a78');
    g.globalAlpha = 1 - out;
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    g.globalAlpha = 1;
    g.save();
    g.globalCompositeOperation = 'destination-out';
    if (wrote < 1) { g.beginPath(); g.rect(w / 2 + wide * (.52 - 1.04 * wrote), 0, w, h); g.clip(); }
    g.translate(px, py); g.scale(s, s); g.translate(-fx, -fy);
    letters.forEach(p => g.fill(p, 'evenodd'));
    g.restore();
  };

  /* 2. Dish names race with the scroll */
  const rows = all('.rush div'), place = rows.map(() => 0);
  let speed = 0, oldY = scrollY;
  const race = dt => {
    speed = mix(speed, (scrollY - oldY) / Math.max(dt, 1), .12); oldY = scrollY;
    if (!visible.get($('.rush'))) return;
    rows.forEach((r, i) => {
      const half = r.scrollWidth / 4, way = i ? 1 : -1;
      place[i] = (place[i] + way * dt * (.07 + Math.abs(speed) * .55)) % half;
      r.style.transform = `translateX(${place[i] - (i ? half : 0)}px) skewX(${clamp(speed * -5, -14, 14)}deg)`;
    });
  };

  /* Words light up as you read */
  const texts = all('.read').map(p => {
    const words = p.textContent.split(' ');
    p.innerHTML = '';
    p.append(...words.flatMap(w => { const s = document.createElement('span'); s.textContent = w; return [s, ' ']; }));
    return { p, spans: all('span', p) };
  });
  const read = () => texts.forEach(({ p, spans }) => {
    const r = p.getBoundingClientRect(), k = (innerHeight * .92 - r.top) / (innerHeight * .42);
    spans.forEach((s, i) => s.classList.toggle('lit', k * spans.length > i));
  });

  /* 3. The table: drag, flick or let it turn */
  const disc = $('.disc'), seats = all('.seat'), says = all('.say-one'), step = 360 / seats.length;
  let turn = 60, vel = 0, goal = 0, held = null, rested = performance.now(), on = -1;
  const centre = () => { const s = disc.parentElement.getBoundingClientRect(); return [s.left + s.width / 2, s.top + disc.offsetTop + disc.offsetHeight / 2]; };
  const angle = e => { const [x, y] = centre(); return Math.atan2(e.clientY - y, e.clientX - x) * 180 / Math.PI; };
  disc.addEventListener('pointerdown', e => { held = { a: angle(e), at: performance.now() }; vel = 0; disc.setPointerCapture(e.pointerId); });
  disc.addEventListener('pointermove', e => {
    if (!held) return;
    const a = angle(e), now = performance.now();
    let d = a - held.a; if (d > 180) d -= 360; if (d < -180) d += 360;
    turn += d; vel = mix(vel, d / Math.max(now - held.at, 1), .5); held = { a, at: now };
  });
  const drop = () => { if (!held) return; held = null; rested = performance.now(); goal = Math.round((turn + vel * 320) / step) * step; };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => disc.addEventListener(t, drop));
  const nudge = d => { goal = Math.round(goal / step) * step + d * step; rested = performance.now() + 4000; };
  $('#t-next').addEventListener('click', () => nudge(-1));
  $('#t-prev').addEventListener('click', () => nudge(1));
  const table = (now, dt) => {
    if (!visible.get(disc.parentElement)) { rested = now; return; }
    if (!held) {
      if (now - rested > 4200) { goal -= step; rested = now; }
      vel += (goal - turn) * .000035 * dt - vel * .0085 * dt;
      turn += vel * dt;
    }
    disc.style.setProperty('--turn', turn.toFixed(2));
    const i = ((Math.round(-turn / step) % seats.length) + seats.length) % seats.length;
    if (i !== on) { on = i; seats.forEach((s, j) => s.classList.toggle('on', j === i)); says.forEach((s, j) => s.classList.toggle('on', j === i)); }
  };

  /* 4. Sideways ride */
  const ride = $('.ride'), track = $('.track'), pin = $('.pin'), stops = all('.stop');
  let wasPhone = null;
  const roll = () => {
    if (phone.matches) { if (wasPhone !== true) { track.style.transform = ''; wasPhone = true; } return; }
    wasPhone = false;
    const r = ride.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const t = clamp(-r.top / (r.height - innerHeight)), x = t * (stops.length - 1);
    track.style.transform = `translate3d(${-x * innerWidth}px, 0, 0)`;
    stops.forEach((s, i) => s.style.setProperty('--off', clamp(i - x, -1, 1).toFixed(3)));
    pin.style.setProperty('--now', stops[Math.round(x)].dataset.c);
  };

  /* 5. The globe turns to the chosen city */
  const globe = $('#globe'), R = Math.PI / 180;
  const unit = (lo, la) => [Math.cos(la * R) * Math.sin(lo * R), Math.sin(la * R), Math.cos(la * R) * Math.cos(lo * R)];
  const land = []; for (let i = 0; i < window.LAND.length; i += 2) land.push(unit(LAND[i], LAND[i + 1]));
  const towns = all('#cities a').map(a => { const [lo, la] = a.dataset.at.split(',').map(Number); return { a, lo, la, v: unit(lo, la) }; });
  let lo = -40, la = 12, aim = towns[0], grab = null, chosen = performance.now(), free = false;
  addEventListener('city', e => { aim = towns.find(t => t.a === e.detail) || aim; chosen = performance.now(); free = false; });
  const start = towns.find(t => t.a.getAttribute('aria-current')); if (start) aim = start;
  const project = (v, size, w, h) => {
    const a = -lo * R, b = la * R, x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z1 = v[2] * Math.cos(a) - v[0] * Math.sin(a);
    return [w / 2 + x * size, h / 2 - (v[1] * Math.cos(b) - z1 * Math.sin(b)) * size, v[1] * Math.sin(b) + z1 * Math.cos(b)];
  };
  let spots = [];
  const spin = (now, dt) => {
    if (!visible.get(globe)) return;
    if (!grab && !free) {
      const k = 1 - Math.exp(-dt / 420);
      lo += (((aim.lo - lo + 540) % 360) - 180) * k; la += (clamp(aim.la - 6, -60, 60) - la) * k;
    }
    const { g, w, h } = fit(globe), size = Math.min(w, h) * .47;
    g.clearRect(0, 0, w, h);
    const sea = g.createRadialGradient(w * .38, h * .32, 0, w / 2, h / 2, size);
    sea.addColorStop(0, '#3f74ea'); sea.addColorStop(1, '#12297a');
    g.fillStyle = sea; g.beginPath(); g.arc(w / 2, h / 2, size, 0, 7); g.fill();
    g.strokeStyle = '#f5bb5499'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#cfe0f0';
    const dot = size / 175;
    for (const v of land) { const [x, y, z] = project(v, size, w, h); if (z > 0) { g.globalAlpha = .2 + z * .75; g.fillRect(x - dot * z, y - dot * z, dot * 2 * z, dot * 2 * z); } }
    g.globalAlpha = 1;
    const home = towns[0], since = now - chosen;
    if (aim !== home) {
      const n = 60, upto = clamp((since - 250) / 1100) * n, om = Math.acos(clamp(home.v[0] * aim.v[0] + home.v[1] * aim.v[1] + home.v[2] * aim.v[2], -1, 1)) || .001;
      g.strokeStyle = '#ffd27a'; g.lineWidth = 2; g.beginPath(); let pen = false;
      for (let i = 0; i <= upto; i++) {
        const f = i / n, p = Math.sin((1 - f) * om) / Math.sin(om), q = Math.sin(f * om) / Math.sin(om), up = 1 + Math.sin(f * Math.PI) * om * .22;
        const [x, y, z] = project(home.v.map((c, j) => (c * p + aim.v[j] * q) * up), size, w, h);
        if (z > -.1) { pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; } else pen = false;
      }
      g.stroke();
    }
    spots = towns.map(t => ({ t, p: project(t.v, size, w, h) })).filter(s => s.p[2] > 0);
    for (const { t, p: [x, y] } of spots) {
      const me = t === aim;
      g.fillStyle = me ? '#ffd98c' : '#ff6f5e'; g.beginPath(); g.arc(x, y, me ? 7 : 4, 0, 7); g.fill();
      if (me) {
        const k = (now % 1800) / 1800;
        g.strokeStyle = `rgba(255, 217, 140, ${1 - k})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 7 + k * 26, 0, 7); g.stroke();
        g.font = '500 16px Montserrat, Arial, sans-serif'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#12297a'; g.fillStyle = '#fffff7';
        g.strokeText(t.a.textContent, x + 15, y - 12); g.fillText(t.a.textContent, x + 15, y - 12);
      }
    }
  };
  globe.addEventListener('pointerdown', e => { grab = { x: e.clientX, y: e.clientY, moved: 0 }; globe.setPointerCapture(e.pointerId); });
  globe.addEventListener('pointermove', e => {
    if (!grab) return;
    const dx = e.clientX - grab.x, dy = e.clientY - grab.y;
    lo -= dx * .32; if (e.pointerType === 'mouse') la = clamp(la + dy * .32, -70, 70);
    grab = { x: e.clientX, y: e.clientY, moved: grab.moved + Math.abs(dx) + Math.abs(dy) }; if (grab.moved > 5) free = true;
  });
  globe.addEventListener('pointerup', e => {
    if (grab && grab.moved < 6) {
      const r = globe.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      const near = spots.map(s => ({ s, d: Math.hypot(s.p[0] - x, s.p[1] - y) })).sort((a, b) => a.d - b.d)[0];
      if (near && near.d < 26) window.pickCity(near.s.t.a);
    }
    grab = null;
  });
  globe.addEventListener('pointercancel', () => { grab = null; });

  [zoom, $('.rush'), disc.parentElement, globe].forEach(el => watch.observe(el));
  let then = performance.now();
  const loop = now => {
    const dt = Math.min(now - then, 48); then = now;
    if (visible.get(zoom) !== false) drawVeil(now);
    race(dt); read(); table(now, dt); roll(); spin(now, dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
