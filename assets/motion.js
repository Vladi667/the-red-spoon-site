// Scroll story. Pins are CSS sticky stages; GSAP only scrubs, so every move follows the reader's scroll and reverses with it.
// Without JavaScript or with reduced motion, the page is the plain layout from style.css.
(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const calm = !root.classList.contains('motion') || !window.gsap;
  if (window.gsap) gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText, Draggable, InertiaPlugin);
  spoons(); crave(); seat();
  if (!root.classList.contains('motion')) return;
  ScrollTrigger.config({ ignoreMobileResize: true });
  const scrub = (trigger, extra) => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger, start: 'top top', end: 'bottom bottom', scrub: 0.45, invalidateOnRefresh: true, ...extra } });

  // 1. The spoon comes forward until its red fills the room.
  const hero = $('.hero');
  if (hero) {
    const spoon = $('.spoon', hero), stage = $('.stage', hero), OX = 0.735, OY = 0.79; // a point inside the solid part of the bowl
    const words = SplitText.create('.hero h1', { type: 'words,chars' }), fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    gsap.from(words.chars, { yPercent: 70, rotation: 9, opacity: 0, duration: 0.8, stagger: 0.022, ease: 'back.out(1.6)' });
    gsap.from('.hero .in:not(h1)', { opacity: 0, duration: 0.5, delay: 0.35, stagger: 0.08, ease: 'power2.out' });
    // The spoon balances under the pointer, and the letters give way to it.
    if (fine) {
      const lay = $('.lay', hero), tip = gsap.quickTo(lay, 'rotation', { duration: 0.9, ease: 'power3' }), lift = gsap.quickTo(lay, 'y', { duration: 0.9, ease: 'power3' });
      const push = words.chars.map(c => ({ c, x: gsap.quickTo(c, 'x', { duration: 0.45, ease: 'power3' }), y: gsap.quickTo(c, 'y', { duration: 0.45, ease: 'power3' }) }));
      const spots = () => push.forEach(p => { const r = p.c.getBoundingClientRect(); p.cx = r.left + r.width / 2 - gsap.getProperty(p.c, 'x'); p.cy = r.top + r.height / 2 - gsap.getProperty(p.c, 'y'); });
      hero.addEventListener('pointerenter', spots); ScrollTrigger.addEventListener('scrollEnd', spots); setTimeout(spots, 1300);
      hero.addEventListener('pointermove', e => { tip((e.clientY / innerHeight - 0.5) * 5); lift((e.clientX / innerWidth - 0.5) * 26);
        push.forEach(p => { const dx = p.cx - e.clientX, dy = p.cy - e.clientY, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 190) ** 2 * 46; p.x(dx / d * f); p.y(dy / d * f); }); });
      hero.addEventListener('pointerleave', () => { tip(0); lift(0); push.forEach(p => { p.x(0); p.y(0); }); });
    }
    gsap.from($('.lay', hero), { xPercent: -60, opacity: 0, duration: 1.3, ease: 'expo.out' });
    const box = () => ({ w: spoon.clientWidth || spoon.getBoundingClientRect().width / (gsap.getProperty(spoon, 'scaleX') || 1), l: parseFloat(getComputedStyle(spoon).left), b: parseFloat(getComputedStyle(spoon).bottom) });
    const at = () => { const { w, l, b } = box(), h = w * 236 / 1260; return { x: l + w * OX, y: stage.clientHeight - b - h * (1 - OY), h }; };
    scrub(hero)
      .to('.hero .txt', { opacity: 0, yPercent: -26, scale: 0.94, duration: 0.34, ease: 'power1.in' }, 0)
      .to(spoon, { x: () => stage.clientWidth / 2 - at().x, y: () => stage.clientHeight / 2 - at().y, duration: 0.62, ease: 'power1.inOut' }, 0.04)
      .to(spoon, { scale: () => 5.2 * Math.hypot(stage.clientWidth, stage.clientHeight) / at().h, duration: 0.9, ease: 'expo.in', transformOrigin: `${OX * 100}% ${OY * 100}%`, force3D: false }, 0.04)
      .to('.hero .flood', { opacity: 1, duration: 0.08 }, 0.86)
      .to({}, { duration: 0.56 }, 0.94); // the evening slides in over this last part, red on red
  }

  // 2. One evening on one phone. The clock is the scrollbar.
  const eve = $('.evening');
  if (eve) {
    const beats = $$('.beats li', eve), shots = $$('.device .scr img', eve), clock = $('.clock', eve);
    const mins = beats.map(b => { const [h, m] = b.dataset.t.split(':'); return h * 60 + +m; }), now = { m: mins[0] };
    const show = () => { const m = Math.round(now.m); clock.textContent = `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
    gsap.set(shots.slice(1), { yPercent: 101 }); gsap.set(beats.slice(1), { opacity: 0, y: 60 });
    const tl = scrub(eve);
    beats.forEach((b, i) => {
      if (!i) return;
      const t = i - 0.5;
      tl.to(beats[i - 1], { opacity: 0, y: -60, duration: 0.2, ease: 'power1.in' }, t)
        .to(shots[i - 1], { scale: 0.92, opacity: 0.45, duration: 0.45, ease: 'power1.inOut' }, t)
        .to(shots[i], { yPercent: 0, duration: 0.45, ease: 'power2.inOut' }, t)
        .to(now, { m: mins[i], duration: 0.5, onUpdate: show }, t)
        .to(b, { opacity: 1, y: 0, duration: 0.22, ease: 'power1.out' }, t + 0.24);
    });
    tl.to({}, { duration: 0.55 });
    const all = tl.duration();
    tl.fromTo('.evening .tilt', { rotationY: -16, rotationX: 5 }, { rotationY: 14, rotationX: -3, duration: all }, 0)
      .to(eve, { backgroundColor: '#4A0613', duration: all * 0.35 }, all * 0.3).to(eve, { backgroundColor: '#171310', duration: all * 0.25 }, all * 0.65);
    // The visitor can also drive the evening: the four times, or a tap on the phone for the next moment.
    const times = $$('.times button', eve), jump = i => gsap.to(window, { duration: 1.1, ease: 'power2.inOut', scrollTo: { y: eve.getBoundingClientRect().top + scrollY + (eve.offsetHeight - innerHeight) * i / tl.duration(), autoKill: true } });
    const at = () => Math.min(beats.length - 1, Math.round(tl.time())), mark = () => times.forEach((b, i) => b.setAttribute('aria-current', i === at()));
    tl.eventCallback('onUpdate', mark); mark(); times.forEach((b, i) => b.addEventListener('click', () => jump(i)));
    $('.device', eve).addEventListener('click', () => { gsap.fromTo('.evening .lean', { scale: 0.965 }, { scale: 1, duration: 0.7, ease: 'elastic.out(1,.5)' }); jump(Math.min(beats.length - 1, at() + 1)); });
    // The phone leans towards the pointer; a spring-like follow that can be redirected at any time.
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      const rx = gsap.quickTo('.evening .lean', 'rotationX', { duration: 0.6, ease: 'power3' }), ry = gsap.quickTo('.evening .lean', 'rotationY', { duration: 0.6, ease: 'power3' });
      eve.addEventListener('pointermove', e => { rx((0.5 - e.clientY / innerHeight) * 10); ry((e.clientX / innerWidth - 0.5) * 14); });
      eve.addEventListener('pointerleave', () => { rx(0); ry(0); });
    }
  }

  // 3. A camera moving over the restaurant's screen. data-f = "x,y,width,height" of the area to show, in the 1280x800 screenshot.
  $$('.tour').forEach(tour => {
    const frame = $('.screen', tour), img = $('img', frame), caps = $$('.cap', tour), IW = 1280, IH = 800;
    const cam = f => { const [x, y, w, h] = f.split(',').map(Number), W = frame.clientWidth, H = frame.clientHeight, base = Math.max(W / IW, H / IH);
      const k = Math.max(Math.min(W / w, H / h), base), clamp = (v, view, full) => Math.min(0, Math.max(view - full, v)); return { x: clamp(W / 2 - x * k, W, IW * k), y: clamp(H / 2 - y * k, H, IH * k), k }; };
    const pose = i => ({ x: () => cam(caps[i].dataset.f).x, y: () => cam(caps[i].dataset.f).y, scale: () => cam(caps[i].dataset.f).k });
    gsap.set(img, { width: IW, height: IH, maxWidth: 'none', transformOrigin: '0 0', force3D: false });
    gsap.set(caps.slice(1), { opacity: 0, y: 40 });
    const tl = scrub(tour); tl.fromTo(img, pose(0), { ...pose(0), duration: 0.45 }, 0);
    caps.forEach((c, i) => { if (!i) return; const t = i - 0.55;
      tl.to(caps[i - 1], { opacity: 0, y: -40, duration: 0.18, ease: 'power1.in' }, t)
        .to(img, { ...pose(i), duration: 0.55, ease: 'power2.inOut' }, t).to(c, { opacity: 1, y: 0, duration: 0.2, ease: 'power1.out' }, t + 0.32); });
    tl.to({}, { duration: 0.4 });
  });

  // 4. Sentences light up as they are read.
  $$('.lines li').forEach(li => gsap.fromTo(li, { opacity: 0.16 }, { opacity: 1, ease: 'none', scrollTrigger: { trigger: li, start: 'top 82%', end: 'top 52%', scrub: 0.3 } }));
  // 5. Screens stand up from the table as they arrive.
  $$('.rise').forEach(e => gsap.fromTo(e, { rotationX: 34, scale: 0.86, transformPerspective: 1300, transformOrigin: '50% 100%' }, { rotationX: 0, scale: 1, ease: 'none', scrollTrigger: { trigger: e, start: 'top 98%', end: 'top 38%', scrub: 0.4 } }));
  // 6. Last course: the spoon is laid back down.
  if ($('.last')) gsap.fromTo('.last .spoon', { xPercent: -70, rotation: -8 }, { xPercent: 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: '.last', start: 'top 85%', end: 'bottom bottom', scrub: 0.5 } });

  // Toss a craving onto the plate: thrown with the hand's speed, it is served where it would have landed.
  function crave() {
    const box = $('.crave'); if (!box) return;
    const dish = $('.dish', box), rim = $('.rim', box), chips = $$('button', box), idle = $('.in0', box), card = $('.in1', box); let served;
    const serve = b => {
      if (served === b) return; const old = served; served = b;
      idle.hidden = true; card.hidden = false; $('.w', card).textContent = b.dataset.w; $('strong', card).textContent = b.dataset.n; $('.d', card).textContent = b.dataset.d;
      chips.forEach(c => c.setAttribute('aria-pressed', c === b)); if (calm) return;
      const p = dish.getBoundingClientRect(), r = b.getBoundingClientRect();
      gsap.to(b, { x: '+=' + (p.left + p.width / 2 - r.left - r.width / 2), y: '+=' + (p.top + p.height / 2 - r.top - r.height / 2), scale: 0.3, opacity: 0, duration: 0.32, ease: 'power2.in', overwrite: true });
      gsap.fromTo(rim, { scale: 0.93, rotation: -5 }, { scale: 1, rotation: 0, duration: 1.1, delay: 0.24, ease: 'elastic.out(1,.4)', overwrite: true });
      gsap.fromTo(card.children, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.45, delay: 0.26, stagger: 0.06, ease: 'power3.out', overwrite: true });
      if (old) gsap.to(old, { x: 0, y: 0, scale: 1, opacity: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.5)', overwrite: true });
    };
    chips.forEach(b => b.addEventListener('click', () => serve(b)));
    if (calm) return;
    const over = (b, x, y) => { const p = dish.getBoundingClientRect(), r = b.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 + x - p.left - p.width / 2, r.top + r.height / 2 + y - p.top - p.height / 2) < p.width / 2; };
    chips.forEach(b => Draggable.create(b, { type: 'x,y', inertia: true, bounds: box, edgeResistance: 0.7, minimumMovement: 6, zIndexBoost: true,
      onPress() { gsap.to(b, { scale: 1.08, duration: 0.15 }); }, onRelease() { if (served !== b) gsap.to(b, { scale: 1, duration: 0.4, ease: 'back.out(3)' }); },
      onDrag() { gsap.to(b, { rotation: gsap.utils.clamp(-16, 16, this.deltaX * 1.6), duration: 0.25 }); gsap.to(rim, { scale: over(b, 0, 0) ? 1.05 : 1, duration: 0.3 }); },
      onDragEnd() { gsap.to(b, { rotation: 0, duration: 0.6, ease: 'back.out(2)' }); gsap.to(rim, { scale: 1, duration: 0.3 }); if (over(b, 0, 0) || over(b, this.endX - this.x, this.endY - this.y)) serve(b); } }));
    gsap.from(chips, { y: -340, rotation: () => gsap.utils.random(-50, 50), opacity: 0, duration: 1.1, ease: 'bounce.out', stagger: 0.07, clearProps: 'opacity', scrollTrigger: { trigger: box, start: 'top 35%', once: true } });
    gsap.from(dish, { scale: 0.4, rotation: -120, ease: 'none', scrollTrigger: { trigger: box, start: 'top 95%', end: 'top 25%', scrub: 0.5 } });
  }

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

  // The spoon you can drag: how many meals until the restaurant treats you?
  function spoons() {
    const box = $('.play'); if (!box) return;
    const input = $('input', box), num = $('.num', box), fill = $('.full', box), say = $('.say', box), gifts = $$('.gifts li', box), max = +input.max;
    const state = { v: +input.value }, words = say.dataset;
    const draw = () => { const n = Math.round(state.v), pts = Math.round(50 + state.v * 70);
      fill.style.clipPath = `inset(-20% ${100 - state.v / max * 100}% -20% 0)`; num.textContent = pts;
      say.textContent = (n === 0 ? words.zero : n === 1 ? words.one : words.many).replace('#', n);
      gifts.forEach(g => { const had = g.classList.contains('got'), has = 50 + n * 70 >= +g.dataset.p; g.classList.toggle('got', has); if (has && !had && !calm) gsap.fromTo(g, { scale: 1.3 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1,.45)', overwrite: true }); }); input.setAttribute('aria-valuetext', `${say.textContent} ${50 + n * 70} ${words.unit}`); };
    const go = (v, d = 0.5) => { v = Math.max(0, Math.min(max, v)); if (calm) { state.v = v; input.value = v; return draw(); } gsap.to(state, { v, duration: d, ease: 'power3.out', overwrite: true, onUpdate() { input.value = state.v; draw(); } }); };
    input.addEventListener('input', () => { if (window.gsap) gsap.killTweensOf(state); state.v = +input.value; draw(); }); // 1:1 under the finger
    input.addEventListener('change', () => go(Math.round(state.v)));                                                  // settles on a whole meal
    input.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); go(Math.round(state.v) + d, 0.3); } });
    draw();
    if (!calm) { go(0, 0); ScrollTrigger.create({ trigger: box, start: 'top 60%', once: true, onEnter: () => { if (state.v === 0) go(3, 1.4); } }); }
  }
})();
