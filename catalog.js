const cozyInitialHash = window.location.hash.slice(1);
window.cozyProducts = [
  { id: 'product', name: 'The Chicago Classic', price: 25, formValue: 'The Chicago Classic ($25.00)' },
  { id: 'brownie', name: "S'mores", price: 30, formValue: 'S’mores ($30.00)' },
  { id: 'doublechocolate', name: 'Double Chocolate', price: 30, formValue: 'Multiple quantity (Please clarify in the additional comments section)', orderNote: 'Requested tin: Double Chocolate — $30 per tin.', image: 'double-chocolate.jpg', detail: 'double-chocolate-closeup.jpg', description: 'Rich chocolate cookies with melted chocolate, baked from scratch in our signature tin. A regular favorite, always available.' },
  { id: 'cookiescream', name: 'Cookies & Cream', price: 35, formValue: 'Cookies & Cream Tin ($35.00)' },
  { id: 'biscoff', name: 'Biscoff', price: 38, formValue: 'Biscoff Tin ($38.00) ' },
  { id: 'brownbutter', name: 'Brown Butter M&M', price: 38, formValue: 'Brown Butter M&M Tin ($38.00) ', image: 'brown-butter-mm.jpg', detail: 'brown-butter-mm-2.jpg', weekly: true, hasPage: true, description: 'Brown butter cookies topped with melted milk chocolate and red and green M&M’s. Our holiday special — available December 16th–27th only.' }
];

function orderCozyProduct(productId) {
  goPage('home');
  const select = document.getElementById('gf-tin');
  select.value = window.cozyProducts.find(product => product.id === productId).formValue;
  updateHomeOrderBtn(select);
  document.getElementById('contact-s').scrollIntoView({ behavior: 'smooth' });
}

function cozyPrice(product) {
  return product.price === null ? 'Price TBD' : '$' + product.price;
}

document.addEventListener('DOMContentLoaded', () => {
  const select = document.getElementById('gf-tin');
  select.replaceChildren(new Option('Choose your tin...', ''));
  window.cozyProducts.forEach(product => select.add(new Option(product.name + ' — ' + cozyPrice(product) + (product.weekly ? ' · Holiday Special' : ''), product.formValue)));
  const weekly = window.cozyProducts.find(product => product.weekly);
  document.getElementById('weekly-status').textContent = weekly.name + ' Tin — Holiday Special, Dec 16–27 · ' + cozyPrice(weekly);
  document.getElementById('weekly-special').innerHTML = `<section class="brownie-s weekly-feature holiday"><div class="holiday-lights" aria-hidden="true">${'<i></i>'.repeat(24)}</div><div class="holiday-snow" aria-hidden="true">${'<i></i>'.repeat(14)}</div><div class="holiday-head"><h2 class="holiday-title"><span>Holiday</span> <span>Special</span></h2><div class="holiday-date">December 16th–27th</div></div><div class="brownie-inner"><div class="brownie-text"><h3 class="brownie-h">${weekly.name}<br><em>Tin · ${cozyPrice(weekly)}</em></h3><p class="brownie-body">${weekly.description}</p><button class="btn-p holiday-btn" onclick="orderCozyProduct('${weekly.id}')">Order ${weekly.name} — ${cozyPrice(weekly)}</button></div><div class="brownie-imgs"><div class="brownie-img-wrap"><img src="images/${weekly.image}" alt="${weekly.name} Tin"></div><div class="brownie-img-wrap"><img src="images/${weekly.detail}" alt="${weekly.name} Tin close-up"></div></div></div></section>`;
  window.cozyProducts.filter(product => product.image && !product.hasPage).forEach(product => {
    const card = document.createElement('div');
    card.className = 'prod-card';
    card.innerHTML = `<div class="prod-card-img"><img loading="lazy" src="images/${product.image}" alt="${product.name} Tin"><div class="prod-card-badge">${product.weekly ? 'Weekly Special' : 'Always Available'}</div></div><div class="prod-card-body"><div class="prod-card-tag">${product.weekly ? 'Limited this week' : 'Signature Flavor'}</div><h2 class="prod-card-name">${product.name}<br><em>Tin</em></h2><div class="prod-card-price">${cozyPrice(product)}</div><p class="prod-card-desc">${product.description}</p><div class="prod-card-foot"><button class="btn-p" onclick="orderCozyProduct('${product.id}')">${product.price === null ? 'Request Your Tin — Price TBD' : 'Order Now — ' + cozyPrice(product)}</button></div></div>`;
    document.querySelector('.products-wrap').appendChild(card);
    const page = document.createElement('div');
    page.className = 'page';
    page.id = 'page-' + product.id;
    page.innerHTML = `<nav class="nav"><button class="btn-o" onclick="goPage('home')">← Home</button></nav><section class="brownie-s"><div class="brownie-inner"><div><div class="ey">${product.weekly ? 'Limited weekly special' : 'Signature Flavor · Always Available'}</div><h1 class="brownie-h">${product.name} Tin</h1><p class="prod-card-price">${cozyPrice(product)}</p><p class="brownie-body">${product.description}</p><button class="btn-p" onclick="orderCozyProduct('${product.id}')">${product.price === null ? 'Request Your Tin — Price TBD' : 'Order Now — ' + cozyPrice(product)}</button><p>We’ll text you to confirm your order, price, and pickup time.</p></div><div class="brownie-imgs"><div class="brownie-img-wrap"><img src="images/${product.image}" alt="${product.name} Tin"></div><div class="brownie-img-wrap"><img src="images/${product.detail}" alt="${product.name} Tin close-up"></div></div></div></section>`;
    document.body.appendChild(page);
    const navButton = document.createElement('button');
    navButton.className = 'ditem';
    navButton.textContent = product.name + (product.weekly ? ' · Weekly Special' : '');
    navButton.onclick = () => { goPage(product.id); closeDrawer(); };
    document.querySelector('#drawer .dsep').before(navButton);
  });
  const hash = cozyInitialHash;
  if (window.cozyProducts.some(product => product.image && product.id === hash)) goPage(hash, true);
});
