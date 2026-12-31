// The small live scenes: the waitlist, the greeting, the reminder, the empty-chairs sum, the price of a reward. They work the same with reduced motion, only quieter.
(() => {
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // A scene starts when it is really on screen.
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.45 }); $$('.bit,.side').forEach(e => io.observe(e));

  const ticket = $('.ticket');
  if (ticket) {
    const btn = $('.btn', ticket), tell = $('.tell', ticket), tag = $('.gone small', ticket), off = tag.textContent, first = tell.textContent, d = tell.dataset; let t;
    btn.addEventListener('click', () => { clearTimeout(t); const s = +ticket.dataset.step;
      if (s === 2) { ticket.dataset.step = 0; tag.textContent = off; tell.textContent = first; btn.textContent = d.first; return; }
      if (s === 1) return; ticket.dataset.step = 1; tag.textContent = tag.dataset.on; btn.setAttribute('aria-disabled', 'true'); btn.textContent = `${d.wait}.`; tell.textContent = '';
      t = setTimeout(() => { ticket.dataset.step = 2; btn.removeAttribute('aria-disabled'); btn.textContent = d.again; tell.textContent = `${d.free}. ${d.yours}`; }, 2300); });
  }

  const greet = $('.greet');
  if (greet) $$('.hello button').forEach(b => b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') === 'true') return; $$('.hello button').forEach(x => x.setAttribute('aria-pressed', x === b)); greet.lang = b.dataset.l; greet.textContent = b.dataset.say;
    if (!still) greet.animate([{ opacity: 0, transform: 'translateY(.35em)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.9,.25,1)' }); }));

  $$('.reward').forEach(r => { const out = $('output', r), [less, more] = $$('button', r); r.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const v = Math.max(50, Math.min(950, +out.textContent + +b.dataset.d)); out.textContent = v; less.disabled = v <= 50; more.disabled = v >= 950;
    if (!still) out.animate([{ transform: `translateY(${b.dataset.d > 0 ? '' : '-'}.3em)`, opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.25,1)' }); }); });

  // Empty chairs: seats × bill × evenings × 52 ÷ 12, rounded to the hundred. Every empty seat is an empty chair in the drawing.
  const calc = $('.calc');
  if (calc) {
    const ins = $$('input', calc), big = $('.big b', calc), part = $('.part i', calc), f = new Intl.NumberFormat(big.dataset.loc), chairs = $$('circle', calc), order = chairs.map((_, i) => i * 17 % chairs.length); let shown = 0, goal = 0, raf = 0, was = 0;
    const text = () => { big.textContent = f.format(Math.round(shown / 100) * 100); part.textContent = f.format(Math.round(shown / 400) * 100); };
    const tick = now => { shown += (goal - shown) * (1 - Math.exp(-Math.min(100, now - was) / 70)); was = now; if (Math.abs(goal - shown) < 20) { shown = goal; raf = 0; text(); return; } text(); raf = requestAnimationFrame(tick); };
    const run = () => { const [s, b, n] = ins.map(i => +i.value); goal = s * b * n * 52 / 12; chairs.forEach((c, i) => c.classList.toggle('free', order[i] < s));
      ins.forEach(i => { i.style.setProperty('--v', ((i.value - i.min) / (i.max - i.min)).toFixed(4)); const o = i.parentElement.querySelector('output'); o.textContent = o.dataset.u + i.value; });
      if (still || !shown) { shown = goal; text(); } else if (!raf) { was = performance.now(); raf = requestAnimationFrame(tick); } };
    calc.addEventListener('input', run); run();
  }
  // The other restaurants' photos, once everything that matters has arrived.
  addEventListener('load', () => setTimeout(() => $$('.pins img[data-src]').forEach(i => { i.src = i.dataset.src; delete i.dataset.src; }), 3500));
})();
