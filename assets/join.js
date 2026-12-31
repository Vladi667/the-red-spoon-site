// Sign-up windows. The buttons are plain mailto links; this turns them into a form. Sends to our server (data-api) or, while there is none, prepares the visitor's own e-mail.
document.querySelectorAll('[data-join]').forEach(a => {
  const box = document.getElementById('join-' + a.dataset.join); if (!box || !box.showModal) return;
  a.setAttribute('role', 'button'); a.setAttribute('aria-haspopup', 'dialog');
  // The window grows out of the button that opened it, and goes back into it.
  const from = () => { const r = a.getBoundingClientRect(), on = r.bottom > 0 && r.top < innerHeight; box.style.setProperty('--ox', on ? `${Math.round(r.left + r.width / 2 - innerWidth / 2)}px` : '0px'); box.style.setProperty('--oy', on ? `${Math.round(r.top + r.height / 2 - innerHeight / 2)}px` : '40px'); };
  const open = e => { e.preventDefault(); from(); box.showModal(); }; a.addEventListener('click', open); a.addEventListener('keydown', e => { if (e.key === ' ') open(e); });
});
document.querySelectorAll('dialog.join:not(.book)').forEach(box => {
  const form = box.querySelector('form'), done = box.querySelector('.done'), state = box.querySelector('.state'), btn = form.querySelector('.btn'), d = form.dataset;
  box.querySelector('.shut').addEventListener('click', () => box.close());
  let down = false; box.addEventListener('pointerdown', e => { down = e.target === box; }); box.addEventListener('click', e => { if (e.target === box && down) box.close(); }); // a click beside the window closes it, a text selection that ends there does not
  // Each field answers for itself, when you leave it and not while you type.
  form.noValidate = true; const fields = [...form.querySelectorAll('label input')];
  const say = (i, t) => { let n = i.parentElement.querySelector('.hint'); if (!n) { n = document.createElement('small'); n.className = 'hint'; n.id = `${box.id}-${i.name}`; i.after(n); i.setAttribute('aria-describedby', n.id); } n.textContent = t; if (t) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); };
  const test = i => { const t = i.validity.valueMissing || (i.required && !i.value.trim()) ? d.empty : i.validity.valid ? '' : d.email; say(i, t); return !t; };
  fields.forEach(i => { i.addEventListener('blur', () => { if (i.value) test(i); }); i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') && i.validity.valid) say(i, ''); }); });
  form.addEventListener('input', () => { state.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (btn.disabled) return; const wrong = fields.filter(i => !test(i)); if (wrong.length) { wrong[0].focus(); return; }
    const v = Object.fromEntries(new FormData(form));
    if (!d.api) {
      const lines = [...form.querySelectorAll('label')].map(l => `${l.firstChild.textContent} : ${l.querySelector('input').value}`).join('\n');
      const to = document.querySelector(`[data-join="${d.kind}"]`).href.split('?')[0]; state.textContent = d.ready;
      location.href = `${to}?subject=${encodeURIComponent(form.querySelector('h2').textContent)}&body=${encodeURIComponent(lines + '\n')}`; return;
    }
    btn.disabled = true; state.textContent = '';
    try {
      const r = await fetch(d.api.replace(/\/+$/, '') + '/api/v1/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...v, kind: d.kind, lang: d.lang }), signal: AbortSignal.timeout(12000) });
      if (r.ok) { form.hidden = true; done.hidden = false; done.focus(); } else state.textContent = r.status === 400 ? d.check : d.fail;
    } catch { state.textContent = d.fail; }
    btn.disabled = false;
  });
});
