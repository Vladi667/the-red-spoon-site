// Sign-up windows. The buttons are plain mailto links; this turns them into a form. Sends to our server (data-api) or, while there is none, prepares the visitor's own e-mail.
document.querySelectorAll('[data-join]').forEach(a => {
  const box = document.getElementById('join-' + a.dataset.join); if (!box || !box.showModal) return;
  a.setAttribute('role', 'button'); a.setAttribute('aria-haspopup', 'dialog');
  const open = e => { e.preventDefault(); box.showModal(); }; a.addEventListener('click', open); a.addEventListener('keydown', e => { if (e.key === ' ') open(e); });
});
document.querySelectorAll('dialog.join').forEach(box => {
  const form = box.querySelector('form'), done = box.querySelector('.done'), state = box.querySelector('.state'), btn = form.querySelector('.btn'), d = form.dataset;
  box.querySelector('.shut').addEventListener('click', () => box.close());
  let down = false; box.addEventListener('pointerdown', e => { down = e.target === box; }); box.addEventListener('click', e => { if (e.target === box && down) box.close(); }); // a click beside the window closes it, a text selection that ends there does not
  form.addEventListener('input', () => { state.textContent = ''; });
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (btn.disabled) return;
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
