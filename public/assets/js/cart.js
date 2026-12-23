/* cart.js: cart, prescription photos, patient details, payment and the WhatsApp message. */
'use strict';
(function () {
  const { $, $$, esc, money, icon } = UI, form = $('#order'), D = CONFIG.delivery, P = CONFIG.prescription, PAY = CONFIG.payment;
  let done = false, photos = [], onlyRx = UI.param('rx') === '1' && !Store.count();
  /* ---------- fixed parts that come from config ---------- */
  const opt = (a, z) => a.map((x) => '<option value="' + z + '|' + esc(x) + '">' + esc(x) + '</option>').join('');
  $('#area').insertAdjacentHTML('beforeend', '<optgroup label="Inside Dhaka, ' + money(D.insideDhaka) + '">' + opt(AREAS.inside, 'inside') + '</optgroup><optgroup label="Outside Dhaka, ' + money(D.outsideDhaka) + '">' + opt(AREAS.outside, 'outside') + '</optgroup>');
  const ways = [PAY.bkash && ['bKash', 'smartphone', PAY.bkash.number], PAY.nagad && ['Nagad', 'smartphone', PAY.nagad.number], PAY.cod && ['Cash on delivery', 'banknote', '']].filter(Boolean);
  $('#ways').innerHTML = ways.map((w, i) => '<label class="opt"><input type="radio" name="pay" value="' + w[0] + '"' + (w[0] === 'Cash on delivery' || (!PAY.cod && !i) ? ' checked' : '') + '>' + icon(w[1]) + '<strong>' + w[0] + '</strong></label>').join('');
  const today = Rules.now(); $('#rxdate').max = UI.iso(today); $('#rxdate').min = UI.iso(UI.addDays(today, -P.maxAgeDays));
  $('#hours-note').textContent = Rules.isOpen(today) ? 'We are open now. Orders are checked in turn until ' + CONFIG.open.to + ':00.' : 'We are closed now. Orders sent now are checked from ' + CONFIG.open.from + ':00.';
  $('#rx-rule').textContent = 'Up to ' + P.maxPhotos + ' photos, ' + P.maxPhotoMb + ' MB each. The prescription can be at most ' + P.maxAgeDays + ' days old.';
  const val = (n) => { const r = $('input[name="' + n + '"]:checked'); return r ? r.value : ''; };
  const where = () => (val('way') === 'pickup' ? 'pickup' : $('#area').value.split('|')[0]);
  const needRx = () => onlyRx || Store.needsRx();
  /* ---------- totals ---------- */
  function math() { const l = Store.entries(), sub = Store.subtotal(), cut = Rules.discount(l, Store.code), fee = Rules.fee(where(), sub - cut); return { sub, cut, fee, total: sub - cut + fee }; }
  function totals() {
    const m = math(), w = where(), left = D.freeAbove - (m.sub - m.cut), feeText = onlyRx ? 'Confirmed on WhatsApp' : w === 'pickup' ? 'Pickup, free' : !w && m.sub - m.cut < D.freeAbove ? 'Choose an area' : m.fee ? money(m.fee) : 'Free';
    $('#sum').innerHTML = (onlyRx ? [['Medicines', 'Priced from your prescription']] : [['Subtotal', money(m.sub)], m.cut ? ['Code ' + Store.code, '−' + money(m.cut)] : null]).concat([['Delivery', feeText]]).filter(Boolean).map((x) => '<div><dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd></div>').join('') + (onlyRx ? '' : '<div class="t"><dt>' + (w || m.sub - m.cut >= D.freeAbove ? 'Total' : 'Before delivery') + '</dt><dd>' + money(m.total) + '</dd></div>');
    $('#free').hidden = onlyRx || w === 'pickup'; $('#free p').textContent = left > 0 ? 'Add ' + money(left) + ' more for free delivery' : 'You have free delivery'; $('#free i').style.setProperty('--p', Math.max(0, Math.min(1, 1 - left / D.freeAbove)));
    $('#code-row').hidden = onlyRx; const o = Rules.offerFor(Store.code); $('#code-on').hidden = !o; $('#code-off').hidden = !!o; if (o) $('#code-on span').textContent = o.code + (m.cut ? ' takes ' + o.percent + '% off “' + o.title + '”' : ' is saved, but nothing in the cart matches it');
    $$('[data-total]').forEach((x) => { x.textContent = onlyRx ? 'Price on WhatsApp' : money(m.total); }); pay(m);
  }
  function pay(m) {
    const w = val('pay'), k = PAY[w.toLowerCase()]; $('#pay-set').hidden = onlyRx; $('#trx-field').hidden = !k;
    $('#pay-how').textContent = k ? 'Send ' + money(m.total) + ' to ' + k.number + ' in your ' + w + ' app, then enter the transaction ID. If the pharmacist cannot approve the order, we send the money back to the same number.' : where() === 'pickup' ? 'Pay at the counter when you collect.' : 'Pay the rider when the order arrives.';
    const cod = $('input[value="Cash on delivery"]'); if (cod) $('strong', cod.parentElement).textContent = where() === 'pickup' ? 'Cash at the shop' : 'Cash on delivery';
  }
  function way() { const p = val('way') === 'pickup'; $('#home-fields').hidden = p; $('#pick-note').hidden = !p; totals(); }
  /* ---------- render ---------- */
  Store.onChange(() => {
    if (done) return; const l = Store.entries(); if (l.length) onlyRx = false; const show = !!l.length || onlyRx, bar = $('.action-bar');
    $('#co-empty').hidden = show; form.hidden = !show; if (bar) bar.hidden = !show; if (!show) return;
    Shop.again(() => { $('#lines').innerHTML = l.map(Shop.line).join(''); });
    $('#items-set').hidden = onlyRx; $('#only-note').hidden = !onlyRx; $('#rx').hidden = !needRx();
    const twice = Rules.repeated(l); $('#twice').hidden = !twice.length; $('#twice span').textContent = twice.length ? 'Two items contain ' + twice.join(' and ').toLowerCase() + '. Please ask the pharmacist before you take both.' : '';
    totals(); UI.icons();
  });
  /* ---------- prescription photos: they stay in this browser as object URLs ---------- */
  function shots() { $('#shots').innerHTML = photos.map((p, i) => '<li><img src="' + esc(p.url) + '" alt="Prescription photo ' + (i + 1) + '" width="120" height="150"><button type="button" data-shot="' + i + '" aria-label="Remove photo ' + (i + 1) + '">' + icon('x') + '</button></li>').join(''); $('#rx-count').textContent = photos.length ? photos.length + ' of ' + P.maxPhotos + ' photos added' : ''; $('#rx-pick').hidden = photos.length >= P.maxPhotos; UI.icons(); }
  function addFiles(files) {
    let why = ''; Array.from(files).forEach((x) => { if (!/^image\//.test(x.type)) why = 'That file is not a photo. Choose an image.'; else if (x.size > P.maxPhotoMb * 1048576) why = 'That photo is larger than ' + P.maxPhotoMb + ' MB.'; else if (photos.length >= P.maxPhotos) why = 'You can add up to ' + P.maxPhotos + ' photos.'; else photos.push({ url: URL.createObjectURL(x) }); });
    $('#rx-error').textContent = why; $('#rx-error').hidden = !why; shots();
  }
  $('#photo').addEventListener('change', (e) => { addFiles(e.target.files); e.target.value = ''; });
  const drop = $('#rx-pick'); drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); }); drop.addEventListener('dragleave', () => drop.classList.remove('over')); drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); addFiles(e.dataTransfer.files); });
  /* ---------- saved patients ---------- */
  const use = (p) => { UI.fill(form, { name: p.name, phone: p.phone, address: p.address || '' }); if (Array.from($('#area').options).some((o) => o.value === p.area)) $('#area').value = p.area; totals(); };
  function people() { const l = Store.people(); $('#people').innerHTML = l.map((p, i) => '<div class="pick"><strong>' + esc(p.name) + '</strong><span class="muted">' + esc((p.area || '').split('|')[1] || 'Pickup') + ', ' + esc(p.phone) + '</span><div><button type="button" class="linkish" data-use="' + i + '" aria-label="Use the details of ' + esc(p.name) + '">Use this</button><button type="button" class="linkish" data-drop="' + i + '" aria-label="Delete ' + esc(p.name) + '">Delete</button></div></div>').join(''); $('#people-wrap').hidden = !l.length; }
  people(); if (Store.people()[0]) use(Store.people()[0]); way();
  form.addEventListener('change', (e) => { if (e.target.name === 'way') way(); else if (e.target.id === 'area' || e.target.name === 'pay') totals(); });
  const focusForm = () => $('#name').focus({ preventScroll: true });
  $('#checkout').addEventListener('click', (e) => {
    const t = e.target.closest('[data-shot],[data-use],[data-drop],#people-clear,#code-go,#code-x,#start-rx'); if (!t) return;
    if (t.dataset.shot) { URL.revokeObjectURL(photos.splice(+t.dataset.shot, 1)[0].url); shots(); $('#photo').focus({ preventScroll: true }); }
    else if (t.dataset.use) { const p = Store.people()[t.dataset.use]; use(p); UI.toast('Filled in ' + p.name); }
    else if (t.dataset.drop) { Store.dropPerson(+t.dataset.drop); people(); focusForm(); }
    else if (t.id === 'people-clear') { Store.clearPeople(); people(); UI.toast('Saved details cleared'); focusForm(); }
    else if (t.id === 'code-go') { const c = $('#code').value.trim(), o = c && Store.setCode(c); $('#code-error').hidden = !!o; if (o) { $('#code').value = ''; $('#code-x').focus(); } }
    else if (t.id === 'code-x') { Store.setCode(''); $('#code').focus(); }
    else if (t.id === 'start-rx') { onlyRx = true; Store.setCode(''); $('#photo').focus({ preventScroll: true }); $('#checkout').scrollIntoView(); }
  });
  $('#code').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#code-go').click(); } });
  /* ---------- send ---------- */
  form.addEventListener('submit', (e) => {
    e.preventDefault(); if (done) return; const v = UI.values(form), err = [], l = Store.entries(), rx = needRx(), pick = v.way === 'pickup', w = where(), bad = rx ? Rules.rxDate(v.rxdate) : '', mobile = !onlyRx && !!PAY[(v.pay || '').toLowerCase()];
    if (rx) { if (!photos.length) err.push(['photo', 'Add a photo of the prescription']); if (v.doctor.length < 3) err.push(['doctor', 'Enter the doctor\'s name from the prescription']); if (bad) err.push(['rxdate', bad]); }
    if (v.name.length < 2) err.push(['name', 'Enter the patient\'s name']); if (!UI.phoneOk(v.phone)) err.push(['phone', 'Enter an 11 digit mobile number that starts with 01']);
    if (!pick) { if (!w) err.push(['area', 'Choose an area']); if (v.address.length < 6) err.push(['address', 'Enter the full address']); if (w === 'outside') l.filter((x) => x.product.cold).forEach((x) => err.push(['area', x.name + ' needs cold delivery. Choose an area inside Dhaka or pickup']));  }
    if (mobile && !/^[A-Za-z0-9]{6,20}$/.test(v.trx)) err.push(['trx', 'Enter the transaction ID from your ' + v.pay + ' message. Never enter a PIN']);
    if (!v.agree) err.push(['agree', 'Confirm the last line before you send']);
    if (!UI.report($('#errors'), err)) return;
    const m = math(), id = UI.ref(), F = UI.fields, area = pick ? 'Pickup at the shop' : v.area.split('|')[1], n = photos.length, payText = v.pay === 'Cash on delivery' && pick ? 'Cash at the shop' : v.pay;
    /* Long orders: shorten the note first, then list items by ID and quantity only, so every item stays in the message. */
    const cap = (t, n) => { const c = Array.from(t); return c.length > n ? c.slice(0, n).join('') + '…' : t; };
    const build = (short, note) => (k) => UI.lines('💊 MEDICINE ORDER — Ref: ' + id, F(['👤 Name', v.name], ['📞', UI.cleanPhone(v.phone)], ['📍 Area', area]), pick ? null : '🏠 Address: ' + v.address,
      '🧾 Items:', onlyRx ? 'Please read the items from my prescription' : l.slice(0, k).map((x, i) => (short ? x.id + ' x' + x.qty : (i + 1) + '. ' + x.name + ' × ' + x.qty + ' — ' + money(x.total) + (x.product.rxRequired ? ' (Rx)' : '') + ' [' + x.id + ']')).join('\n') || null, !onlyRx && k < l.length ? '+' + (l.length - k) + ' more items did not fit here. Please ask me for them' : null,
      rx ? '🖼️ Prescription: ' + n + (n === 1 ? ' photo' : ' photos') + ', sent next in this chat' : null, rx ? F(['🩺 Doctor', v.doctor], ['Dated', UI.fromIso(v.rxdate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })]) : null,
      '🚚 Delivery: ' + (pick ? 'Pickup · Free' : (w === 'inside' ? 'Inside Dhaka' : 'Outside Dhaka') + (onlyRx ? '' : ' · ' + (m.fee ? money(m.fee) : 'Free'))), m.cut ? '🏷️ Code: ' + Store.code + ' · −' + money(m.cut) : null,
      onlyRx ? '💰 Total: please confirm the price' : '💰 Total: ' + money(m.total) + ' · ' + payText + (mobile ? ' · TrxID: ' + v.trx : ''), note ? '📝 Note: ' + note : null, 'Time: ' + Rules.now().toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }));
    const fits = (f) => encodeURIComponent(f(l.length)).length <= 1800, tiers = [build(false, v.note), build(false, cap(v.note, 40)), build(true, cap(v.note, 40)), build(true, '')], text = UI.fit(tiers.find(fits) || tiers[3], l.length);
    if (v.keep) Store.savePerson({ name: v.name, phone: UI.cleanPhone(v.phone), area: pick ? '' : v.area, address: pick ? '' : v.address });
    done = true; const link = UI.send(text, { ref: id, total: onlyRx ? null : m.total });
    UI.success($('#checkout'), { title: 'Your order is ready to send', text: rx ? 'Two steps are left in WhatsApp.' : 'Press send in WhatsApp. The pharmacist confirms stock and delivery before anything leaves the shop.', ref: id, link: link,
      extra: rx ? '<ol class="next"><li>Press send on the message.</li><li>Attach ' + (n === 1 ? 'this photo' : 'these ' + n + ' photos') + ' in the same chat. This site cannot attach them for you.</li></ol><ul class="shots">' + photos.map((p, i) => '<li><img src="' + esc(p.url) + '" alt="Prescription photo ' + (i + 1) + '" width="120" height="150"></li>').join('') + '</ul><p class="hint">The pharmacist reads the prescription before we pack the order, and can say no.</p>' : '', actions: '<a class="btn btn-ghost" href="/#medicines">Continue shopping</a>' });
    const bar = $('.action-bar'); if (bar) bar.remove(); Store.clear();
  });
})();
