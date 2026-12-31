// Scroll story. Pins are CSS sticky stages; GSAP only scrubs, so every move follows the reader's scroll and reverses with it.
// Without JavaScript or with reduced motion, the page is the plain layout from style.css.
(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calm = !root.classList.contains('motion') || !window.gsap, small = matchMedia('(max-width:600px)');
  if (window.gsap) gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText, Draggable, InertiaPlugin);
  const night = { slot: 1170, moved() {} }; // the booked time, in minutes: the visitor's choice sets it, the evening's clock runs to it
  const skies = sky(); plates(); seat();
  if (!root.classList.contains('motion')) return;
  const warm = () => setTimeout(() => root.classList.add('warm'), 400); document.readyState === 'complete' || scrollY > innerHeight ? warm() : addEventListener('load', warm);
  ScrollTrigger.config({ ignoreMobileResize: true });
  // A mouse wheel moves in steps. Here each step pushes the page and it glides to rest, so every scene moves in one line. Touch keeps its own.
  const wheel = matchMedia('(hover:hover) and (pointer:fine)').matches, lag = wheel ? 0.18 : 0.4;
  if (wheel) {
    let goal = 0, at = 0, on = false; const top = () => document.documentElement.scrollHeight - innerHeight;
    addEventListener('wheel', e => { if ($('dialog[open]')) { if (!e.target.closest('dialog')) e.preventDefault(); return; } if (e.ctrlKey || e.shiftKey || e.defaultPrevented || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; e.preventDefault(); gsap.killTweensOf(window);
      if (!on) { goal = at = scrollY; on = true; } goal = gsap.utils.clamp(0, top(), goal + e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1)); }, { passive: false });
    // Anything else that moves the page (keys, scrollbar, a link) wins.
    gsap.ticker.add((t, dt) => { if (!on) return; if (Math.abs(scrollY - at) > 3) { on = false; return; } at += (goal - at) * (1 - Math.exp(-dt / 120)); if (Math.abs(goal - at) < 0.5) { at = goal; on = false; } scrollTo({ top: at, behavior: 'instant' }); }, false, true);
  }
  const scrub = (trigger, extra) => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger, start: 'top top', end: 'bottom bottom', scrub: lag, invalidateOnRefresh: true, ...extra } });

  // The scroll has weight: its speed bends the camera.
  let push = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { push = gsap.utils.clamp(-1, 1, s.getVelocity() / 4200); } });
  gsap.ticker.add((t, dt) => { push *= Math.exp(-dt / 130); if (skies.city) skies.city.rush = Math.abs(push) < 0.002 ? 0 : push; });

  // 1. The camera dives into the chosen restaurant's light until its red fills the room, and the app rises out of it.
  const hero = $('.hero'), eve = $('.evening');
  if (hero) {
    const c = skies.hero, stage = $('.stage', hero), words = SplitText.create('.hero h1', { type: 'words' });
    gsap.timeline({ defaults: { ease: 'expo.out' } }).from(words.words, { yPercent: 45, opacity: 0, duration: 1.1, stagger: 0.07 }, 0.1).from('.hero .in:not(h1)', { opacity: 0, duration: 0.8, stagger: 0.09, ease: 'power2.out' }, 0.45)
      .from(c, { open: 0, duration: 3.6, ease: 'power3.out' }, 0);
    scrub(hero).to('.hero .txt, .hero .note, .hero .shade, .hero .cue', { opacity: 0, duration: 0.2, ease: 'power1.in' }, 0).to('.hero .txt', { y: -70, duration: 0.2, ease: 'power1.in' }, 0).to('.pins', { autoAlpha: 0, duration: 0.08 }, 0)
      .to(c, { dive: 1, duration: 0.7, ease: 'none' }, 0.02)
      .fromTo('.arrive', { autoAlpha: 0, scale: 0.86 }, { autoAlpha: 1, scale: 0.97, duration: 0.12, ease: 'power1.out' }, 0.26).to('.arrive', { scale: 1.12, duration: 0.2 }, 0.38).to('.arrive', { autoAlpha: 0, duration: 0.1, ease: 'power1.in' }, 0.5) // the name of the place you are falling towards
      .fromTo('.hd .tilt', { y: () => stage.clientHeight, rotationY: 14, rotationX: 24, scale: 0.8 }, { y: 0, rotationY: -16, rotationX: 5, scale: 1, duration: 0.42, ease: 'power3.out' }, 0.5).to({}, { duration: 0.08 }, 0.92);
    $('.cue').addEventListener('click', e => { e.preventDefault(); gsap.to(window, { duration: 3.4, ease: 'sine.inOut', scrollTo: { y: eve.getBoundingClientRect().top + scrollY + 4, autoKill: true } }); }); // the dive, played as a film
    // Same phone, same place: the evening takes over at the exact pixel where the opening ends.
    const swap = () => { const on = eve.getBoundingClientRect().top <= 0.5; if (eve.classList.toggle('on', on) !== on) return; if (eve.getBoundingClientRect().bottom > 0) c.show($('.sky', on ? eve : hero)); }; addEventListener('scroll', swap, { passive: true }); addEventListener('resize', swap); swap();
    gsap.fromTo('.evening .beats, .evening .times', { opacity: 0 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: eve, start: 'top top', end: '+=22%', scrub: 0.3 } });
  }

  // 2. One evening on one phone. The clock is the scrollbar.
  if (eve) {
    const beats = $$('.beats li', eve), shots = $$('.device .scr img', eve), clock = $('.clock', eve), os = $('.scr .os b', eve), rail = $('.times', eve);
    const mins = beats.slice(0, 3).map(b => { const [h, m] = b.dataset.t.split(':'); return h * 60 + +m; }), now = { k: 0 }, stops = [0, 1, 2, 5.1], moments = [0, 1, 2, 3.1, 5.1];
    const show = night.moved = () => { const list = [...mins, night.slot, night.slot + 135], i = Math.min(3, Math.floor(now.k)), m = Math.round(list[i] + (list[i + 1] - list[i]) * (now.k - i)); clock.textContent = os.textContent = `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; };
    gsap.set(shots.slice(1), { yPercent: 101 }); gsap.set(beats.slice(1), { opacity: 0, y: 60 });
    const tl = scrub(eve);
    beats.forEach((b, i) => {
      if (!i) return;
      const t = stops[i] - 0.5, dine = i === 3;
      tl.to(beats[i - 1], { opacity: 0, y: -60, duration: 0.2, ease: 'power1.in' }, dine ? 2.4 : t)
        .to(shots[i - 1], { scale: 0.92, opacity: 0.45, duration: 0.45, ease: 'power1.inOut' }, t)
        .to(shots[i], { yPercent: 0, duration: 0.45, ease: 'power2.inOut' }, t)
        .to(now, { k: dine ? 4 : i, duration: dine ? 1.7 : 0.5, onUpdate: show }, dine ? 3.2 : t)
        .to(b, { opacity: 1, y: 0, duration: 0.22, ease: 'power1.out' }, t + 0.24);
    });
    tl.to(now, { k: 3, duration: 0.55, onUpdate: show }, 2.5); // to the table, at the booked time
    show();
    // Dinner: the photo in the phone grows until you are standing in the restaurant you booked, then goes back where it came from.
    const room = window.room = { k: 0, p: 0, px: 0, py: 0, x: 0, y: 0 }, cloth = $('.cloth'), pic = $('img', cloth), sup = $('.supper'), dev = $('.device', eve); let box = null;
    const frame = () => { const d = dev.getBoundingClientRect(), s = $('.stage', eve).getBoundingClientRect(), e = 10; box = { x: d.left - s.left + e, y: d.top - s.top + e + (d.height - 2 * e) * 0.081, w: d.width - 2 * e, h: (d.height - 2 * e) * 0.58, W: s.width, H: s.height }; enter(); };
    const enter = () => { if (!box) return; const k = room.k, q = 1 - k, { W, H } = box, x = box.x * q, y = box.y * q, w = box.w * q + W * k, h = box.h * q + H * k, r = 30 * q + 120 * Math.sin(Math.PI * k) * q; // rounder on its way, like a drop
      const s = Math.max(w / 1600, h / 1000) * (1 + k * (0.05 + 0.09 * room.p)); cloth.style.clipPath = `inset(${y.toFixed(1)}px ${(W - x - w).toFixed(1)}px ${(H - y - h).toFixed(1)}px ${x.toFixed(1)}px round ${r.toFixed(1)}px)`;
      pic.style.transform = `translate(${(x + w / 2 - 800 * s + room.x * W * 0.016 * k).toFixed(1)}px,${(y + h / 2 - 500 * s + room.y * H * 0.014 * k).toFixed(1)}px) scale(${s.toFixed(4)})`; sup.style.setProperty('--k', k.toFixed(3)); };
    frame(); ScrollTrigger.addEventListener('refresh', frame); addEventListener('resize', frame);
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) { const gx = gsap.quickTo(room, 'x', { duration: 1.1, ease: 'power3', onUpdate: () => room.k && enter() }), gy = gsap.quickTo(room, 'y', { duration: 1.1, ease: 'power3' }); addEventListener('pointermove', e => { gx((0.5 - e.clientX / innerWidth) * 2); gy((0.5 - e.clientY / innerHeight) * 2); }, { passive: true }); }
    tl.to('.supper', { autoAlpha: 1, duration: 0.05 }, 2.4).to(room, { k: 1, duration: 0.55, ease: 'power2.inOut', onUpdate: enter }, 2.42).to('.evening .cred', { autoAlpha: 0, duration: 0.2 }, 2.45).to('.evening .cred', { autoAlpha: 1, duration: 0.2 }, 4.75).to(room, { p: 1, duration: 1.6, onUpdate: enter }, 2.75)
      .fromTo('.say2:not(.late)', { opacity: 0, y: 70 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power1.out' }, 2.8).to('.say2:not(.late)', { opacity: 0, y: -60, duration: 0.2, ease: 'power1.in' }, 3.46).fromTo('.late', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.25, ease: 'power1.out' }, 3.64)
      .to('.late', { opacity: 0, y: -60, duration: 0.2, ease: 'power1.in' }, 4.12).to(room, { k: 0, duration: 0.42, ease: 'power2.inOut', onUpdate: enter }, 4.2).to('.supper', { autoAlpha: 0, duration: 0.05 }, 4.6);
    tl.to({}, { duration: 0.6 });
    const all = tl.duration();
    tl.fromTo('.evening .tilt', { rotationY: -16, rotationX: 5 }, { rotationY: 14, rotationX: -3, duration: all }, 0);
    tl.fromTo('.evening .scr', { '--g': 0 }, { '--g': 1, duration: all }, 0);
    if (skies.hero) tl.fromTo(skies.hero, { eve: 0 }, { eve: 1, duration: all }, 0);
    // The visitor can also drive the evening: the five moments, or a tap on the phone for the next moment.
    const plate = $('.plate', rail), run = $('.rule>i', rail); let was = [], W = 0, half = 0;
    const measure = () => { W = rail.clientWidth; half = clock.offsetWidth / 2; }; measure(); ScrollTrigger.addEventListener('refresh', measure);
    const times = $$('.times button', eve), jump = i => gsap.to(window, { duration: 1.1, ease: 'power2.inOut', scrollTo: { y: eve.getBoundingClientRect().top + scrollY + (eve.offsetHeight - innerHeight) * moments[i] / tl.duration(), autoKill: true } });
    const at = () => { const t = tl.time(); return t < 0.5 ? 0 : t < 1.5 ? 1 : t < 2.55 ? 2 : t < 4.55 ? 3 : 4; };
    const mark = () => { const p = Math.min(1, tl.time() / 5.1); const k = at(), q = moments.filter(m => p >= m / 5.1 - 0.004).length; plate.style.transform = `translateX(${(p * 100).toFixed(3)}%)`; run.style.transform = `scaleX(${p.toFixed(4)})`; clock.style.transform = `translateX(${(Math.max(half, Math.min(W - half, p * W)) - p * W - half).toFixed(1)}px)`; // only moves what is already drawn; at both ends the hour stays inside the page
      if (k !== was[0] || q !== was[1]) { was = [k, q]; times.forEach((b, i) => { b.setAttribute('aria-current', i === k); b.classList.toggle('past', i < q); }); } if (skies.hero) skies.hero.rest = room.k > 0.999; }; // the city rests while the room covers it
    tl.eventCallback('onUpdate', mark); mark(); times.forEach((b, i) => b.addEventListener('click', () => jump(i)));
    $('.device', eve).addEventListener('click', () => { gsap.fromTo('.evening .lean', { scale: 0.965 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1,.5)' }); jump(Math.min(times.length - 1, at() + 1)); });
    // Every phone leans towards the pointer, the opening's and the evening's alike.
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      const rx = gsap.quickTo('.lean', 'rotationX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo('.lean', 'rotationY', { duration: 0.6, ease: 'power3' }), gleam = gsap.quickTo('.glare', 'xPercent', { duration: 0.9, ease: 'power3' }), pan = gsap.quickTo(skies.hero, 'px', { duration: 1.2, ease: 'power3' }), tip = gsap.quickTo(skies.hero, 'py', { duration: 1.2, ease: 'power3' });
      addEventListener('pointermove', e => { rx((0.5 - e.clientY / innerHeight) * 10); ry((e.clientX / innerWidth - 0.5) * 16); gleam((0.5 - e.clientX / innerWidth) * 46); pan((0.5 - e.clientX / innerWidth) * 2); tip((0.5 - e.clientY / innerHeight) * 2); });
      document.addEventListener('pointerleave', () => { rx(0); ry(0); pan(0); tip(0); });
    }
  }

  // 3. A camera moving over the restaurant's screen. data-f = "x,y,width,height" of the area to show, in the 1280x800 screenshot; data-p = the same in the 393x2260 phone one.
  $$('.tour').forEach(tour => {
    const frame = $('.screen', tour), img = $('img', frame), caps = $$('.cap', tour); let IW, IH; // on a phone the picture is the app as a phone shows it
    const size = () => { [IW, IH] = small.matches ? [393, 2260] : [1280, 800]; gsap.set(img, { width: IW, height: IH, maxWidth: 'none', transformOrigin: '0 0', force3D: false }); }; size(); ScrollTrigger.addEventListener('refreshInit', size);
    const cam = i => { const f = caps[i].dataset[small.matches ? 'p' : 'f']; const [x, y, w, h] = f.split(',').map(Number), W = frame.clientWidth, H = frame.clientHeight, base = Math.max(W / IW, H / IH);
      const k = Math.max(Math.min(W / w, H / h), base), clamp = (v, view, full) => Math.min(0, Math.max(view - full, v)); return { x: clamp(W / 2 - x * k, W, IW * k), y: clamp(H / 2 - y * k, H, IH * k), k }; };
    const pose = i => ({ x: () => cam(i).x, y: () => cam(i).y, scale: () => cam(i).k });
    gsap.set(caps.slice(1), { opacity: 0, y: 40 });
    const tl = scrub(tour); tl.fromTo(img, pose(0), { ...pose(0), duration: 0.45 }, 0);
    caps.forEach((c, i) => { if (!i) return; const t = i - 0.55;
      tl.to(caps[i - 1], { opacity: 0, y: -40, duration: 0.18, ease: 'power1.in' }, t)
        .to(img, { ...pose(i), duration: 0.55, ease: 'power2.inOut' }, t).to(c, { opacity: 1, y: 0, duration: 0.2, ease: 'power1.out' }, t + 0.32); });
    tl.to({}, { duration: 0.4 });
  });

  // Headings rise line by line, once.
  const heads = $$('.play h2,.bits h2,.calc h2,.scene h2,.seat h2,.faq h2,.last h2').filter(h => !h.firstElementChild); // set before the triggers below are measured
  document.fonts.ready.then(() => heads.forEach(h => { if (h.getBoundingClientRect().top < innerHeight * 0.8) return; SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: s => gsap.from(s.lines, { yPercent: 112, duration: 1, stagger: 0.09, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 90%', once: true } }) }); }));
  $$('.start ol').forEach(e => gsap.fromTo(e, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: e, start: 'top 82%', end: 'bottom 62%', scrub: 0.4 } }));

  // 4. Sentences light up as they are read.
  $$('.lines li').forEach(li => gsap.fromTo(li, { opacity: 0.16 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: li, start: 'top 82%', end: 'top 52%', scrub: 0.3 } }));
  // 5. Screens stand up from the table as they arrive.
  $$('.rise').forEach(e => gsap.fromTo(e, { rotationX: 34, scale: 0.86, transformPerspective: 1300, transformOrigin: '50% 100%' }, { rotationX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: e, start: 'top 98%', end: 'top 38%', scrub: 0.4 } }));
  // 6. Last look: the camera pulls back until the whole city is lit.
  if (skies.last) gsap.fromTo(skies.last, { pull: 1 }, { pull: 0, immediateRender: false, ease: 'none', scrollTrigger: { trigger: '.last', start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });

  // Seat the waiting parties. A table that is too small sends them back.
  function seat() {
    const box = $('.seat'); if (!box) return;
    const tables = $$('.tb', box), groups = $$('.wait button', box), told = $('.told', box), again = $('.again', box), start = tables.map(t => [t.classList.contains('got'), $('span', t).textContent]);
    const home = b => calm || gsap.to(b, { x: 0, y: 0, duration: 0.7, ease: 'back.out(1.4)', overwrite: true });
    const place = (b, t) => {
      const k = +b.dataset.k, size = +t.dataset.k, taken = t.classList.contains('got');
      if (taken || size < k) { told.textContent = taken ? told.dataset.taken : told.dataset.small.replace('#', size); home(b); if (!calm) gsap.fromTo(t, { x: -9 }, { x: 0, duration: 0.7, ease: 'elastic.out(1.4,.25)' }); return; }
      if (!calm) { const p = t.getBoundingClientRect(), r = b.getBoundingClientRect(), x = r.left + r.width / 2 - p.left, y = r.top + r.height / 2 - p.top; gsap.fromTo($('i', t), { clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${p.width + p.height}px at ${x}px ${y}px)`, duration: 0.7, ease: 'power2.out', clearProps: 'clipPath' }); gsap.fromTo(t, { scale: 0.94 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1,.4)' }); }
      t.classList.add('got'); $('span', t).textContent = b.dataset.n; b.parentElement.style.visibility = 'hidden';
      const left = groups.filter(g => g.parentElement.style.visibility !== 'hidden'); told.textContent = left.length ? told.dataset.ok.replace('#', b.dataset.n) : told.dataset.all; again.hidden = left.length > 0;
      if (left.length) left[0].focus({ preventScroll: true }); else { again.focus({ preventScroll: true }); if (!calm) gsap.fromTo(tables, { y: 0 }, { y: -14, duration: 0.22, stagger: 0.05, yoyo: true, repeat: 1, ease: 'power2.out' }); }
    };
    const best = k => tables.filter(t => !t.classList.contains('got') && +t.dataset.k >= k).sort((a, b) => a.dataset.k - b.dataset.k)[0];
    groups.forEach(b => b.addEventListener('click', () => { const t = best(+b.dataset.k); if (t) place(b, t); else told.textContent = told.dataset.taken; }));
    again.addEventListener('click', () => { tables.forEach((t, i) => { t.classList.toggle('got', start[i][0]); $('span', t).textContent = start[i][1]; }); groups.forEach(b => { b.parentElement.style.visibility = ''; if (!calm) gsap.set(b, { x: 0, y: 0 }); }); again.hidden = true; told.textContent = ''; groups[0].focus({ preventScroll: true }); });
    if (calm) return;
    groups.forEach(b => Draggable.create(b, { type: 'x,y', bounds: box, edgeResistance: 0.7, minimumMovement: 6,
      onDrag() { tables.forEach(t => t.classList.toggle('near', this.hitTest(t, '45%'))); },
      onDragEnd() { const t = tables.find(t => this.hitTest(t, '45%')); tables.forEach(t => t.classList.remove('near')); t ? place(b, t) : home(b); } }));
    gsap.from(tables, { scale: 0, rotation: () => gsap.utils.random(-40, 40), ease: 'back.out(1.3)', stagger: 0.12, scrollTrigger: { trigger: '.room', start: 'top 92%', end: 'top 45%', scrub: 0.5 } });
  }

  // Take the city by the hand: drag sideways to turn it, let go and it carries on.
  function hold(c, stages) {
    const soft = a => 48 * Math.tanh(a / 48), hard = a => 48 * Math.atanh(Math.max(-0.98, Math.min(0.98, a / 48)));
    stages.forEach(s => { let id = null, x0 = 0, a0 = 0, vx = 0, lx = 0, lt = 0;
      s.addEventListener('pointerdown', e => { if (e.button || id !== null || e.target.closest('button,a,.tilt,input')) return; id = e.pointerId; x0 = lx = e.clientX; lt = e.timeStamp; a0 = hard(c.turn); vx = 0; });
      s.addEventListener('pointermove', e => { if (e.pointerId !== id) return; if (!s.classList.contains('held')) { if (Math.abs(e.clientX - x0) < 6) return; x0 = e.clientX; s.classList.add('held'); s.setPointerCapture(id); getSelection().removeAllRanges(); }
        vx = vx * 0.6 + (e.clientX - lx) / Math.max(1, e.timeStamp - lt) * 0.4; lx = e.clientX; lt = e.timeStamp; c.turn = soft(a0 - (e.clientX - x0) / innerWidth * 80); });
      const end = e => { if (e.pointerId !== id) return; id = null; if (!s.classList.contains('held')) return; s.classList.remove('held'); if (e.timeStamp - lt < 60) c.turn = soft(hard(c.turn) - vx * 160 / innerWidth * 80); };
      for (const n of ['pointerup', 'pointercancel', 'pointerleave']) s.addEventListener(n, end); });
  }

  // The city: choose a time and the restaurants with a table then stay lit. Choose a light and the scroll will dive into it.
  function sky() {
    const h = $('.hero .sky'), v = $('.evening .sky'), l = $('.last .sky'), base = $('script[src$="motion.js"]').src, pins = $$('.pins button'); if (!window.City || !(h || l)) return {};
    const SPOTS = [[46.2038, 6.1661], [46.1826, 6.1399], [46.2114, 6.1473], [46.1982, 6.1386], [46.2015, 6.1474], [46.2018, 6.1534], [46.2032, 6.1497], [46.1816, 6.144], [46.2244, 6.1425], [46.1967, 6.1417], [46.1999, 6.1456], [46.2265, 6.1398]];
    const c = City(h || l, { calm, base, end: l, host: seen => seen.has(l) ? l : !h || !(seen.has(h) || seen.has(v)) ? null : $('.evening').classList.contains('on') && !calm ? v : h, places: pins.length ? pins.map(b => ({ lng: +b.dataset.lng, lat: +b.dataset.lat })) : SPOTS.map(([lat, lng]) => ({ lat, lng })),
      view: (W, H, a) => a.host === l ? { still: 1, x: 150, y: -100, h: 60, d: W > H ? 3300 : 4300, az: -30, el: 7.5, fov: W > H ? 42 : 50, sy: W > H ? 0.27 : 0.2, sway: 7 } : W > H ? { x: -100, y: 100, h: 60, d: 4050, az: -11, el: 10.5, fov: 38, sx: 0.14, sy: H < 500 ? 0.09 : 0 } : { x: -120, y: 60, h: 0, d: 7700, az: -15, el: 16.5, fov: 38, sx: 0.025, sy: 0.32 + Math.max(0, 830 - H) * 0.00092 },
      onDraw: a => { if (a.host !== h) return; const s = $('.pins [aria-pressed=true] span'), top = (s ? s.offsetHeight : 0) + 116; /* no room above the light: the card hangs below it */ pins.forEach((b, i) => { const [x, y] = a.at(a.places[i]); b.style.transform = `translate(${x}px,${y}px)`; const l = x > innerWidth - 190, n = l ? Math.min(0, Math.round(innerWidth - 32 - x)) : 0; b.classList.toggle('left', l); if (b.n !== n) b.style.setProperty('--n', `${b.n = n}px`); // the card never leaves the window
         b.classList.toggle('right', x < 190); const under = innerWidth > 600 && y < top + (b.under ? 24 : 0); if (b.under !== under) b.classList.toggle('under', b.under = under); }); } });
    window.city = c;
    const out = { city: c, hero: h && c, last: l && c }; if (l && h) { c.watch(l); c.watch(v); }
    if (h && !calm) hold(c, [$('.hero .stage'), $('.evening .stage')]);
    if (h) {
      let chosen = false; // once a light is clicked, passing over another one no longer changes the choice
      const hours = $$('.hours button'), count = $('.count'), min = t => t.slice(0, 2) * 60 + +t.slice(3);
      const pick = i => { c.pick = c.places[i]; pins.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); follow(pins[i]); if (calm) c.draw(performance.now()); };
      const at = t => { let n = 0; c.hour = { '18:30': 0, '19:00': 0.4, '19:30': 0.72, '20:00': 0.88 }[t] ?? 1; hours.forEach(b => b.setAttribute('aria-pressed', b.textContent === t)); pins.forEach((b, i) => { const s = b.dataset.s.split(' ').find(x => min(x) >= min(t) && min(x) < min(t) + 30); c.places[i].on = s ? 1 : 0; b.disabled = !s; $('i', b).textContent = s || ''; if (s) n++; });
        count.textContent = count.dataset.t.replace('#', n).replace('%', t); if (!c.pick || !c.pick.on) pick(c.places[1].on ? 1 : c.places.findIndex(p => p.on)); else follow(pins[c.places.indexOf(c.pick)]); if (calm) c.draw(performance.now()); };
      hours.forEach(b => b.addEventListener('click', () => at(b.textContent))); pins.forEach((b, i) => { b.addEventListener('click', () => { chosen = true; pick(i); count.textContent = count.dataset.g.replace('#', () => $('strong', b).textContent).replace('%', $('i', b).textContent); }); b.addEventListener('pointerenter', e => e.pointerType === 'mouse' && !chosen && pick(i)); }); at('19:30');
    }
    return out;
  }

  // The choice follows the visitor: the phone, the booking, the dinner and the clock all show the restaurant and time picked in the city.
  function follow(b) {
    const slot = $('i', b).textContent, m = slot.slice(0, 2) * 60 + +slot.slice(3), e = m + 135, key = `${b.dataset.id}-${slot.replace(':', '')}`; if (!slot) return;
    const f = m - 120, ph = $('img', b); if (ph.dataset.src) { ph.src = ph.dataset.src; delete ph.dataset.src; }
    const says = { before: `${Math.floor(f / 60)}:${String(f % 60).padStart(2, '0')}`, name: $('strong', b).textContent, area: b.dataset.q, price: b.dataset.p, slot, end: `${Math.floor(e / 60) % 24}:${String(e % 60).padStart(2, '0')}` };
    $$('[data-c]').forEach(x => { if (x.textContent !== says[x.dataset.c]) x.textContent = says[x.dataset.c]; }); $$('[data-pick]').forEach(x => { x.dataset.book = b.dataset.id; x.dataset.slot = slot; x.href = b.dataset.u; }); night.slot = m; night.moved();
    if (follow.key === key) return; follow.key = key; clearTimeout(follow.t);
    // Three pictures per choice, fetched when the visitor settles on one and shown together once both are ready.
    follow.t = setTimeout(() => { const room = $('[data-room]'), big = room.getAttribute('src').replace(/\d+-l/, `${b.dataset.id}-l`); if (room.getAttribute('src') !== big) room.src = big; const all = $$('img[data-k]'), src = i => i.getAttribute('src').replace(/[^/]*?-\d{4}-/, `${key}-`); const need = [...new Set(all.map(src))].map(s => { const i = new Image(); i.src = s; return i.decode(); });
      Promise.all(need).then(() => { if (follow.key === key) all.forEach(i => { const s = src(i); if (i.getAttribute('src') !== s) i.src = s; }); }, () => { follow.key = ''; }); }, 180);
  }

  // A plate per meal: how many until the restaurant treats you?
  function plates() {
    const box = $('.play'); if (!box) return;
    const input = $('input', box), num = $('.num', box), fill = $('.full', box), pile = $$('.pile i', box), say = $('.say', box), gifts = $$('.gifts li', box), treats = $$('.treat', box), max = +input.max;
    const state = { v: +input.value }, words = say.dataset;
    const draw = () => { const n = Math.round(state.v), pts = Math.round(50 + state.v * 70);
      fill.style.transform = `scaleX(${state.v / max})`; pile.forEach((p, i) => { const f = Math.max(0, Math.min(1, state.v - i)); p.style.opacity = Math.min(1, f * 2.5); p.style.transform = `translate(${(i % 3 - 1) * 5}px,${-(1 - f) * 150}px) rotate(${(1 - f) * (i % 2 ? 14 : -14)}deg)`; }); num.textContent = pts;
      say.textContent = (n === 0 ? words.zero : n === 1 ? words.one : words.many).replace('#', n);
      treats.forEach(t => t.classList.toggle('got', 50 + n * 70 >= +t.dataset.p)); // the reward itself lands on the table
      gifts.forEach(g => { const had = g.classList.contains('got'), has = 50 + n * 70 >= +g.dataset.p; g.classList.toggle('got', has); if (has && !had && !calm) gsap.fromTo(g, { scale: 1.3 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1,.45)', overwrite: true }); }); input.setAttribute('aria-valuetext', `${say.textContent} ${50 + n * 70} ${words.unit}`); };
    const go = (v, d = 0.5) => { v = Math.max(0, Math.min(max, v)); if (calm) { state.v = v; input.value = v; return draw(); } gsap.to(state, { v, duration: d, ease: 'power3.out', overwrite: true, onUpdate() { input.value = state.v; draw(); } }); };
    input.addEventListener('input', () => { if (window.gsap) gsap.killTweensOf(state); state.v = +input.value; draw(); }); // 1:1 under the finger
    input.addEventListener('change', () => go(Math.round(state.v)));                                                  // settles on a whole meal
    $('.pile', box).addEventListener('click', () => go(state.v >= max ? 0 : Math.round(state.v) + 1));
    input.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); go(Math.round(state.v) + d, 0.3); } });
    draw();
    if (!calm) { go(0, 0); ScrollTrigger.create({ trigger: box, start: 'top 60%', once: true, onEnter: () => { if (state.v === 0) go(3, 1.4); } }); }
  }
})();
