const PRODUCTS = [
  { id: 1, name: 'Капучино', desc: 'Двойной эспрессо и бархатное молоко', price: 220, cat: 'coffee', emoji: '☕', bg: '#f3dcc4' },
  { id: 2, name: 'Флэт уайт', desc: 'Больше кофе, меньше молока', price: 240, cat: 'coffee', emoji: '🥛', bg: '#efe2d2' },
  { id: 3, name: 'Раф лавандовый', desc: 'Сливки, ваниль и лаванда', price: 290, cat: 'coffee', emoji: '💜', bg: '#e8def0' },
  { id: 4, name: 'Колд брю', desc: 'Холодное заваривание 16 часов', price: 260, cat: 'coffee', emoji: '🧊', bg: '#dceaf0' },
  { id: 5, name: 'Эспрессо-тоник', desc: 'Эспрессо, тоник и апельсин', price: 270, cat: 'coffee', emoji: '🍊', bg: '#fbe1c8' },
  { id: 6, name: 'Матча латте', desc: 'Японский чай матча на молоке', price: 280, cat: 'tea', emoji: '🍵', bg: '#dfeed7' },
  { id: 7, name: 'Облепиховый чай', desc: 'Облепиха, мёд, имбирь', price: 250, cat: 'tea', emoji: '🫖', bg: '#fbe7c4' },
  { id: 8, name: 'Чизкейк Нью-Йорк', desc: 'Классика на сливочном сыре', price: 320, cat: 'dessert', emoji: '🍰', bg: '#fdeee4' },
  { id: 9, name: 'Круассан', desc: 'Французское сливочное тесто', price: 180, cat: 'dessert', emoji: '🥐', bg: '#f7e4c6' },
  { id: 10, name: 'Брауни', desc: 'Тёмный шоколад и грецкий орех', price: 210, cat: 'dessert', emoji: '🍫', bg: '#ead8cc' },
  { id: 11, name: 'Сырники', desc: 'Со сметаной и ягодным соусом', price: 350, cat: 'breakfast', emoji: '🥞', bg: '#fbefd6' },
  { id: 12, name: 'Авокадо-тост', desc: 'Цельнозерновой хлеб, яйцо пашот', price: 420, cat: 'breakfast', emoji: '🥑', bg: '#e3f0d8' },
];
const FREE_DELIVERY = 1000, DELIVERY_PRICE = 150;
const $ = s => document.querySelector(s);
const rub = n => n.toLocaleString('ru-RU') + ' ₽';

let cart = JSON.parse(localStorage.getItem('bb-cart') || '{}');
let category = 'all', query = '';

function renderProducts() {
  const list = PRODUCTS.filter(p => (category === 'all' || p.cat === category) && p.name.toLowerCase().includes(query));
  $('#products').innerHTML = list.length ? list.map(p => `
    <article class="product">
      <div class="product__img" style="background:${p.bg}">${p.emoji}</div>
      <div class="product__body">
        <h3>${p.name}</h3><p>${p.desc}</p>
        <div class="product__foot"><span class="product__price">${rub(p.price)}</span>
        <button class="add" data-id="${p.id}" aria-label="Добавить">+</button></div>
      </div>
    </article>`).join('') : '<p class="empty">Ничего не найдено 😔</p>';
}

function renderCart() {
  const ids = Object.keys(cart);
  const count = ids.reduce((s, id) => s + cart[id], 0);
  const sum = ids.reduce((s, id) => s + PRODUCTS.find(p => p.id == id).price * cart[id], 0);
  const delivery = sum === 0 || sum >= FREE_DELIVERY ? 0 : DELIVERY_PRICE;
  $('#cartCount').textContent = count;
  $('#cartItems').innerHTML = ids.length ? ids.map(id => {
    const p = PRODUCTS.find(x => x.id == id);
    return `<div class="cart-item"><span class="cart-item__emoji">${p.emoji}</span>
      <div><h4>${p.name}</h4><small>${rub(p.price)} × ${cart[id]}</small></div>
      <div class="qty"><button data-dec="${id}">−</button>${cart[id]}<button data-inc="${id}">+</button></div></div>`;
  }).join('') : '<p class="empty">Корзина пуста</p>';
  $('#cartDelivery').textContent = delivery ? rub(delivery) : (sum ? 'Бесплатно' : '0 ₽');
  $('#cartTotal').textContent = rub(sum + delivery);
  localStorage.setItem('bb-cart', JSON.stringify(cart));
}

function change(id, d) {
  cart[id] = (cart[id] || 0) + d;
  if (cart[id] <= 0) delete cart[id];
  renderCart();
}

function toast(text) {
  const t = $('#toast');
  t.textContent = text; t.classList.add('show');
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove('show'), 2500);
}

function toggleCart(open) {
  $('#cart').classList.toggle('open', open);
  $('#overlay').classList.toggle('show', open);
}

$('#products').addEventListener('click', e => {
  const id = e.target.dataset.id;
  if (!id) return;
  change(id, 1);
  toast(`${PRODUCTS.find(p => p.id == id).name} добавлен в корзину`);
  const btn = $('#cartBtn'); btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
});
$('#cartItems').addEventListener('click', e => {
  if (e.target.dataset.inc) change(e.target.dataset.inc, 1);
  if (e.target.dataset.dec) change(e.target.dataset.dec, -1);
});
$('#filters').addEventListener('click', e => {
  if (!e.target.dataset.cat) return;
  document.querySelectorAll('#filters button').forEach(b => b.classList.remove('active'));
  e.target.classList.add('active');
  category = e.target.dataset.cat;
  renderProducts();
});
$('#search').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); renderProducts(); });
$('#cartBtn').addEventListener('click', () => toggleCart(true));
$('#cartClose').addEventListener('click', () => toggleCart(false));
$('#overlay').addEventListener('click', () => toggleCart(false));
$('#checkout').addEventListener('click', () => {
  if (!Object.keys(cart).length) return toast('Добавьте что-нибудь в корзину');
  cart = {}; renderCart(); toggleCart(false);
  toast('Заказ оформлен! Курьер будет через 30 минут ☕');
});

renderProducts();
renderCart();
