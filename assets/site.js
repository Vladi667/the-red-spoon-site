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
})();
