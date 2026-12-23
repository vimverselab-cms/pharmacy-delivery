/* app.js: home page. Search, categories, offers, medicine list and reviews. */
'use strict';
(function () {
  const { $, $$, esc, money, icon } = UI, PAGE = 9, D = CONFIG.delivery;
  const text = (m) => (m.name + ' ' + m.generic + ' ' + m.brand + ' ' + m.form + ' ' + m.strength + ' ' + CATEGORIES.find((c) => c.id === m.category).name).toLowerCase();
  const match = (m, q) => q.toLowerCase().split(/\s+/).every((w) => text(m).includes(w));
  /* ---------- hero ---------- */
  $('#open-now').innerHTML = Rules.isOpen() ? '<i class="dot on"></i>Open now, until ' + CONFIG.open.to + ':00. Orders are checked in turn' : '<i class="dot"></i>Closed now. Orders are checked from ' + CONFIG.open.from + ':00';
  $$('[data-eta]').forEach((x) => { x.textContent = D.etaInside; });
  $$('[data-fee]').forEach((x) => { x.textContent = money(D[x.dataset.fee]); });
  const box = $('#suggest'), input = $('#q');
  function suggest() {
    const q = input.value.trim(); if (q.length < 2) { box.hidden = true; return; }
    const l = MEDICINES.filter((m) => match(m, q)).slice(0, 5);
    box.innerHTML = l.length ? l.map((m) => '<a href="/medicine?id=' + m.id + '"><span><strong>' + esc(Rules.label(m)) + '</strong><small>' + esc(m.form) + ', ' + esc(m.brand) + '</small></span>' + Shop.rx(m) + '<span class="num">' + money(m.price) + '</span></a>').join('') : '<p>Nothing found for “' + esc(q) + '”. <a href="/cart?rx=1">Send a prescription photo</a> and we will look for it.</p>';
    box.hidden = false;
  }
  input.addEventListener('input', suggest); input.addEventListener('focus', suggest);
  $('#search').addEventListener('focusout', (e) => { if (!e.currentTarget.contains(e.relatedTarget)) box.hidden = true; });
  $('#search').addEventListener('keydown', (e) => { if (e.key === 'Escape') { box.hidden = true; input.focus(); box.hidden = true; } });
  $('#search').addEventListener('submit', (e) => { e.preventDefault(); box.hidden = true; $('#f-q').value = input.value; set('q', input.value.trim()); go(); });
  const tilt = $('#tilt'); if (matchMedia('(hover:hover)').matches && !UI.reduced()) { let raf = 0; tilt.parentElement.addEventListener('pointermove', (e) => { const r = tilt.parentElement.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { tilt.style.transform = 'rotateY(' + (x * 9 - 4).toFixed(2) + 'deg) rotateX(' + (-y * 7).toFixed(2) + 'deg)'; }); }); tilt.parentElement.addEventListener('pointerleave', () => { cancelAnimationFrame(raf); tilt.style.transform = ''; }); }
  /* ---------- categories ---------- */
  $('#rail').innerHTML = CATEGORIES.map((c) => { const n = MEDICINES.filter((m) => m.category === c.id).length; return '<button type="button" data-cat-go="' + c.id + '"><span class="ic">' + icon(c.icon) + '</span><strong>' + esc(c.name) + '</strong><span class="muted">' + n + ' items</span></button>'; }).join('');
  /* ---------- offers ---------- */
  function offers() {
    const live = OFFERS.map((o) => [o, Rules.offerEnd(o)]).filter((x) => x[1]); $('#offers').hidden = !live.length;
    $('#offer-row').innerHTML = live.map(([o, end]) => { const t = Rules.left(end); return '<article class="offer">' + UI.img(o.image, '', 560, 420) + '<div class="b"><p class="pc"><strong>' + o.percent + '%</strong> off</p><h3>' + esc(o.title) + '</h3><p class="muted">' + esc(o.text) + '</p><p class="ends">' + icon('clock') + '<span>Ends in <b class="num">' + (t.d ? t.d + 'd ' : '') + t.h + 'h ' + t.m + 'm</b></span></p><div class="btn-row"><button type="button" class="btn btn-soft btn-sm" data-code="' + esc(o.code) + '">Use ' + esc(o.code) + '</button><button type="button" class="linkish" data-offer-go="' + esc(o.id) + '">See items</button></div></div></article>'; }).join(''); UI.icons();
  }
  offers(); setInterval(() => { if (!$('#offer-row').contains(document.activeElement)) offers(); }, 60000);
  $$('[data-slide]').forEach((b) => b.addEventListener('click', () => { const r = $('#offer-row'); r.scrollBy({ left: Number(b.dataset.slide) * r.firstElementChild.offsetWidth, behavior: UI.reduced() ? 'auto' : 'smooth' }); }));
  /* ---------- medicine list ---------- */
  const brands = [...new Set(MEDICINES.map((m) => m.brand))].sort(); $('#f-brand').insertAdjacentHTML('beforeend', brands.map((b) => '<option>' + esc(b) + '</option>').join('')); $('#f-cat').insertAdjacentHTML('beforeend', CATEGORIES.map((c) => '<option value="' + c.id + '">' + esc(c.name) + '</option>').join(''));
  const PRICE = { low: [0, 99], mid: [100, 500], high: [501, Infinity] }, f = { q: '', cat: '', type: '', brand: '', price: '', sort: 'popular', offer: '' }; let shown = PAGE;
  Object.keys(f).forEach((k) => { const v = UI.param(k), el = $('#f-' + k); if (!v || k === 'offer') return; if (k === 'q') { f.q = v.slice(0, 60); el.value = f.q; } else if (k === 'type') f.type = ['rx', 'otc'].includes(v) ? v : ''; else if (Array.from(el.options).some((o) => o.value === v)) { f[k] = v; el.value = v; } });
  function list(sync) {
    const r = PRICE[f.price], o = OFFERS.find((x) => x.id === f.offer);
    const l = MEDICINES.filter((m) => (!f.q || match(m, f.q)) && (!f.cat || m.category === f.cat) && (!f.type || m.rxRequired === (f.type === 'rx')) && (!f.brand || m.brand === f.brand) && (!r || (m.price >= r[0] && m.price <= r[1])) && (!o || Rules.covers(o, m)));
    if (f.sort === 'low') l.sort((a, b) => a.price - b.price); else if (f.sort === 'high') l.sort((a, b) => b.price - a.price); else if (f.sort === 'name') l.sort((a, b) => a.name.localeCompare(b.name)); else l.sort((a, b) => Rules.canBuy(b) - Rules.canBuy(a));
    $('#grid').innerHTML = l.slice(0, shown).map(Shop.card).join(''); $('#grid').hidden = !l.length; $('#none').hidden = !!l.length; $('#more').hidden = l.length <= shown;
    $('#count').textContent = l.length + (l.length === 1 ? ' item' : ' items') + (o ? ' in “' + o.title + '”' : '');
    $('#q-chip').hidden = !f.q; $('#q-chip span').textContent = f.q; $('#reset').hidden = !(f.q || f.cat || f.type || f.brand || f.price || f.offer); $$('[data-type]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.type === f.type)));
    if (sync) { const p = new URLSearchParams(); ['q', 'cat', 'type', 'brand', 'price'].forEach((k) => f[k] && p.set(k, f[k])); if (f.sort !== 'popular') p.set('sort', f.sort); history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : '') + location.hash); }
    UI.icons();
  }
  const set = (k, v) => { f[k] = v; shown = PAGE; if (k !== 'offer') f.offer = ''; list(true); };
  const go = () => $('#medicines').scrollIntoView({ behavior: UI.reduced() ? 'auto' : 'smooth' });
  const reset = () => { Object.assign(f, { q: '', cat: '', type: '', brand: '', price: '', offer: '' }); ['q', 'cat', 'brand', 'price'].forEach((k) => { $('#f-' + k).value = ''; }); shown = PAGE; };
  $('#f-q').addEventListener('input', (e) => set('q', e.target.value.trim())); ['cat', 'brand', 'price', 'sort'].forEach((k) => $('#f-' + k).addEventListener('change', (e) => set(k, e.target.value)));
  $('#more').addEventListener('click', () => { const n = shown; shown += PAGE; list(false); const c = $$('#grid h3 a')[n]; if (c) c.focus({ preventScroll: true }); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-cat-go],[data-offer-go],[data-type],[data-reset],#q-chip'); if (!t) return;
    if (t.dataset.catGo) { reset(); $('#f-cat').value = t.dataset.catGo; set('cat', t.dataset.catGo); go(); }
    else if (t.dataset.offerGo) { reset(); set('offer', t.dataset.offerGo); go(); }
    else if (t.dataset.type !== undefined) set('type', t.dataset.type);
    else if (t.id === 'q-chip') { $('#f-q').value = ''; set('q', ''); $('#f-q').focus(); }
    else { reset(); list(true); $('#f-q').focus({ preventScroll: true }); }
  });
  list(false);
  /* ---------- reviews and areas ---------- */
  const extra = $$('#reviews-list .later'), btn = $('#more-reviews'); extra.forEach((x) => { x.hidden = true; }); btn.hidden = !extra.length;
  btn.addEventListener('click', () => { extra.forEach((x) => { x.hidden = false; }); btn.hidden = true; extra[0].tabIndex = -1; extra[0].focus({ preventScroll: true }); });
  $('#areas-in').innerHTML = AREAS.inside.map((a) => '<li>' + esc(a) + '</li>').join(''); $('#areas-out').innerHTML = AREAS.outside.map((a) => '<li>' + esc(a) + '</li>').join('');
})();
