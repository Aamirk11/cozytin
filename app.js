// Menu. formValue must match the Google Form choice exactly, including trailing spaces.
const MULTI = 'Multiple quantity (Please clarify in the additional comments section)';
const NUTS = 'Contains dairy, eggs, wheat and soy. Baked in a kitchen that handles tree nuts.';
const TINS = [
  { id: 'brownbutter', name: 'Brown Butter M&M', price: 38, img: 'mm', until: '2026-12-27', when: 'Holiday special, December 16–27', formValue: 'Brown Butter M&M Tin ($38.00) ', short: 'Brown butter cookies, melted milk chocolate, red and green M&M’s.', allergy: 'Contains dairy, eggs, wheat and soy. M&M’s may contain peanuts. Baked in a kitchen that handles tree nuts.' },
  { id: 'product', name: 'Chicago Classic', price: 25, img: 'classic', formValue: 'The Chicago Classic ($25.00)', short: 'Gooey chocolate chip. Start here.', allergy: 'Contains dairy, eggs and wheat. May contain traces of tree nuts.' },
  { id: 'biscoff', name: 'Biscoff', price: 38, img: 'biscoff', formValue: 'Biscoff Tin ($38.00) ', short: 'Cookie butter in the dough, more on top.', allergy: NUTS },
  { id: 'cookiescream', name: 'Cookies & Cream', price: 35, img: 'cream', formValue: 'Cookies & Cream Tin ($35.00)', short: 'Crushed cookies and two kinds of chocolate.', allergy: NUTS },
  { id: 'doublechocolate', name: 'Double Chocolate', price: 30, img: 'double', formValue: MULTI, short: 'For chocolate people only.', allergy: 'Contains dairy, eggs and wheat. Ask us about nuts and other allergies before ordering.' },
  { id: 'brownie', name: 'S’mores', price: 30, img: 'smores', formValue: 'S’mores ($30.00)', short: 'Brownie and toasted marshmallow. Messy.', allergy: 'Contains dairy, eggs, wheat and hazelnut (Nutella). May contain traces of other tree nuts.' }
];
const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfWkr35_svcXOkk_MakDArKV3GDQg92Io_122muuZCdbleUPA/formResponse';
const $ = id => document.getElementById(id);
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
const tins = TINS.filter(t => !t.until || today <= t.until);
const byId = id => tins.find(t => t.id === id);
const cart = {};
const items = () => tins.filter(t => cart[t.id]);
const count = () => items().reduce((n, t) => n + cart[t.id], 0);
const total = () => items().reduce((n, t) => n + cart[t.id] * t.price, 0);
const esc = s => s.replace(/&/g, '&amp;');

// Where the visitor came from, so you can see what brings in orders.
const source = new URLSearchParams(location.search).get('utm_source') || (/instagram/i.test(navigator.userAgent + document.referrer) ? 'instagram' : /tiktok/i.test(navigator.userAgent + document.referrer) ? 'tiktok' : 'direct');

function render() {
  const addBtn = (t, big) => `<button class="${big ? 'btn' : 'add' + (cart[t.id] ? ' on' : '')}" data-add="${t.id}" aria-label="Add ${esc(t.name)}">${cart[t.id] ? cart[t.id] + ' in your order' : (big ? 'Get one, $' : 'Add, $') + t.price}</button>`;
  const special = tins.find(t => t.until);
  $('special').innerHTML = special ? `<p class="when">Only until December 27</p><button class="sp-name" data-open="${special.id}">${esc(special.name)}</button><p>${esc(special.short)}</p>${addBtn(special, true)}` : `<a class="btn" href="#tins">Pick a tin</a>`;
  $('menu').innerHTML = tins.filter(t => t !== special).map(t => `<li><button class="open" data-open="${t.id}"><img src="img/${t.img}.jpg" alt="" width="900" height="900"><span><b>${esc(t.name)}</b><small>${esc(t.short)}</small></span></button>${addBtn(t)}</li>`).join('');
  const n = count();
  $('bar').hidden = !n;
  $('bar-count').textContent = n + (n === 1 ? ' tin' : ' tins');
  $('bar-total').textContent = '$' + total();
  renderOrder();
}
function renderOrder() {
  $('lines').innerHTML = items().map(t => `<div class="line"><span>${esc(t.name)}</span><div class="qty"><button type="button" data-less="${t.id}" aria-label="Remove one ${esc(t.name)}">−</button><span>${cart[t.id]}</span><button type="button" data-add="${t.id}" aria-label="Add one ${esc(t.name)}">+</button></div><span>$${cart[t.id] * t.price}</span></div>`).join('') || '<p>Pick a tin to get started.</p>';
  const extra = count() && ['product', 'biscoff'].map(byId).find(t => !cart[t.id]);
  $('upsell').innerHTML = extra ? `<button type="button" data-add="${extra.id}"><img src="img/${extra.img}.jpg" alt=""><span>Add a <b>${esc(extra.name)}</b></span><b>+ $${extra.price}</b></button>` : '';
  $('total').textContent = '$' + total();
  $('send').textContent = count() ? 'Place order, $' + total() : 'Place order';
  const date = $('form').elements.date, limit = items().map(t => t.until).filter(Boolean).sort()[0];
  date.min = today;
  if (limit) date.max = limit; else date.removeAttribute('max');
}
function openTin(id) {
  const t = byId(id);
  if (!t) return;
  $('tin-pics').innerHTML = `<img src="img/${t.img}.jpg" alt="${esc(t.name)} tin"><img src="img/${t.img}-2.jpg" alt="${esc(t.name)} close up">`;
  $('tin-name').textContent = t.name; $('tin-price').textContent = '$' + t.price; $('tin-when').textContent = t.when || '';
  $('tin-desc').textContent = t.short; $('tin-allergy').textContent = t.allergy;
  $('tin-add').textContent = 'Add to order, $' + t.price; $('tin-add').dataset.add = id;
  $('tin').showModal(); $('tin').scrollTop = 0; $('tin-pics').scrollLeft = 0;
}
function openOrder() {
  if (!count()) return $('tins').scrollIntoView();
  $('form').hidden = false; $('done').hidden = true; $('err').textContent = '';
  $('order').showModal(); $('order').scrollTop = 0;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-add],[data-less],[data-open]');
  if (b?.dataset.add) { const id = b.dataset.add; cart[id] = Math.min((cart[id] || 0) + 1, 20); if (b.id === 'tin-add') $('tin').close(); render(); }
  else if (b?.dataset.less) { cart[b.dataset.less]--; render(); }
  else if (b) openTin(b.dataset.open);
  if (e.target.matches('.x') || e.target.matches('dialog')) e.target.closest('dialog').close();
});
$('open-order').onclick = $('bar').onclick = openOrder;
$('done-close').onclick = () => $('order').close();

$('form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target.elements, list = items();
  const fail = (el, msg) => { $('err').textContent = msg; if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); } };
  for (const el of e.target.querySelectorAll('input')) el.removeAttribute('aria-invalid');
  if (!list.length) return fail(null, 'Add a tin first.');
  if (!f.name.value.trim()) return fail(f.name, 'Add your name.');
  if (f.phone.value.replace(/\D/g, '').length < 10) return fail(f.phone, 'Add a 10-digit phone number so we can text you.');
  if (!f.date.value) return fail(f.date, 'Pick a pickup day.');
  if (f.date.value < today) return fail(f.date, 'That day has passed. Pick another one.');
  if (f.date.max && f.date.value > f.date.max) return fail(f.date, 'The holiday tin is only available through December 27.');
  const single = list.length === 1 && cart[list[0].id] === 1;
  const summary = list.map(t => `${cart[t.id]} x ${t.name}`).join(', ');
  const fields = {
    'entry.263938668': f.name.value.trim(), 'entry.419973456': f.phone.value.trim(),
    'entry.1584277157': single ? list[0].formValue : MULTI, 'entry.1023560349': f.date.value,
    'entry.690128971': [`ORDER: ${summary}`, `TOTAL: $${total()}`, `TEXT LIST: ${f.texts.checked ? 'YES' : 'no'}`, `FROM: ${source.slice(0, 40)}`, f.note.value.trim() && `NOTE: ${f.note.value.trim()}`].filter(Boolean).join(' | ')
  };
  const post = document.createElement('form');
  post.method = 'POST'; post.action = FORM; post.target = 'gf'; post.hidden = true;
  for (const [k, v] of Object.entries(fields)) { const i = document.createElement('input'); i.name = k; i.value = v; post.append(i); }
  document.body.append(post); post.submit(); post.remove();
  $('done-text').textContent = `Thanks, ${f.name.value.trim().split(' ')[0]}. ${summary}, $${total()}. We’ll text ${f.phone.value.trim()} to confirm your pickup.`;
  for (const k in cart) delete cart[k];
  e.target.reset(); render();
  $('form').hidden = true; $('done').hidden = false; $('order').scrollTop = 0;
});
render();
const hash = () => byId(location.hash.slice(1)) && !$('tin').open && openTin(location.hash.slice(1));
addEventListener('hashchange', hash); hash();
