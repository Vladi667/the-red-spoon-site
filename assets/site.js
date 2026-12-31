// The bar, the menu, and keeping your place when you change language.
(() => {
  const $$ = s => [...document.querySelectorAll(s)], cta = document.querySelector('.cta'), menu = document.getElementById('menu'), still = matchMedia('(prefers-reduced-motion:reduce)');
  // One red button at a time: the bar's own hides while the page shows one.
  const own = $$('main .acts .btn'), seen = new Set(); if (own.length) { cta.classList.add('off'); const io = new IntersectionObserver(es => { es.forEach(e => seen[e.isIntersecting ? 'add' : 'delete'](e.target)); cta.classList.toggle('off', seen.size > 0); }, { rootMargin: '-60px 0px 0px' }); own.forEach(b => io.observe(b)); }
  const close = () => menu.matches(':popover-open') && menu.hidePopover(); if (menu.showPopover) { menu.addEventListener('click', e => e.target.closest('a') && close()); matchMedia('(min-width:601px)').addEventListener('change', close); }
  // The bar gathers itself once you leave the top of the page.
  const pill = document.querySelector('.pill'), gather = () => pill.classList.toggle('slim', scrollY > innerHeight * 0.12); addEventListener('scroll', gather, { passive: true }); gather();
  // The logo on the page you are on goes back to the top instead of loading it again.
  $$('a[href]').forEach(a => { if (a.pathname === location.pathname && a.origin === location.origin && !a.hash && !a.closest('.lang')) a.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' }); }); });
  // Another language, same place, same restaurant. Kept in this tab only, and only for the jump.
  const KEY = 'place', spot = () => { const s = $$('main>*'), i = Math.max(0, s.findLastIndex(e => e.getBoundingClientRect().top <= 1)), r = s[i].getBoundingClientRect(); return [i, -r.top / r.height]; };
  $$('.lang a').forEach(a => a.addEventListener('click', () => { try { const p = document.querySelector('.pins [aria-pressed=true]'), h = document.querySelector('.hours [aria-pressed=true]'); sessionStorage.setItem(KEY, JSON.stringify({ to: a.pathname, at: spot(), pin: p && p.dataset.id, hour: h && h.textContent })); } catch {} }));
  addEventListener('load', () => { let k; try { k = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch {} if (!k || k.to !== location.pathname) return;
    const h = $$('.hours button').find(b => b.textContent === k.hour), p = document.querySelector(`.pins [data-id="${CSS.escape(k.pin || '')}"]`); if (h) h.click(); if (p && !p.disabled) p.click();
    const s = $$('main>*')[k.at[0]]; if (s && (k.at[0] || k.at[1] > 0.02)) { const r = s.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + r.height * k.at[1], behavior: 'instant' }); } });

  // Liquid glass. Over a dark picture the bar turns dark with white words, over paper it turns light.
  const plain = matchMedia('(prefers-reduced-transparency:reduce),(prefers-contrast:more)'), parts = $$('main>*,footer').map(e => [e, getComputedStyle(e).color.match(/\d+/g).slice(0, 3).every(v => v > 180)]);
  const shade = () => { const y = pill.getBoundingClientRect().top + pill.offsetHeight / 2, now = parts.findLast(([e]) => { const r = e.getBoundingClientRect(); return r.height && r.top <= y; }) || parts[0]; pill.classList.toggle('night', !plain.matches && !!(now && now[1])); };
  addEventListener('scroll', shade, { passive: true }); addEventListener('resize', shade); shade();
  // One drop of glass slides under the words. Its front edge is quicker than its back edge, so it stretches on the way and gathers on arrival.
  const wet = (host, pick) => { const d = document.createElement('i'), s = { l: 0, r: 0, a: 0, b: 0 }; let to = null, raf = 0, last = 0, shown = false; d.className = 'drop'; host.append(d); host.classList.add('wet');
    const paint = () => { const w = s.r - s.l, over = to ? Math.max(0, w / (to.r - to.l) - 1) : 0; d.style.width = `${w.toFixed(1)}px`; d.style.transform = `translateX(${s.l.toFixed(1)}px) scaleY(${(1 - Math.min(0.2, over * 0.16)).toFixed(3)})`; };
    const step = t => { let dt = Math.min(0.04, (t - last) / 1000); last = t; for (; dt > 0; dt -= 0.008) { const h = Math.min(dt, 0.008), right = to.l + to.r > s.l + s.r, kl = right ? 190 : 480, kr = right ? 480 : 190; s.a += ((to.l - s.l) * kl - s.a * 1.75 * Math.sqrt(kl)) * h; s.b += ((to.r - s.r) * kr - s.b * 1.75 * Math.sqrt(kr)) * h; s.l += s.a * h; s.r += s.b * h; }
      const done = Math.abs(to.l - s.l) + Math.abs(to.r - s.r) < 0.3 && Math.abs(s.a) + Math.abs(s.b) < 4; if (done) { s.l = to.l; s.r = to.r; s.a = s.b = 0; } paint(); raf = done ? 0 : requestAnimationFrame(step); };
    const go = now => { const e = pick(); d.classList.toggle('on', !!e); if (!e || !e.offsetWidth) { shown = false; return; } to = { l: e.offsetLeft, r: e.offsetLeft + e.offsetWidth }; if (now === true || !shown || still.matches) { cancelAnimationFrame(raf); raf = 0; Object.assign(s, to, { a: 0, b: 0 }); shown = true; paint(); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    new ResizeObserver(() => go(true)).observe(host); go(true); return go; };
  const nav = document.querySelector('.pill nav'), hours = document.querySelector('.hours');
  if (nav) { let over = null; const go = wet(nav, () => over); nav.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a && e.pointerType === 'mouse') { over = a; go(); } }); nav.addEventListener('pointerleave', () => { over = null; go(); }); }
  if (hours) { const go = wet(hours, () => hours.querySelector('[aria-pressed=true]')); new MutationObserver(go).observe(hours, { subtree: true, attributeFilter: ['aria-pressed'] });
    // Press and slide: the hour follows the finger.
    let held = false; hours.addEventListener('pointerdown', () => { held = true; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { held = false; });
    addEventListener('pointermove', e => { if (!held) return; const b = [...hours.querySelectorAll('button')].find(b => { const r = b.getBoundingClientRect(); return e.clientX >= r.left && e.clientX < r.right; }); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }); }
  // Light on the rim, and the bending edge.
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches; if (!fine || plain.matches) return; const panes = $$('.glass');
  if (!still.matches) addEventListener('pointermove', e => { for (const g of panes) { const r = g.getBoundingClientRect(); g.style.setProperty('--mx', `${Math.round(Math.max(-40, Math.min(r.width + 40, e.clientX - r.left)))}px`); } }, { passive: true });
  if (!navigator.userAgentData?.brands.some(b => b.brand === 'Chromium')) return; // others keep the frosted glass
  const NS = 'http://www.w3.org/2000/svg', make = (n, a, to) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); to.append(e); return e; }, svg = make('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute' }, document.body);
  // Red and green say how far each point looks towards the middle of the glass: nothing in the centre, most at the rim.
  const map = (w, h, at) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), m = x.createImageData(w, h), R = h / 2; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = at(i), dy = j + 0.5 - R, d = Math.hypot(dx, dy) || 1, t = Math.max(0, Math.min(1, (d / R - 0.45) / 0.55)), f = t * t * t, k = (j * w + i) * 4; m.data[k] = 128 - dx / d * f * 127; m.data[k + 1] = 128 - dy / d * f * 127; m.data[k + 2] = 128; m.data[k + 3] = 255; } x.putImageData(m, 0, 0); return c.toDataURL(); };
  panes.forEach((g, n) => { const f = make('filter', { id: `lens${n}`, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', x: 0, y: 0, 'color-interpolation-filters': 'sRGB' }, svg), im = ['l', 'm', 'r'].map(k => make('feImage', { result: k, preserveAspectRatio: 'none', y: 0 }, f)), me = make('feMerge', { result: 'map' }, f); for (const k of 'mlr') make('feMergeNode', { in: k }, me); const bend = make('feDisplacementMap', { in: 'SourceGraphic', in2: 'map', xChannelSelector: 'R', yChannelSelector: 'G' }, f); let H = 0;
    new ResizeObserver(() => { const w = g.offsetWidth, h = g.offsetHeight, r = Math.ceil(h / 2); if (!w || !h) return; f.setAttribute('width', w); f.setAttribute('height', h);
      if (h !== H) { H = h; const u = [map(h, h * 2, i => i - h), map(2, h * 2, () => 0), map(h, h * 2, i => i + 1)]; im.forEach((e, i) => { e.setAttribute('href', u[i]); e.setAttribute('height', h); }); bend.setAttribute('scale', h * 0.9); }
      [[0, r], [r - 1, w - 2 * r + 2], [w - r, r]].forEach(([x, k], i) => { im[i].setAttribute('x', x); im[i].setAttribute('width', k); }); }).observe(g);
    g.style.backdropFilter = `url(#lens${n}) blur(${g === pill ? 5 : 2}px) saturate(1.6)`; });
})();
