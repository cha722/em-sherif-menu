/* Home page set pieces: flying through the logo, the spinning table, the kitchen ride and the globe. */
(() => {
  if (!document.documentElement.classList.contains('js')) return;
  const $ = s => document.querySelector(s), all = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const $$ = (el, s) => el.querySelector(s);
  const phone = matchMedia('(max-width: 860px)');
  const fit = (c, max = 2) => {
    const d = Math.min(devicePixelRatio || 1, max), w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
    return { g, w, h, d };
  };
  /* Positions are measured once per layout, never inside the animation loop */
  const zoom = $('.zoom'), cover = $('.zoom .cover'), rush = $('.rush'), susan = $('.susan'), ride = $('.ride'), reel = $('.reel'), globe = $('#globe');
  const box = new Map();
  let vw = innerWidth, vh = innerHeight, y = scrollY;
  const spot = el => { const r = el.getBoundingClientRect(); box.set(el, { top: r.top + scrollY, left: r.left, h: r.height, w: r.width }); return box.get(el); };
  const near = (el, pad = 100) => { const b = box.get(el); return b.top - pad < y + vh && b.top + b.h + pad > y; };
  const glide = window.lenis ? 45 : 85;  // how softly scenes follow the finger
  const follow = (a, b, dt, tau = glide) => Math.abs(b - a) < .00005 ? b : a + (b - a) * (1 - Math.exp(-dt / tau));
  const ease = t => t * t * (3 - 2 * t);

  /* 1. A pen writes the logo, then scrolling flies through the letters */
  const veil = $('#veil'), under = $('.under'), photo = $('.slides img');
  const letters = all('#mark-ar path').map(p => new Path2D(p.getAttribute('d')));
  const [fx, fy] = veil.dataset.focus.split(',').map(Number), pen = window.PEN, NAVY = '#183861', IVORY = '#fffff7';
  const sheet = () => document.createElement('canvas');
  const word = sheet(), ink = sheet(), wet = sheet(), M = 24;  // margin around the calligraphy
  let clock = 0, node = 0, written = false, fly = 0, dirty = true, view = null, mx = 0, my = 0, ax = 0, ay = 0;
  const WRITE = 2900;
  const setStage = () => {
    const { g, w, h, d } = fit(veil), short = h < 480, wide = Math.min(w * .84, h * (short ? .72 : 1.02), 1040), s0 = wide / 985, top = h * (short ? .34 : w < 861 ? .43 : .4) - 201 * s0;
    view = { g, w, h, d, s0, top };
    under.style.top = `${top + 440 * s0}px`;
    for (const c of [word, ink, wet]) {
      c.width = Math.ceil((985 + M * 2) * s0 * d); c.height = Math.ceil((402 + M * 2) * s0 * d);
      c.getContext('2d').setTransform(s0 * d, 0, 0, s0 * d, (M - 240) * s0 * d, M * s0 * d);
    }
    const p = word.getContext('2d'); p.fillStyle = NAVY; letters.forEach(l => p.fill(l, 'evenodd'));
    node = 0; dirty = true;
  };
  const write = dt => {
    clock += dt / WRITE * 1000 * (fly > .004 ? 6 : 1);
    const now = 1000 * (1 - (1 - clamp(clock / 1000)) ** 1.35), k = ink.getContext('2d'), c = wet.getContext('2d');
    k.fillStyle = '#000'; k.beginPath();
    for (; node < pen.length && pen[node] <= now; node += 4) { k.moveTo(pen[node + 1] + pen[node + 3], pen[node + 2]); k.arc(pen[node + 1], pen[node + 2], pen[node + 3], 0, 6.3); }
    k.fill();
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'copy'; c.drawImage(word, 0, 0);
    c.globalCompositeOperation = 'destination-in'; c.drawImage(ink, 0, 0); c.restore();
    c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#b39152';  // fresh ink shines for a moment
    for (let i = node - 4; i >= 0 && now - pen[i] < 70; i -= 4) { c.globalAlpha = (1 - (now - pen[i]) / 70) * .5; c.beginPath(); c.arc(pen[i + 1], pen[i + 2], pen[i + 3], 0, 6.3); c.fill(); }
    c.restore();
    const { g, w, h, s0, top } = view;
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = IVORY; g.fillRect(0, 0, w, h);
    g.drawImage(wet, w / 2 - (492.5 + M) * s0, top - M * s0, (985 + M * 2) * s0, (402 + M * 2) * s0);
    if (clock > 1090) { written = true; dirty = true; }
  };
  const drawVeil = t => {
    const { g, w, h, s0, top } = view, out = ease(clamp((t - .6) / .12));
    veil.style.visibility = out >= 1 ? 'hidden' : 'visible';
    if (out >= 1) return;
    const k = clamp(t / .7), s = s0 * Math.exp(Math.log(90 / s0) * k ** 1.75), c = ease(clamp(k * 1.7));
    const px = mix(w / 2 + (fx - 732.5) * s0, w / 2, c), py = mix(top + fy * s0, h / 2, c);
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h);
    g.globalAlpha = 1 - out; g.fillStyle = IVORY; g.fillRect(0, 0, w, h);
    g.save(); g.translate(px, py); g.scale(s, s); g.translate(-fx, -fy);
    g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; letters.forEach(p => g.fill(p, 'evenodd'));
    const navy = 1 - ease(clamp((t - .02) / .2));  // navy ink clears into a window
    if (navy > 0) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = navy; g.fillStyle = NAVY; letters.forEach(p => g.fill(p, 'evenodd')); }
    g.restore();
  };

  // Dishes sit around the logo and pass the camera; herbs stream out of the letters
  const seat = phone.matches
    ? [[-.44, -.33, 1.25], [.45, -.3, 1.5], [.5, .36, 1.35], [.2, .55, 1.7], [-.4, .5, 1.45], [-.55, .26, 1.8]]
    : [[-.465, -.2, 1.25], [.465, -.2, 1.5], [.475, .27, 1.35], [.25, .51, 1.7], [-.26, .5, 1.45], [-.485, .25, 1.8]];
  const dishes = all('.dish-fly').map((el, i) => ({ el, at: seat[i], turn: i % 2 ? 1 : -1 }));
  const leaves = all('.leaf').map((el, i) => { const a = i * 2.4, r = .1 + (i * 37 % 10) / 55; return { el, x: Math.cos(a) * r, y: Math.sin(a) * r, d: 1 + (i * 53 % 10) / 12, spin: (i % 2 ? 1 : -1) * (160 + i * 23), size: .7 + (i * 29 % 10) / 14 }; });
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / vw - .5; my = e.clientY / vh - .5; } }, { passive: true });
  const show = (el, on) => { if (el.shown !== on) { el.shown = on; el.style.visibility = on ? 'visible' : 'hidden'; } };
  const passBy = (now, t) => {
    const { w, h } = view, q = ease(clamp(t / .62)) * .98;
    dishes.forEach(({ el, at: [x, yy, d], turn }, i) => {
      const z = 1 - q * d, on = z > .16;
      show(el, on); if (!on) return;
      const k = 1 / z, bob = Math.sin(now / 1500 + i * 1.7) * 7;
      el.style.transform = `translate3d(${(x * w + ax * -34 * d) * k}px, ${(yy * h + ay * -26 * d) * k + bob}px, 0) scale(${k}) rotate(${turn * (now / 260 + t * 130)}deg)`;
    });
    leaves.forEach(({ el, x, y: ly, d, spin, size }, i) => {
      const f = clamp((t - .05 - i * .008) / .5), z = 1.25 - f * d * 1.2, on = f > 0 && z > .1;
      show(el, on); if (!on) return;
      const k = size / z;
      el.style.opacity = Math.min(1, f * 7);
      el.style.transform = `translate3d(${x * w / z}px, ${ly * h / z}px, 0) scale(${k}) rotate(${f * spin}deg)`;
    });
  };
  const opening = (now, dt) => {
    if (!near(zoom, 0)) return;
    const b = box.get(zoom), was = fly;
    fly = follow(fly, clamp((y - b.top) / (b.h - view.h)), dt);
    ax = follow(ax, mx, dt, 260); ay = follow(ay, my, dt, 260);
    if (!written) write(dt); else if (dirty || fly !== was) { drawVeil(fly); dirty = false; }
    if (fly !== was || !under.set) { under.set = true; under.style.opacity = clamp(1 - fly * 9); under.style.transform = `translateY(${fly * 260}px)`; zoom.classList.toggle('inside', fly > .72); }
    if (fly < .7) passBy(now, fly); else if (dishes[0].el.shown) [...dishes, ...leaves].forEach(o => show(o.el, false));
    if (fly > 0) photo.style.transform = `translate3d(${ax * -18}px, ${ay * -14}px, 0) scale(${1.42 - ease(fly) * .36})`;
  };

  /* 2. Dish names race with the scroll */
  const rows = all('.rush div').map(el => ({ el, at: 0, half: 1 }));
  let speed = 0, oldY = scrollY;
  const race = dt => {
    speed = follow(speed, clamp((y - oldY) / Math.max(dt, 1), -5, 5), dt, 140); oldY = y;
    if (!near(rush)) return;
    rows.forEach((r, i) => {
      r.at = (r.at + dt * (.07 + Math.abs(speed) * .5)) % r.half;
      r.el.style.transform = `translate3d(${i ? r.at - r.half : -r.at}px, 0, 0) skewX(${clamp(speed * -4.5, -13, 13)}deg)`;
    });
  };

  /* Words light up as you read */
  const texts = all('.read').map(p => {
    const words = p.textContent.split(' ');
    p.innerHTML = '';
    p.append(...words.flatMap(w => { const s = document.createElement('span'); s.textContent = w; return [s, ' ']; }));
    return { p, spans: all('span', p), lit: 0 };
  });
  const read = () => texts.forEach(o => {
    if (!near(o.p)) return;
    const n = Math.ceil(clamp((y + vh * .92 - box.get(o.p).top) / (vh * .42)) * o.spans.length);
    if (n !== o.lit) { o.lit = n; o.spans.forEach((s, i) => s.classList.toggle('lit', i < n)); }
  });

  /* Photos drift inside their frames */
  const shots = all('.shot').map(el => ({ el, img: $$(el, 'img'), at: .5 }));
  const drift = dt => shots.forEach(s => {
    if (!near(s.el)) return;
    const b = box.get(s.el);
    s.at = follow(s.at, clamp((y + vh - b.top) / (vh + b.h)), dt, 110);
    s.img.style.transform = `translate3d(0, ${(s.at * -10.7).toFixed(3)}%, 0)`;
  });

  /* 3. The table: drag, flick or let it turn */
  const disc = $('.disc'), seats = all('.seat'), says = all('.say-one'), step = 360 / seats.length;
  let turn = 230, vel = 0, goal = 0, served = false, held = null, rested = performance.now(), on = -1;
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
    if (!near(susan)) { rested = now; return; }
    if (!served) {  // the table spins in and the dishes land on it
      if (y < box.get(susan).top - vh * .55) { disc.style.transform = `rotate(${turn}deg)`; return; }
      served = true; susan.classList.add('served');
    }
    if (!held) {
      if (now - rested > 4200) { goal -= step; rested = now; }
      vel += (goal - turn) * .000035 * dt - vel * .0085 * dt;
      turn += vel * dt;
    }
    disc.style.transform = `rotate(${turn.toFixed(3)}deg)`;
    const i = ((Math.round(-turn / step) % seats.length) + seats.length) % seats.length;
    if (i !== on) { on = i; seats.forEach((s, j) => s.classList.toggle('on', j === i)); says.forEach((s, j) => s.classList.toggle('on', j === i)); }
  };

  /* 4. Sideways ride: each dish holds for a moment, letters gather as it arrives */
  const track = $('.track'), bar = $('.top');
  const stops = all('.stop').map(el => {
    const chars = [];
    all('h3 span', el).forEach(s => {
      const text = s.textContent; s.textContent = '';
      for (const c of text) { const b = document.createElement('b'); b.textContent = c === ' ' ? '\u00a0' : c; s.append(b); chars.push(b); }
    });
    return { el, chars, scene: $$(el, '.scene'), last: 9 };
  });
  let seen = -1;
  const roll = dt => {
    const b = box.get(ride), here = near(ride, 0);
    bar.classList.toggle('tuck', y > b.top - 80 && y < b.top + b.h - vh * .5);
    if (!here) return;
    const goalX = clamp((y - b.top) / (b.h - vh)) * (stops.length - 1);
    const x = seen < 0 ? goalX : follow(seen, goalX, dt);
    if (x === seen) return;
    seen = x;
    const i = Math.floor(x), at = i + ease(clamp((x - i - .16) / .68));
    track.style.transform = `translate3d(${-at * vw}px, 0, 0)`;
    stops.forEach((s, n) => {
      const o = clamp(n - at, -1, 1);
      if (o === s.last) return;
      s.last = o;
      const mid = (s.chars.length - 1) / 2;
      s.chars.forEach((c, j) => { c.style.transform = o ? `translate3d(${o * (o > 0 ? j + 1 : s.chars.length - j) * vw * .045}px, ${Math.abs(o) * (j % 2 ? 1 : -1) * vh * .1}px, 0) rotate(${o * (j - mid) * 7}deg)` : 'none'; });
      s.scene.style.transform = `translate3d(${o * vw * -.18}px, 0, 0) rotate(${o * 22}deg) scale(${1 - Math.abs(o) * .3})`;
    });
  };

  /* Gallery: photos slide behind their frames, and the mouse can throw the row */
  const frames = all('figure', reel).map(el => ({ el, img: $$(el, 'img') }));
  let reelAt = reel.scrollLeft, tug = null, throwV = 0;
  reel.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') { tug = { x: e.clientX, at: performance.now() }; throwV = 0; reel.classList.add('drag'); reel.setPointerCapture(e.pointerId); e.preventDefault(); } });
  reel.addEventListener('pointermove', e => {
    if (!tug) return;
    const now = performance.now(), d = e.clientX - tug.x;
    reel.scrollLeft -= d; throwV = mix(throwV, -d / Math.max(now - tug.at, 1), .4); tug = { x: e.clientX, at: now };
  });
  const letGo = () => { tug = null; };
  ['pointerup', 'pointercancel'].forEach(n => reel.addEventListener(n, letGo));
  const slide = dt => {
    if (!near(reel)) return;
    if (!tug && reel.classList.contains('drag')) {
      reel.scrollLeft += throwV * dt; throwV *= Math.exp(-dt / 320);
      if (Math.abs(throwV) < .04) reel.classList.remove('drag');
    }
    reelAt = follow(reelAt, reel.scrollLeft, dt, 60);
    for (const f of frames) {
      const o = (f.mid - reelAt) / vw - .5;
      if (Math.abs(o) < 1.1) f.img.style.transform = `translate3d(${(o * -7).toFixed(3)}%, 0, 0) scale(1.15)`;
    }
  };

  /* 5. The globe turns to the chosen city */
  const R = Math.PI / 180;
  const unit = (lo, la) => [Math.cos(la * R) * Math.sin(lo * R), Math.sin(la * R), Math.cos(la * R) * Math.cos(lo * R)];
  const land = []; for (let i = 0; i < window.LAND.length; i += 2) land.push(unit(LAND[i], LAND[i + 1]));
  const towns = all('#cities a').map(a => { const [lo, la] = a.dataset.at.split(',').map(Number); return { a, lo, la, v: unit(lo, la) }; });
  let lo = -190, la = 40, aim = towns[0], grab = null, chosen = performance.now(), free = false;
  addEventListener('city', e => { aim = towns.find(t => t.a === e.detail) || aim; chosen = performance.now(); free = false; });
  const start = towns.find(t => t.a.getAttribute('aria-current')); if (start) aim = start;
  const project = (v, size, w, h) => {
    const a = -lo * R, b = la * R, x = v[0] * Math.cos(a) + v[2] * Math.sin(a), z1 = v[2] * Math.cos(a) - v[0] * Math.sin(a);
    return [w / 2 + x * size, h / 2 - (v[1] * Math.cos(b) - z1 * Math.sin(b)) * size, v[1] * Math.sin(b) + z1 * Math.cos(b)];
  };
  let spots = [];
  const spin = (now, dt) => {
    if (!near(globe, -80)) return;
    if (!grab && !free) {
      const k = 1 - Math.exp(-dt / 420);
      lo += (((aim.lo - lo + 540) % 360) - 180) * k; la += (clamp(aim.la - 6, -60, 60) - la) * k;
    }
    const { g, w, h } = fit(globe), size = Math.min(w, h) * .47;
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#183861'; g.beginPath(); g.arc(w / 2, h / 2, size, 0, 7); g.fill();
    g.strokeStyle = '#c9a26299'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#fffff7';
    const dot = size / 175;
    const rowsOf = [[], [], [], []];
    for (const v of land) { const p = project(v, size, w, h); if (p[2] > .02) rowsOf[Math.min(3, p[2] * 4 | 0)].push(p); }
    rowsOf.forEach((ps, i) => {
      g.globalAlpha = .28 + i * .21; g.beginPath();
      for (const [x, yy, z] of ps) g.rect(x - dot * z, yy - dot * z, dot * 2 * z, dot * 2 * z);
      g.fill();
    });
    g.globalAlpha = 1;
    const home = towns[0], since = now - chosen;
    if (aim !== home) {
      const n = 60, upto = clamp((since - 250) / 1100) * n, om = Math.acos(clamp(home.v[0] * aim.v[0] + home.v[1] * aim.v[1] + home.v[2] * aim.v[2], -1, 1)) || .001;
      g.strokeStyle = '#dcc48f'; g.lineWidth = 2; g.beginPath(); let pen = false;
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
      g.fillStyle = me ? '#fffff7' : '#d8b878'; g.beginPath(); g.arc(x, y, me ? 7 : 4, 0, 7); g.fill();
      if (me) {
        const k = (now % 1800) / 1800;
        g.strokeStyle = `rgba(255, 255, 247, ${1 - k})`; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 7 + k * 26, 0, 7); g.stroke();
        g.font = '500 16px Montserrat, Arial, sans-serif'; g.lineWidth = 5; g.lineJoin = 'round'; g.strokeStyle = '#183861'; g.fillStyle = '#fffff7';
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

  const measure = () => {
    vw = document.documentElement.clientWidth; vh = innerHeight;
    [zoom, rush, susan, ride, reel, globe, ...texts.map(o => o.p), ...shots.map(s => s.el)].forEach(spot);
    rows.forEach(r => { r.half = r.el.scrollWidth / 4; });
    frames.forEach(f => { f.mid = f.el.offsetLeft + f.el.offsetWidth / 2; });
    if (!view || veil.clientWidth !== view.w || veil.clientHeight !== view.h) setStage();
    seen = -1; stops.forEach(s => { s.last = 9; });
  };
  measure();
  let due = 0;
  new ResizeObserver(() => { clearTimeout(due); due = setTimeout(measure, 120); }).observe(document.body);
  addEventListener('resize', () => { clearTimeout(due); due = setTimeout(measure, 120); });
  document.fonts?.ready.then(measure);
  let then = performance.now();
  const loop = now => {
    const dt = clamp(now - then, 0, 48); then = now; y = scrollY;
    opening(now, dt); race(dt); read(); drift(dt); table(now, dt); roll(dt); slide(dt); spin(now, dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
