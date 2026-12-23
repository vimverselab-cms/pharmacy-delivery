/* store.js: shop rules, cart, saved patients and the pieces shared by every page. */
'use strict';
/* ---------- rules: pure functions, Dhaka time ---------- */
window.Rules = (function () {
  const D = CONFIG.delivery, P = CONFIG.prescription, DAY = 864e5;
  const now = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }));
  const day = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const byId = (id) => MEDICINES.find((m) => m.id === id) || null;
  const label = (m) => m.name + (m.strength ? ' ' + m.strength : '');
  const canBuy = (m) => m.stock === 'in' || m.stock === 'low';
  const isOpen = (at) => { const h = (at || now()).getHours(); return h >= CONFIG.open.from && h < CONFIG.open.to; };
  /* Moment an offer closes, or null when a one-time offer is over. */
  function offerEnd(o, at) {
    const t = at || now();
    if (o.endsAt) { const e = UI.fromIso(o.endsAt); if (!e) return null; const end = UI.addDays(e, 1); return end > t ? end : null; }
    return UI.addDays(day(t), (o.endsOn - t.getDay() + 7) % 7 + 1);
  }
  const left = (end, at) => { const m = Math.max(0, Math.floor((end - (at || now())) / 6e4)); return { d: Math.floor(m / 1440), h: Math.floor(m % 1440 / 60), m: m % 60 }; };
  const covers = (o, m) => !m.rxRequired && (o.items ? o.items.includes(m.id) : m.category === o.category);
  const offerFor = (code, at) => { const o = OFFERS.find((x) => x.code === String(code || '').trim().toUpperCase()); return o && offerEnd(o, at) ? o : null; };
  const discount = (lines, code, at) => { const o = offerFor(code, at); return o ? Math.round(lines.reduce((t, l) => t + (covers(o, l.product) ? l.total : 0), 0) * o.percent / 100) : 0; };
  /* where: "inside", "outside" or "pickup". The free limit is compared with the subtotal after the discount. */
  const fee = (where, sum) => (where === 'pickup' || !where || sum >= D.freeAbove ? 0 : where === 'outside' ? D.outsideDhaka : D.insideDhaka);
  /* '' when the prescription date is fine, or the reason it is not. */
  function rxDate(value, at) {
    const d = UI.fromIso(value), age = d ? Math.round((day(at || now()) - d) / DAY) : NaN;
    if (!d) return 'Enter the date on the prescription';
    if (age < 0) return 'The prescription date is in the future';
    return age > P.maxAgeDays ? 'This prescription is more than ' + P.maxAgeDays + ' days old. Please ask the doctor for a new one' : '';
  }
  function bestBefore(m, at) {
    if (!m.bestBefore) return ''; const t = at || now();
    const d = typeof m.bestBefore === 'number' ? new Date(t.getFullYear(), t.getMonth() + m.bestBefore, 1) : UI.fromIso(m.bestBefore);
    return d ? d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }) : '';
  }
  /* Active ingredients that appear in more than one line. */
  const repeated = (lines) => { const seen = {}; lines.forEach((l) => { const g = l.product.generic; if (g) (seen[g] = seen[g] || []).push(l); }); return Object.keys(seen).filter((g) => seen[g].length > 1); };
  return { now, byId, label, canBuy, isOpen, offerEnd, left, covers, offerFor, discount, fee, rxDate, bestBefore, repeated };
})();
/* ---------- cart and saved patients ---------- */
window.Store = (function () {
  const K = CONFIG.storageKeys, subs = [];
  function clean(list) {
    const out = []; if (!Array.isArray(list)) return out;
    list.forEach((l) => { const m = l && Rules.byId(l.id), q = Math.floor(Number(l && l.qty)); if (!m || !Rules.canBuy(m) || !(q > 0)) return; const same = out.find((x) => x.id === m.id); if (same) same.qty = Math.min(m.max, same.qty + q); else out.push({ id: m.id, qty: Math.min(m.max, q) }); });
    return out;
  }
  let cart = clean(UI.store.get(K.cart, [])), code = String(UI.store.get(K.code, '') || '');
  const tell = () => subs.forEach((f) => f());
  const save = () => { UI.store.set(K.cart, cart); tell(); };
  addEventListener('storage', (e) => { if (e.key === K.cart || e.key === K.code) { cart = clean(UI.store.get(K.cart, [])); code = String(UI.store.get(K.code, '') || ''); tell(); } });
  const qty = (id) => { const l = cart.find((x) => x.id === id); return l ? l.qty : 0; };
  /* Returns false when the limit for one order is reached. */
  function setQty(id, q) { const m = Rules.byId(id); if (!m || !Rules.canBuy(m)) return false; const n = Math.max(0, Math.min(m.max, Math.floor(q) || 0)), l = cart.find((x) => x.id === id); if (!n) cart = cart.filter((x) => x.id !== id); else if (l) l.qty = n; else cart.push({ id, qty: n }); save(); return q <= m.max; }
  const entries = () => cart.map((l) => { const m = Rules.byId(l.id); return { id: l.id, qty: l.qty, product: m, name: Rules.label(m), total: m.price * l.qty }; });
  const people = () => { const l = UI.store.get(K.patient, []); return (Array.isArray(l) ? l : []).filter((p) => p && typeof p.name === 'string' && UI.phoneOk(p.phone)).slice(0, CONFIG.maxSavedPatients); };
  return {
    qty, setQty, entries, people, add: (id, n) => setQty(id, qty(id) + (n || 1)), remove: (id) => setQty(id, 0), clear() { cart = []; code = ''; UI.store.del(K.code); save(); },
    count: () => cart.reduce((t, l) => t + l.qty, 0), subtotal: () => entries().reduce((t, l) => t + l.total, 0), needsRx: () => entries().some((l) => l.product.rxRequired),
    get code() { return Rules.offerFor(code) ? code.toUpperCase() : ''; }, setCode(c) { const o = Rules.offerFor(c); if (c && !o) return null; code = o ? o.code : ''; if (code) UI.store.set(K.code, code); else UI.store.del(K.code); tell(); return o; },
    savePerson(p) { const same = (x) => UI.cleanPhone(x.phone) + (x.address || '') === UI.cleanPhone(p.phone) + (p.address || ''); UI.store.set(K.patient, [p].concat(people().filter((x) => !same(x))).slice(0, CONFIG.maxSavedPatients)); },
    dropPerson(i) { UI.store.set(K.patient, people().filter((_, n) => n !== i)); }, clearPeople() { UI.store.del(K.patient); },
    toast: UI.toast, onChange(f) { subs.push(f); f(); }
  };
})();
/* ---------- shared pieces: card, cart line, drawer and buttons ---------- */
window.Shop = (function () {
  const { $, $$, esc, money, icon } = UI;
  const STOCK = { in: ['Usually in stock', 'ok'], low: ['Low stock', 'warn'], out: ['Out of stock', 'off'], discontinued: ['Discontinued', 'off'] };
  const stock = (m) => { const b = Rules.bestBefore(m); return '<span class="stock ' + STOCK[m.stock][1] + '">' + STOCK[m.stock][0] + '</span>' + (b && Rules.canBuy(m) ? '<span class="stock warn">Best before ' + b + '</span>' : ''); };
  const rx = (m) => (m.rxRequired ? '<span class="rx" title="Prescription required">Rx<span class="sr"> prescription required</span></span>' : '');
  const ask = (m) => UI.waLink('Assalamu alaikum, I have a question about ' + Rules.label(m) + ' [' + m.id + ']');
  function buyer(m) {
    const n = Store.qty(m.id), name = esc(Rules.label(m));
    if (!Rules.canBuy(m)) return '<a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="' + esc(ask(m)) + '" aria-label="Ask about ' + name + '">Ask us</a>';
    if (!n) return '<button type="button" class="btn btn-soft btn-sm" data-add="' + m.id + '" aria-label="Add ' + name + ' to cart">' + icon('plus') + ' Add</button>';
    return '<div class="stepper" role="group" aria-label="Quantity of ' + name + '"><button type="button" data-dec="' + m.id + '" aria-label="One less ' + name + '">' + icon('minus') + '</button><output>' + n + '</output><button type="button" data-inc="' + m.id + '" aria-label="One more ' + name + '"' + (n >= m.max ? ' aria-disabled="true"' : '') + '>' + icon('plus') + '</button></div>';
  }
  function card(m) {
    const url = '/medicine?id=' + m.id;
    return '<article class="med' + (Rules.canBuy(m) ? '' : ' gone') + '"><a class="ph" href="' + url + '" tabindex="-1" aria-hidden="true">' + UI.img(m.image, '', 480, 400) + '</a><div class="in"><h3><a href="' + url + '">' + esc(m.name) + '</a></h3>' + rx(m) + '<p class="str">' + esc(m.strength || m.pack) + '</p><p class="by">' + esc(m.form) + (m.strength ? ', ' + esc(m.pack.toLowerCase()) : '') + '<br>' + esc(m.brand) + '</p><p class="st">' + stock(m) + '</p></div><div class="edge"><p class="pr"><strong>' + money(m.price) + '</strong>' + (m.oldPrice > m.price ? '<s><span class="sr">Old price </span>' + money(m.oldPrice) + '</s>' : '') + '</p><div data-buyer="' + m.id + '">' + buyer(m) + '</div></div></article>';
  }
  const line = (l) => '<li>' + UI.img(l.product.image, '', 160, 160) + '<div><a href="/medicine?id=' + l.id + '"><strong>' + esc(l.name) + '</strong></a> ' + rx(l.product) + '<p class="muted">' + esc(l.product.pack) + ', ' + money(l.product.price) + ' each</p><button type="button" class="linkish" data-remove="' + l.id + '" aria-label="Remove ' + esc(l.name) + '">Remove</button></div><div class="rt"><strong class="num">' + money(l.total) + '</strong><div data-buyer="' + l.id + '">' + buyer(l.product) + '</div></div></li>';
  /* Runs a render and puts keyboard focus back on the same control. */
  function again(fn) {
    const a = document.activeElement, box = a && a.closest('[data-buyer],[data-remove]'), root = a && a.closest('#drawer,main'), kind = a && ['inc', 'dec', 'add'].find((k) => a.dataset[k]), id = box && (box.dataset.buyer || box.dataset.remove);
    fn(); UI.icons(); if (!id || a.isConnected || !root) return;
    const b = $('[data-buyer="' + id + '"]', root), t = (b && ((kind && $('[data-' + kind + ']', b)) || $('[data-inc],[data-add]', b))) || $('[data-remove],.empty a,a.btn', root); if (t) t.focus({ preventScroll: true });
  }
  function fly(from) {
    const to = $('[data-open="drawer"]'), src = from.closest('.med,.pd,li'), pic = src && $('img', src); if (UI.reduced() || !pic || !to) return;
    const a = pic.getBoundingClientRect(), b = to.getBoundingClientRect(), c = document.createElement('img'); c.src = pic.currentSrc || pic.src; c.alt = ''; c.className = 'fly'; c.style.left = a.left + a.width / 2 - 36 + 'px'; c.style.top = a.top + a.height / 2 - 36 + 'px'; document.body.append(c);
    c.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + (b.left + b.width / 2 - a.left - a.width / 2) + 'px,' + (b.top + b.height / 2 - a.top - a.height / 2) + 'px) scale(.2)', opacity: .3 }], { duration: 560, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => { c.remove(); to.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }], 260); };
  }
  function limit(m) { UI.toast('We sell up to ' + m.max + ' in one order. Ask the pharmacist if you need more.', 'circle-alert'); }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-add],[data-inc],[data-dec],[data-remove],[data-code],[data-search]'); if (!t) return; const d = t.dataset, id = d.add || d.inc || d.dec || d.remove, m = id && Rules.byId(id);
    if (d.add) { fly(t); Store.add(id); UI.toast(Rules.label(m) + ' added'); }
    else if (d.inc) { if (Store.qty(id) >= m.max) limit(m); else Store.add(id); }
    else if (d.dec) Store.setQty(id, Store.qty(id) - 1);
    else if (d.remove) Store.remove(id);
    else if (d.code) { const o = Store.setCode(d.code); if (o) UI.toast('Code ' + o.code + ' is saved for your cart'); }
    else if (d.search !== undefined) { const s = $('#q'); if (s) { e.preventDefault(); s.focus(); s.scrollIntoView({ block: 'center' }); } }
  });
  Store.onChange(() => again(() => {
    const c = Store.count(), l = Store.entries(); $$('[data-count-badge]').forEach((b) => { b.textContent = c; b.hidden = !c; });
    $$('main [data-buyer]').forEach((b) => { if (!b.closest('#lines')) b.innerHTML = buyer(Rules.byId(b.dataset.buyer)); });
    $('#drawer-body').innerHTML = l.length ? '<ul class="lines">' + l.map(line).join('') + '</ul>' : '<div class="empty">' + icon('shopping-cart') + '<h3>Your cart is empty</h3><p>Search for a medicine, or send a photo of your prescription and we will read the list.</p></div>';
    $('#drawer-foot').innerHTML = l.length ? (Store.needsRx() ? '<p class="rx-note">' + icon('file-text') + '<span>One or more items need a prescription photo. You add it in the cart.</span></p>' : '') + '<p class="sumline"><span>Subtotal</span><strong class="num">' + money(Store.subtotal()) + '</strong></p><a class="btn btn-primary btn-block" href="/cart">Go to cart</a>' : '<div class="btn-row"><a class="btn btn-primary" href="/#medicines" data-close>Browse medicines</a><a class="btn btn-ghost" href="/cart?rx=1">Send a prescription</a></div>';
  }));
  document.addEventListener('DOMContentLoaded', () => { $$('[data-licence]').forEach((x) => { x.textContent = CONFIG.drugLicence; }); if (location.hash === '#q' && $('#q')) $('#q').focus(); });
  return { card, line, buyer, stock, rx, ask, again };
})();
