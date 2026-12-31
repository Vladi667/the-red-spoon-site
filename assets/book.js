// Booking a table on the website. With a server address (data.api) it uses the same booking system as the app; without one everything stays in this browser, as a demonstration.
// Each booking gets its own random key. The key is what allows a change or a cancellation, so it only travels in the part of a link that is never sent to a web server (#…).
(() => {
  const D = JSON.parse(document.getElementById('book-data').textContent), W = D.t, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], place = id => D.places.find(r => r.id === +id);
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; }, btn = (cls, txt, f) => { const b = el('button', cls, txt); b.type = 'button'; b.addEventListener('click', f); return b; };
  const OFF = 'Annulée', ON = 'Confirmée', WAIT = 'Liste d’attente';

  // The preview lives in a sub-folder: every address starts from where this file is.
  const ROOT = new URL(document.currentScript.src).pathname.replace(/\/assets\/book\.js$/, ''); D.mine = ROOT + D.mine; D.places.forEach(r => { r.url = ROOT + r.url; });

  // ---- time, always Geneva's
  const zone = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Zurich', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const geneva = (t = Date.now()) => { const p = Object.fromEntries(zone.formatToParts(t).map(x => [x.type, x.value])); return { date: `${p.year}-${p.month}-${p.day}`, min: p.hour * 60 + +p.minute }; };
  const min = s => s.slice(0, 2) * 60 + +s.slice(3), clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, plus = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
  const instant = (d, s) => { const goal = Date.parse(`${d}T${s}:00Z`); let t = goal; for (let i = 0; i < 2; i++) { const g = geneva(t); t += goal - (Date.parse(g.date) + g.min * 6e4); } return t; };
  const fmt = (d, o) => new Intl.DateTimeFormat(D.loc, { timeZone: 'UTC', ...o }).format(Date.parse(d));
  const dayName = (d, long) => { const t = geneva().date; return d === t ? W.tonight : d === plus(t, 1) ? W.tomorrow : fmt(d, long ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'short', day: 'numeric', month: 'short' }); };
  const people = n => (n === 1 ? W.one : W.many.replace('#', n)), low = s => (D.lang === 'de' ? s : s === W.tonight || s === W.tomorrow ? s.toLowerCase() : s);
  const LAST = 90; // days ahead
  const half = s => { const m = min(s); return clock(m - m % 30); };
  // Same rule as server/src/slots.ts for the opening hours.
  const times = (r, d) => { const o = r.opening; let l = r.slots; if (o) l = o.closures.some(c => c.from <= d && d <= c.to) ? [] : [...new Set((o.hours[(new Date(d).getUTCDay() + 6) % 7] || []).flatMap(([a, b]) => { const x = []; for (let m = min(a); m <= min(b) - o.lastBefore && m < 1440; m += o.every) x.push(clock(m)); return x; }))].sort(); const g = geneva(); return d > g.date ? l : d < g.date ? [] : l.filter(s => min(s) >= g.min + 15); };

  // ---- this browser's memory
  const KEY = 'bookings', WHO = 'guest'; let shelf = []; const load = () => { try { shelf = JSON.parse(localStorage.getItem(KEY)) || []; } catch {} return shelf; }, save = () => { try { localStorage.setItem(KEY, JSON.stringify(shelf)); } catch {} };
  const keep = row => { load(); const i = shelf.findIndex(x => x.doc.id === row.doc.id); if (i < 0) shelf.unshift(row); else shelf[i] = row; save(); };
  const rand = (n, set = 'abcdefghijkmnpqrstuvwxyz23456789') => [...crypto.getRandomValues(new Uint8Array(n))].map(x => set[x % set.length]).join('');

  // ---- the server
  class Refused extends Error { constructor(status, body) { super(status); this.status = status; this.body = body || {}; } }
  const call = async (method, path, key, body) => { const r = await fetch(D.api + '/api/v1' + path, { method, headers: { ...(key ? { 'X-Device': key } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(12000) }); if (!r.ok) throw new Refused(r.status, await r.json().catch(() => null)); return r.status === 204 ? null : r.json(); };
  const seats = async (id, d) => (D.api ? call('GET', `/public/restaurants/${id}/availability?date=${d}`) : null);
  const room = (s, slot) => (s ? s.left[half(slot)] ?? s.cap : 99);
  /** The restaurant may have cancelled, or confirmed someone on the waitlist: its word counts before we write anything. */
  const fresh = async row => { if (!D.api) return row; const { bookings } = await call('GET', '/bookings', row.key), b = bookings.find(x => x.booking.id === row.doc.id && !x.deleted); if (!b) return null; row.doc = b.booking; return row; };
  const put = async row => { if (D.api) await call('PUT', `/bookings/${row.doc.id}`, row.key, row.doc); keep(row); };

  // ---- party, day, time
  const start = r => { const t = geneva().date; let d = t; for (let i = 0; i < 14 && !times(r, d).length; i++) d = plus(t, i + 1); return times(r, d).length ? d : t; };
  function Picker(root, onPick) {
    const out = $('output', root), days = $('.days', root), list = $('.slots', root), state = $('.state', root), [less, more] = $$('.party button', root), s = { r: null, date: '', n: 2, slot: '', own: null }; let turn = 0, known = null;
    const draw = () => {
      if (api.moved) api.moved(); out.textContent = s.n; less.disabled = s.n <= 1; more.disabled = s.n >= s.r.max; const t = geneva().date, all = [...Array(14)].map((_, i) => plus(t, i)), odd = !all.includes(s.date);
      days.replaceChildren(...all.map(d => { const b = btn('', dayName(d), () => { s.date = d; s.slot = ''; draw(); ask(); }); b.setAttribute('aria-pressed', d === s.date); return b; }));
      const o = el('label', odd ? 'on' : '', odd ? dayName(s.date) : W.other), i = el('input'); i.type = 'date'; i.min = t; i.max = plus(t, LAST); i.value = s.date; i.setAttribute('aria-label', W.other); i.addEventListener('click', () => { try { i.showPicker(); } catch {} }); i.addEventListener('change', () => { if (!i.value || !i.validity.valid) return; s.date = i.value; s.slot = ''; draw(); ask(); }); o.append(i); days.append(o);
      const l = times(s.r, s.date); if (!l.length) { list.replaceChildren(el('p', '', W.closed)); return; }
      list.replaceChildren(...l.map(x => { const mine = s.own && s.own.date === s.date && half(s.own.slot) === half(x) ? s.own.partySize : 0, full = room(known, x) + mine < s.n, b = btn(full ? 'gone' : '', x, () => { s.slot = x; $$('button', list).forEach(k => k.setAttribute('aria-pressed', k === b)); state.textContent = ''; onPick(s, full); }); if (full) { b.append(el('small', '', W.wait)); if (s.own) b.disabled = true; } b.setAttribute('aria-pressed', x === s.slot); return b; }));
    };
    const ask = async () => { const me = ++turn; known = null; if (!D.api) return; list.setAttribute('aria-busy', 'true'); try { const k = await seats(s.r.id, s.date); if (me === turn) { known = k; draw(); } } catch { /* unknown for now: the server checks again when booking */ } if (me === turn) list.removeAttribute('aria-busy'); };
    root.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (!b) return; s.n = Math.max(1, Math.min(s.r.max, s.n + +b.dataset.n)); state.textContent = s.n === s.r.max ? W.max.replace('#', s.r.max) : ''; draw(); });
    const api = { s, set(o) { Object.assign(s, { slot: '', own: null }, o); s.n = Math.min(s.n, s.r.max); if (!s.date) s.date = start(s.r); state.textContent = o.say || ''; draw(); const on = $('[aria-pressed=true]', days); if (on) days.scrollLeft = Math.max(0, on.offsetLeft - 60); return ask(); }, full: x => room(known, x) < s.n };
    return api;
  }

  // ---- the window
  const box = $('#book'), one = $('.one', box), two = $('.two', box), ok = $('.ok', box), send = $('.btn', two), wrong = $('.state', two), fix = $('.change', box); let now = null, last = null, busy = false;
  const step = k => { [one, two, ok].forEach(x => { x.hidden = x !== k; }); box.scrollTop = 0; box.dataset.at = k === ok ? 'ok' : ''; };
  const pick = Picker($('.picker', one), (s, full) => { if (s.own) pick.moved(); else form(full); }); pick.moved = () => { const s = pick.s, o = s.own; fix.disabled = false; fix.hidden = !(o && s.slot && (s.slot !== o.slot || s.date !== o.date || s.n !== o.partySize)); };
  const form = full => { const s = pick.s; now = { ...(now || {}), wait: full }; $('.back b', two).textContent = `${dayName(s.date, 1)}, ${s.slot}, ${people(s.n)}`; send.textContent = full ? W.join : W.book.replace('%', s.slot); wrong.textContent = ''; step(two); if (matchMedia('(hover:hover)').matches) { const f = $$('input', two).find(i => !i.value); (f || send).focus({ preventScroll: true }); } };
  const head = r => { $('.head img', box).src = `${ROOT}/assets/app/p/${r.id}.webp`; $('#book-t').textContent = r.name; $('.head p', box).textContent = `${r.cuisine}, ${r.area}`; };
  async function open(o, from) {
    const r = o.r; if (now && now.r !== r.id) now = null; head(r); fix.hidden = true; if (!box.open) { const b = from && from.getBoundingClientRect(); box.style.setProperty('--ox', b ? `${Math.round(b.left + b.width / 2 - innerWidth / 2)}px` : '0px'); box.style.setProperty('--oy', b ? `${Math.round(b.top + b.height / 2 - innerHeight / 2)}px` : '40px'); }
    try { const g = JSON.parse(localStorage.getItem(WHO)); if (g) for (const k in g) if (two.elements[k] && !two.elements[k].value) two.elements[k].value = g[k]; } catch {}
    step(one); if (!box.open) box.showModal(); const known = pick.set({ r, date: o.date || '', n: o.n || pick.s.n, own: o.own || null, slot: o.own ? o.own.slot : '' });
    // A time chosen before opening goes straight to the name, once the seats are known.
    if (o.slot && !o.own) { if (times(r, pick.s.date).includes(o.slot)) { await known; if (box.open && two.hidden && pick.s.r === r && !pick.s.slot) { pick.s.slot = o.slot; form(pick.full(o.slot)); } } }
  }
  $('.shut', box).addEventListener('click', () => box.close()); let down = false; box.addEventListener('pointerdown', e => { down = e.target === box; }); box.addEventListener('click', e => { if (e.target === box && down) box.close(); });
  box.addEventListener('close', () => { const t = last; last = null; if (t && $('.mine2')) show(); });
  $('.back', two).addEventListener('click', () => { step(one); pick.set({ ...pick.s, slot: pick.s.slot }); });
  const fields = $$('input[required]', two), digits = v => v.replace(/\D/g, '').length;
  const say = (i, t) => { let n = i.parentElement.querySelector('.hint'); if (!n) { n = el('small', 'hint'); n.id = `book-${i.name}`; i.after(n); i.setAttribute('aria-describedby', n.id); } n.textContent = t; if (t) i.setAttribute('aria-invalid', 'true'); else i.removeAttribute('aria-invalid'); };
  const why = i => (!i.value.trim() ? W.empty : i.name === 'email' && !/^\S+@\S+\.\S{2,}$/.test(i.value.trim()) ? W.email : i.name === 'phone' && (digits(i.value) < 9 || digits(i.value) > 15) ? W.phone : ''), test = i => { const t = why(i); say(i, t); return !t; };
  fields.forEach(i => { i.addEventListener('blur', () => { if (i.value) test(i); }); i.addEventListener('input', () => { if (i.getAttribute('aria-invalid') && !why(i)) say(i, ''); }); });
  const done = (row, word) => { const b = row.doc, r = place(b.restaurantId), w = b.status === WAIT; last = row; $('.yes', ok).textContent = word; $('strong', ok).textContent = b.slot; $('.sum2', ok).textContent = `${(w ? W.told : W.waits).replace('%', r.name)}, ${low(dayName(b.date, 1))}, ${people(b.partySize)}.`; $('.ref', ok).textContent = `${W.ref} ${b.reference}`; $('.cal', ok).hidden = w; step(ok); ok.focus({ preventScroll: true }); };
  const refused = (e, s) => { if (e.status === 409 && !e.body.closed) { pick.set({ ...s, slot: '', say: W.left.replace('%', s.slot) }); step(one); return ''; } return e.status === 409 ? W.shut : W.off; };
  two.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return; const bad = fields.filter(i => !test(i)); if (bad.length) { bad[0].focus(); return; }
    const s = { ...pick.s }, v = Object.fromEntries([...new FormData(two)].map(([k, x]) => [k, x.trim()])), { request, ...guest } = v;
    // The same key and number until it goes through: trying again after a lost connection can never book twice.
    if (!now.key) Object.assign(now, { r: s.r.id, key: 'w-' + rand(32), id: 'w' + rand(20), ref: `TRS-${geneva().date.slice(0, 4)}-${rand(8, 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789')}` });
    const row = { key: now.key, doc: { id: now.id, restaurantId: s.r.id, slot: s.slot, partySize: s.n, reference: now.ref, status: now.wait ? WAIT : ON, kind: 'upcoming', date: s.date, dateLabel: fmt(s.date, { day: 'numeric', month: 'long' }), guest, lang: D.lang, ...(request ? { request } : {}) } };
    busy = true; send.disabled = true; wrong.textContent = '';
    try { await put(row); try { localStorage.setItem(WHO, JSON.stringify(guest)); } catch {} two.elements.request.value = ''; done(row, now.wait ? W.waiting : W.done); now = null; } catch (x) { const m = refused(x, s); if (m) wrong.textContent = m; }
    busy = false; send.disabled = false;
  });
  fix.addEventListener('click', async () => { if (busy) return; const s = { ...pick.s }, row = s.row; busy = true; fix.disabled = true; const state = $('.state', one); state.textContent = '';
    try { const f = await fresh(row); if (!f || f.doc.status === OFF) { box.close(); await show(); busy = false; return; }
      const was = f.doc; row.doc = { ...was, slot: s.slot, date: s.date, partySize: s.n, dateLabel: fmt(s.date, { day: 'numeric', month: 'long' }) }; try { await put(row); } catch (x) { row.doc = was; throw x; } done(row, W.changed); }
    catch (x) { const m = refused(x, s); if (m) state.textContent = m === W.off ? W.failed : m; fix.disabled = false; }
    busy = false; });

  // ---- calendar file, made here
  const calendar = b => { const r = place(b.restaurantId), z = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, ''), t = instant(b.date, b.slot), x = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\n/g, '\\n');
    const f = new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//The Red Spoon//Web//FR', 'BEGIN:VEVENT', `UID:${b.id}@theredspoon`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(t)}`, `DTEND:${z(t + 72e5)}`, `SUMMARY:${x(`${r.name}, ${people(b.partySize)}`)}`, `LOCATION:${x(r.where)}`, `DESCRIPTION:${x(`${W.ref} ${b.reference}`)}`, 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar' });
    const a = el('a'); a.href = URL.createObjectURL(f); a.download = `${b.reference}.ics`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  $('.cal', ok).addEventListener('click', () => last && calendar(last.doc));
  $('.quiet', ok).addEventListener('click', e => { if ($('.mine2')) { e.preventDefault(); box.close(); } });

  // ---- every « Réserver » on the site
  document.addEventListener('click', e => { const a = e.target.closest('[data-book]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || !box.showModal) return; const r = place(a.dataset.book); if (!r) return; e.preventDefault(); const sift = $('.sift'); open({ r, slot: a.dataset.slot, ...(sift ? want : {}) }, a); });

  // ---- a restaurant's page
  const panel = $('.panel'); if (panel) { const p = Picker($('.picker', panel), s => { const from = $('.slots [aria-pressed=true]', panel); open({ r: s.r, date: s.date, n: s.n, slot: s.slot }, from); }); p.set({ r: place(panel.dataset.place) }); box.addEventListener('close', () => p.set({ ...p.s, slot: '' })); }

  // ---- the list
  const want = { date: geneva().date, n: 2 }, sift = $('.sift');
  if (sift) {
    const items = $$('.shelf li'), E = sift.elements, found = $('.found'), none = $('.none'), out = $('output', sift), day = E.day, plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), cache = {}; let turn = 0;
    if (!D.places.some(r => times(r, want.date).length)) want.date = plus(want.date, 1);
    day.replaceChildren(...[...Array(14)].map((_, i) => { const d = plus(geneva().date, i), o = el('option', '', dayName(d)); o.value = d; return o; })); day.value = want.date;
    const top = Math.max(...D.places.map(r => r.max));
    const draw = () => { let n = 0; const q = plain(E.q.value).split(/\s+/).filter(Boolean), t = E.time.value; out.textContent = want.n; const [a, b] = $$('.party button', sift); a.disabled = want.n <= 1; b.disabled = want.n >= top;
      items.forEach(li => { const r = place(li.dataset.id), k = cache[`${r.id}|${want.date}`], near = s => !t || Math.abs(min(s) - min(t)) <= 30, l = times(r, want.date).filter(near), text = plain(li.dataset.q);
        const on = want.n <= r.max && l.length && q.every(w => text.includes(w)) && (!E.area.value || li.dataset.area === E.area.value) && (!E.mood.value || li.dataset.mood.split('|').includes(E.mood.value)); li.hidden = !on; if (!on) return; n++;
        $('.slots', li).replaceChildren(...l.slice(0, 6).map(s => { const a = el('a', room(k, s) < want.n ? 'gone' : '', s); a.href = r.url; a.dataset.book = r.id; a.dataset.slot = s; if (a.className) a.append(el('small', '', W.wait)); return a; })); });
      found.textContent = n === 1 ? W.found1 : W.found.replace('#', n); found.hidden = !n; none.hidden = n > 0; };
    const ask = async () => { draw(); if (!D.api) return; const me = ++turn, d = want.date; await Promise.all(D.places.map(async r => { try { cache[`${r.id}|${d}`] = await seats(r.id, d); } catch {} })); if (me === turn) draw(); };
    sift.addEventListener('submit', e => e.preventDefault()); sift.addEventListener('input', () => { if (day.value !== want.date) { want.date = day.value; ask(); } else draw(); });
    sift.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { want.n = Math.max(1, Math.min(top, want.n + +b.dataset.n)); draw(); } });
    $('.btn', none).addEventListener('click', () => { sift.reset(); want.n = 2; day.value = want.date; draw(); E.q.focus(); }); box.addEventListener('close', ask); ask();
  }

  // ---- « Mes réservations »
  const mine = $('.mine2'), note = mine && $('.state', mine);
  async function show(quiet) {
    if (!mine) return; load(); const ul = $('.cards2', mine), t = geneva(); let lost = false;
    if (D.api && !quiet) await Promise.all(shelf.map(async row => { try { if (!await fresh(row)) row.doc.status = OFF; } catch { lost = true; } })), save();
    note.textContent = lost ? W.off.split(/[.:]/)[0] + '.' : note.dataset.keep || ''; delete note.dataset.keep;
    const past = b => b.date < t.date || (b.date === t.date && min(b.slot) < t.min), rows = [...shelf].filter(x => place(x.doc.restaurantId)).sort((a, b) => (past(a.doc) || a.doc.status === OFF) - (past(b.doc) || b.doc.status === OFF) || (a.doc.date + a.doc.slot).localeCompare(b.doc.date + b.doc.slot));
    $('.none', mine).hidden = rows.length > 0; $('.wipe', mine).parentElement.hidden = !rows.length;
    ul.replaceChildren(...rows.map(row => { const b = row.doc, r = place(b.restaurantId), off = b.status === OFF, li = el('li', off || past(b) ? 'old' : ''), img = el('img'); img.src = `${ROOT}/assets/app/p/${r.id}.webp`; img.alt = ''; img.width = 540; img.height = 360;
      const txt = el('div'), h = el('h2', '', r.name), acts = el('div', 'do'), live = !off && !past(b) && b.status !== 'Terminée'; txt.append(el('span', `tag${b.status === WAIT ? ' wait' : off ? ' off' : ''}`, W.state[past(b) && !off ? 'Terminée' : b.status]), h, el('strong', '', b.slot), el('p', '', `${dayName(b.date, 1)}, ${people(b.partySize)}`), el('small', '', `${W.ref} ${b.reference}`));
      if (live) {
        if (b.status === ON) acts.append(btn('', W.change, e => { open({ r, date: b.date, n: b.partySize, own: b }, e.currentTarget); pick.s.row = row; }), btn('', W.cal, () => calendar(b)));
        if (D.api) acts.append(btn('', W.copy, async e => { const k = e.currentTarget; try { await navigator.clipboard.writeText(`${location.origin}${D.mine}#${row.key}.${b.id}`); k.textContent = W.copied; setTimeout(() => { k.textContent = W.copy; }, 2200); } catch {} }));
        const go = async () => { if (busy) return; busy = true; try { const f = await fresh(row); if (f && f.doc.status !== OFF) { if (f.doc.status === WAIT && D.api) { await call('DELETE', `/bookings/${b.id}`, row.key); f.doc = { ...f.doc, status: OFF }; keep(f); } else { const was = f.doc; row.doc = { ...was, status: OFF }; try { await put(row); } catch (x) { row.doc = was; throw x; } } } note.dataset.keep = ''; await show(); } catch { note.textContent = W.failed; } busy = false; };
        acts.append(btn('stop', b.status === WAIT ? W.leave : W.cancel, () => { const q = el('p', 'sure', W.sure), no = btn('', W.no, () => { acts.replaceChildren(...old); old.at(-1).focus(); }), old = [...acts.children]; acts.replaceChildren(q, btn('stop', W.yes, go), no); no.focus(); }));
      } else acts.append(btn('', W.again, e => open({ r, n: b.partySize }, e.currentTarget)));
      txt.append(acts); li.append(img, txt); return li; }));
  }
  if (mine) {
    $('.wipe', mine).addEventListener('click', () => { try { localStorage.removeItem(KEY); localStorage.removeItem(WHO); } catch {} two.reset(); show(1); });
    const link = async () => { const m = location.hash.match(/^#(w-[a-z0-9]{32})\.(w[a-z0-9]{20})$/); if (!m) return show(); history.replaceState(null, '', location.pathname); if (D.api) { const row = { key: m[1], doc: { id: m[2] } }; try { const f = await fresh(row); if (f) keep(f); else note.dataset.keep = W.lost; } catch { note.dataset.keep = W.off.split(/[.:]/)[0] + '.'; } } return show(); };
    link(); addEventListener('hashchange', link); addEventListener('focus', () => { if (!box.open && !$('.sure', mine)) show(); });
  }
})();
