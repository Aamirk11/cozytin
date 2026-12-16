// The menu. Cards, product pages, navigation and the order form are all built from this list.
// formValue must match the Google Form choice exactly, including trailing spaces.
const cozyHash = location.hash.slice(1);
const COZY_MULTI = 'Multiple quantity (Please clarify in the additional comments section)';
const COZY_NUTS = 'Contains dairy, eggs, wheat and soy. Baked in a kitchen that also handles tree nuts.';
const cozyToday = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
const cozyProducts = [
  { id: 'brownbutter', color: '#0d4a2c', on: '#fff', hook: 'It smells like December.', name: 'Brown Butter M&M', price: 38, until: '2026-12-27', label: 'Holiday Special · Dec 16–27', formValue: 'Brown Butter M&M Tin ($38.00) ', images: ['brown-butter-mm.jpg', 'brown-butter-mm-2.jpg'], short: 'Melted milk chocolate, red and green M&M’s', description: 'Soft brown butter cookies topped with melted milk chocolate and red and green M&M’s. Here for the holidays only.', ingredients: 'Brown butter, farm eggs, M&M’s, milk chocolate, unbleached flour.', allergens: 'Contains dairy, eggs, wheat and soy. M&M’s may contain peanuts. Baked in a kitchen that also handles tree nuts.' },
  { id: 'product', color: '#b3261e', on: '#fff', hook: 'Start here. Everyone does.', review: ['I got the classic tin and it was so good! My family loved it and I’ll definitely be ordering more', 'Anne'], name: 'The Chicago Classic', price: 25, label: 'Best Seller', formValue: 'The Chicago Classic ($25.00)', images: ['productimagenew.png', 'hero-tins.png'], short: 'Gooey chocolate chip. Where everyone starts.', description: 'Golden, crusted edges, a soft gooey center, and chocolate chips through every layer.', ingredients: 'Real butter, farm eggs, chocolate chips, pure vanilla, unbleached flour, sea salt. No preservatives.', allergens: 'Contains dairy, eggs and wheat. May contain traces of tree nuts.' },
  { id: 'biscoff', color: '#eda63a', on: '#2b1505', hook: 'Cookie butter in it. Cookie butter on it.', review: ['THE BISCOFF TIN WAS SOOO GOOD!! YOU GUYS HAVE TO TRY IT', 'Maria'], name: 'Biscoff', price: 38, formValue: 'Biscoff Tin ($38.00) ', images: ['biscoff.jpg', 'biscoff-2.jpg'], short: 'Cookie butter inside. More on top.', description: 'Cookie butter baked into the dough and dolloped on top, with white chocolate, milk chocolate drops and a Biscoff crumb.', ingredients: 'Real butter, farm eggs, Biscoff cookie butter, Biscoff crumb, white chocolate, milk chocolate, unbleached flour. No preservatives.', allergens: COZY_NUTS },
  { id: 'cookiescream', color: '#23242b', on: '#fff', hook: 'Cookies, inside cookies.', name: 'Cookies & Cream', price: 35, formValue: 'Cookies & Cream Tin ($35.00)', images: ['cookies-cream.jpg', 'cookies-cream-2.jpg', 'cookies-cream-4.jpg'], short: 'Cookies, inside cookies.', description: 'Packed with crushed cookies and white chocolate, then finished with melted milk chocolate.', ingredients: 'Real butter, farm eggs, crushed cookies, white chocolate, milk chocolate, unbleached flour.', allergens: COZY_NUTS },
  { id: 'doublechocolate', color: '#43210f', on: '#fff', hook: 'For chocolate people only.', name: 'Double Chocolate', price: 30, formValue: COZY_MULTI, images: ['double-chocolate.jpg', 'double-chocolate-closeup.jpg'], focus: '50% 92%', short: 'For chocolate people only.', description: 'Rich chocolate cookies with melted chocolate on top.', allergens: 'Contains dairy, eggs and wheat. Please ask us about nuts and other allergies before ordering.' },
  { id: 'brownie', color: '#bf3f0b', on: '#fff', hook: 'You will need a napkin.', name: 'S’mores', price: 30, formValue: 'S’mores ($30.00)', images: ['brownie-2.jpg', 'brownie-1.jpg'], short: 'Brownie and marshmallow. Messy.', description: 'Fudgy double chocolate brownie loaded with gooey toasted marshmallow.', ingredients: 'Real butter, farm eggs, double cocoa, pure vanilla, toasted marshmallow, sea salt. No preservatives.', allergens: 'Contains dairy, eggs, wheat and hazelnut (Nutella). May contain traces of other tree nuts.' }
].filter(product => !product.until || cozyToday <= product.until);

const COZY_MASCOT = `<span class="mascot"><svg class="hat" viewBox="0 0 120 84" aria-hidden="true"><path d="M14 66C22 30 48 6 84 12c16 3 24 16 24 30-8-8-16-10-22-8 8 10 12 20 14 30z" fill="#c4161c"/><rect x="6" y="60" width="102" height="20" rx="10" fill="#fff"/><circle cx="108" cy="46" r="11" fill="#fff"/></svg><img src="images/mascot.png" alt=""></span>`;
const COZY_FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfWkr35_svcXOkk_MakDArKV3GDQg92Io_122muuZCdbleUPA/formResponse';
const cozyCart = {};
const cozyEl = id => document.getElementById(id);
const cozyEsc = text => text.replace(/&/g, '&amp;');
const cozyItems = () => cozyProducts.filter(product => cozyCart[product.id]);
const cozyCount = () => cozyItems().reduce((sum, product) => sum + cozyCart[product.id], 0);
const cozyTotal = () => cozyItems().reduce((sum, product) => sum + cozyCart[product.id] * product.price, 0);
const cozyVisitor = navigator.userAgent + document.referrer;
const cozySource = new URLSearchParams(location.search).get('utm_source') || (/instagram/i.test(cozyVisitor) ? 'instagram' : /tiktok/i.test(cozyVisitor) ? 'tiktok' : 'direct');

const cozyVars = product => `--tin:${product.color};--on:${product.on};--focus:${product.focus || '50% 50%'}`;
function cozyDaysLeft(product) {
  const days = Math.round((Date.parse(product.until) - Date.parse(cozyToday)) / 864e5);
  return days > 1 ? days + ' days left' : days === 1 ? 'Last day is tomorrow' : 'Last day';
}

function goHome(sectionId) {
  if (!cozyEl('page-home').classList.contains('active')) goPage('home');
  setTimeout(() => cozyEl(sectionId).scrollIntoView({ behavior: 'smooth' }), 120);
}
function goOrder() { goHome(cozyCount() ? 'contact-s' : 'products'); }

function cozyStepper(product, addLabel) {
  const count = cozyCart[product.id] || 0, name = cozyEsc(product.name);
  if (!count && addLabel) return `<button type="button" class="btn-p add-btn" data-step="1" data-id="${product.id}" aria-label="Add ${name}">${addLabel}</button>`;
  return `<div class="stepper"><button type="button" data-step="-1" data-id="${product.id}" aria-label="Remove one ${name}" ${count ? '' : 'disabled'}>−</button><span>${count}</span><button type="button" data-step="1" data-id="${product.id}" aria-label="Add one ${name}">+</button></div>`;
}

function cozyRender() {
  document.querySelectorAll('[data-stepper]').forEach(slot => {
    const product = cozyProducts.find(item => item.id === slot.dataset.stepper);
    slot.innerHTML = cozyStepper(product, slot.dataset.label);
  });
  const count = cozyCount(), total = cozyTotal();
  cozyEl('order-total').textContent = '$' + total;
  cozyEl('gf-submit').textContent = count ? 'Place order · $' + total : 'Place order';
  cozyEl('order-bar').hidden = !count;
  cozyEl('order-bar').innerHTML = `<span>${count} ${count === 1 ? 'tin' : 'tins'} · $${total}</span><span>Checkout</span>`;
  const date = cozyEl('gf-date'), limit = cozyItems().map(product => product.until).filter(Boolean)[0];
  date.min = cozyToday;
  if (limit) date.max = limit; else date.removeAttribute('max');
}

function cozyCard(product) {
  return `<article class="prod-card" style="${cozyVars(product)}"><button class="card-open" onclick="goPage('${product.id}')"><div class="prod-card-img"><img loading="lazy" src="images/${product.images[0]}" alt="${cozyEsc(product.name)} tin">${product.label ? `<div class="prod-card-badge">${product.label.split(' · ')[0]}</div>` : ''}</div><h2 class="prod-card-name">${cozyEsc(product.name)}</h2><p class="prod-card-desc">${cozyEsc(product.short)}</p></button><div class="card-foot"><span class="prod-card-price">$${product.price}</span><div data-stepper="${product.id}" data-label="Add"></div></div></article>`;
}

function cozyPage(product) {
  const name = cozyEsc(product.name), others = cozyProducts.filter(item => item !== product).slice(0, 3);
  const row = (title, text) => text ? `<div class="ac-item"><button class="ac-btn" onclick="toggleAcc(this)">${title}<svg class="ac-chev" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="m6 9 6 6 6-6"/></svg></button><div class="ac-body"><div class="ac-content">${cozyEsc(text)}</div></div></div>` : '';
  return `<nav class="nav"><div class="ngroup"><button class="ham" onclick="openDrawer()" aria-label="Menu"><span></span><span></span><span></span></button></div><div class="ngroup mid"><div class="logo" onclick="goPage('home')"><img src="images/nav-logo.png" alt="CozyTin" class="nav-logo-img"></div></div><div class="ngroup end"><button class="nav-order" onclick="goOrder()">Order</button></div></nav>
  <div class="tin-page"><button class="tin-back" onclick="goHome('products')">‹ All tins</button><div class="tin-main">
    <div class="tin-pics">${product.images.map((image, index) => `<img ${index ? 'loading="lazy"' : ''} src="images/${image}" alt="${name} tin, photo ${index + 1}">`).join('')}</div>
    <div class="tin-info">${product.until ? `<div class="pd-badge holiday-badge">Holiday Special · ${cozyDaysLeft(product)}</div>` : product.label ? `<div class="pd-badge">${product.label}</div>` : ''}
      <h1 class="pd-name">${name}</h1><p class="tin-hook">${cozyEsc(product.hook)}</p>
      <p class="pd-desc">${cozyEsc(product.description)}</p>
      <div class="tin-add" data-stepper="${product.id}" data-label="Get the tin · $${product.price}"></div>
      ${product.review ? `<figure class="tin-review"><blockquote>“${product.review[0]}”</blockquote><figcaption>${product.review[1]}, ★★★★★</figcaption></figure>` : ''}
      <p class="tin-allergy"><strong>Allergens:</strong> ${cozyEsc(product.allergens)} Questions? <a href="mailto:thecozytin@gmail.com">Email us</a>.</p>
      <div class="accord">${row('What goes in', product.ingredients)}${row('Pickup', 'Baked to order and picked up in Morton Grove, IL. We text you to confirm a time, and you pay by Zelle.')}${row('Storing and warming', product.id === 'brownie' ? 'Best the same day. To warm it up, microwave for 15–20 seconds, or put the tin (no lid) in the oven at 300°F for 5 minutes.' : 'Best the day you pick it up. Warm a cookie for 10–15 seconds. Keep the tin covered at room temperature for up to 2 days, or refrigerate it for longer.')}</div>
    </div></div>
    <h2 class="more-h">One for them. One for you.</h2><div class="products-wrap more">${others.map(cozyCard).join('')}</div></div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  const special = cozyProducts.find(product => product.until);
  cozyEl('banner').hidden = Boolean(special);
  document.body.classList.toggle('no-holiday', !special);
  if (special) {
    const name = cozyEsc(special.name);
    cozyEl('weekly-special').innerHTML = `<section class="brownie-s weekly-feature holiday"><div class="holiday-lights" aria-hidden="true">${'<i></i>'.repeat(24)}</div><div class="holiday-snow" aria-hidden="true">${'<i></i>'.repeat(14)}</div><div class="holiday-head"><h2 class="holiday-title"><span>Holiday</span> <span>Special</span></h2><div class="holiday-date">December 16th–27th</div><p class="holiday-left">${cozyDaysLeft(special)}</p></div><div class="brownie-inner"><div class="brownie-imgs">${special.images.map(image => `<div class="brownie-img-wrap" onclick="goPage('${special.id}')"><img src="images/${image}" alt="${name} tin"></div>`).join('')}</div><div class="brownie-text"><div class="holiday-name"><h3 class="brownie-h">${name} <em>Tin, $${special.price}</em></h3>${COZY_MASCOT}</div><p class="brownie-body">${cozyEsc(special.description)}</p><div class="holiday-cta"><div data-stepper="${special.id}" data-label="Add to order · $${special.price}"></div><button class="holiday-link" onclick="goPage('${special.id}')">See the tin</button></div></div></div></section>`;
  }
  cozyEl('menu').innerHTML = cozyProducts.filter(product => product !== special).map(cozyCard).join('');
  const pair = [special || cozyProducts.find(product => product.id === 'biscoff'), cozyProducts.find(product => product.id === 'product')];
  cozyEl('pair').innerHTML = `<div class="pair-pics">${pair.map(product => `<img loading="lazy" src="images/${product.images[0]}" alt="${cozyEsc(product.name)} tin">`).join('')}</div><div class="pair-text"><h2>One for them.<br>One for you.</h2><p>${pair.map(product => cozyEsc(product.name)).join(' + ')}</p><button type="button" class="pair-btn" data-pair="${pair.map(product => product.id).join()}">Add both · $${pair.reduce((sum, product) => sum + product.price, 0)}</button></div>`;
  cozyEl('drawer-tins').innerHTML = cozyProducts.map(product => `<button class="ditem" onclick="goPage('${product.id}');closeDrawer()">${cozyEsc(product.name)}<span class="dprice">$${product.price}</span></button>`).join('');
  cozyEl('order-lines').innerHTML = cozyProducts.map(product => `<div class="order-line"><img src="images/${product.images[0]}" alt="" loading="lazy"><span>${cozyEsc(product.name)}<small>$${product.price}</small></span><div data-stepper="${product.id}"></div></div>`).join('');
  cozyProducts.forEach(product => {
    const page = document.createElement('div');
    page.className = 'page page-tin'; page.style.cssText = cozyVars(product); page.id = 'page-' + product.id; page.innerHTML = cozyPage(product);
    cozyEl('toast').before(page);
  });
  cozyRender();
  // These pages did not exist yet when the router first checked the link.
  if (cozyProducts.some(product => product.id === cozyHash)) {
    history.replaceState({ page: cozyHash }, '', '#' + cozyHash);
    goPage(cozyHash, true);
  }

  document.addEventListener('click', event => {
    const both = event.target.closest('[data-pair]');
    if (both) {
      both.dataset.pair.split(',').forEach(id => { cozyCart[id] = Math.min(20, (cozyCart[id] || 0) + 1); });
      cozyEl('order-form').hidden = false; cozyEl('order-done').hidden = true;
      return cozyRender();
    }
    const button = event.target.closest('[data-step]');
    if (!button) return;
    const id = button.dataset.id;
    cozyCart[id] = Math.max(0, Math.min(20, (cozyCart[id] || 0) + Number(button.dataset.step)));
    cozyEl('order-form').hidden = false; cozyEl('order-done').hidden = true;
    cozyRender();
  });

  // The sticky bar steps aside while the order form is on screen.
  new IntersectionObserver(([entry]) => cozyEl('order-bar').classList.toggle('away', entry.isIntersecting)).observe(cozyEl('contact-s'));

  cozyEl('order-form').addEventListener('submit', event => {
    event.preventDefault();
    const name = cozyEl('gf-name'), phone = cozyEl('gf-phone'), date = cozyEl('gf-date'), items = cozyItems();
    const fail = (message, field) => { cozyEl('order-err').textContent = message; if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); } };
    [name, phone, date].forEach(field => field.removeAttribute('aria-invalid'));
    if (!items.length) return fail('Add at least one tin above.');
    if (!name.value.trim()) return fail('Add your name.', name);
    if (phone.value.replace(/\D/g, '').length < 10) return fail('Add a 10-digit phone number so we can text you.', phone);
    if (!date.value || date.value < cozyToday) return fail('Pick a pickup day.', date);
    if (date.max && date.value > date.max) return fail('The holiday tin is only available through December 27.', date);
    cozyEl('order-err').textContent = '';
    const single = items.length === 1 && cozyCart[items[0].id] === 1;
    const summary = items.map(product => `${cozyCart[product.id]} x ${product.name}`).join(', ');
    const note = cozyEl('gf-comments').value.trim();
    const fields = {
      'entry.263938668': name.value.trim(), 'entry.419973456': phone.value.trim(),
      'entry.1584277157': single ? items[0].formValue : COZY_MULTI, 'entry.1023560349': date.value,
      'entry.690128971': ['ORDER: ' + summary, 'TOTAL: $' + cozyTotal(), 'TEXT LIST: ' + (cozyEl('gf-texts').checked ? 'YES' : 'no'), 'FROM: ' + cozySource.slice(0, 40), note && 'NOTE: ' + note].filter(Boolean).join(' | ')
    };
    const form = document.createElement('form');
    form.method = 'POST'; form.action = COZY_FORM; form.target = 'gf-hidden-iframe'; form.hidden = true;
    Object.entries(fields).forEach(([key, value]) => { const input = document.createElement('input'); input.name = key; input.value = value; form.append(input); });
    document.body.append(form); form.submit(); form.remove();
    cozyEl('order-done-text').textContent = `Thanks, ${name.value.trim().split(' ')[0]}. ${summary}, $${cozyTotal()}. We’ll text ${phone.value.trim()} to confirm your pickup.`;
    Object.keys(cozyCart).forEach(id => delete cozyCart[id]);
    event.target.reset(); cozyRender();
    cozyEl('order-form').hidden = true; cozyEl('order-done').hidden = false;
    cozyEl('contact-s').scrollIntoView({ behavior: 'smooth' });
  });
});
