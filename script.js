
// Util: currency formatter
const fmt = n => new Intl.NumberFormat('id-ID', { style:'currency', currency:'IDR', maximumFractionDigits:0 }).format(n);

// State
const STORAGE_CART = 'rebasa_cart_v1';
const STORAGE_TESTI = 'rebasa_testi_v1';

// Load & save helpers
const loadCart = () => JSON.parse(localStorage.getItem(STORAGE_CART) || '{}');
const saveCart = (cart) => localStorage.setItem(STORAGE_CART, JSON.stringify(cart));

const loadTesti = () => JSON.parse(localStorage.getItem(STORAGE_TESTI) || '[]');
const saveTesti = (list) => localStorage.setItem(STORAGE_TESTI, JSON.stringify(list));

// Init
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();

  // Slider buttons
  const slider = document.getElementById('slider');
  document.getElementById('prevBtn').onclick = () => slider.scrollBy({left: -240, behavior:'smooth'});
  document.getElementById('nextBtn').onclick = () => slider.scrollBy({left: 240, behavior:'smooth'});

  // Products -> add to cart
  const productPrices = {
    'body-scrub': 89000,
    'aroma-oil': 129000,
    'massage-cream': 149000,
    'facial-kit': 199000,
    'relax-candle': 99000,
  };
  document.querySelectorAll('.slide .addCart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.currentTarget.closest('.slide');
      const id = card.dataset.id;
      const name = card.dataset.name;
      const price = productPrices[id] || 0;
      const cart = loadCart();
      cart[id] = cart[id] || { id, name, price, qty: 0 };
      cart[id].qty += 1;
      saveCart(cart);
      updateCartCount();
      btn.textContent = 'Ditambahkan ✓';
      setTimeout(()=> btn.textContent = 'Tambah ke Keranjang', 1000);
    });
  });

  // Cart modal
  const cartBtn = document.getElementById('cartBtn');
  const cartModal = document.getElementById('cartModal');
  const cartItems = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');

  cartBtn.addEventListener('click', () => {
    renderCart();
    cartModal.showModal();
  });

  document.getElementById('modalCheckout').addEventListener('click', (e) => {
    e.preventDefault();
    handleCheckout();
  });

  // Page checkout button
  document.getElementById('checkoutBtn').addEventListener('click', handleCheckout);

  // Testimoni
  renderTestimoni();
  document.getElementById('testimoniForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nama = document.getElementById('nama').value.trim();
    const rating = document.getElementById('rating').value || '⭐⭐⭐⭐';
    const pesan = document.getElementById('pesan').value.trim();
    if(!nama || !pesan){ return; }
    const list = loadTesti();
    list.unshift({ nama, rating, pesan, t: Date.now() });
    saveTesti(list);
    e.target.reset();
    renderTestimoni();
  });

  // Kritik & saran (local-only for demo)
  document.getElementById('saranForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const nama = document.getElementById('saranNama').value.trim();
    const pesan = document.getElementById('saranPesan').value.trim();
    if(!pesan) return;
    const toast = document.getElementById('saranToast');
    toast.hidden = false;
    setTimeout(()=> toast.hidden = true, 2000);
    e.target.reset();
    // In real project: send to backend via fetch('/api/saran', {method:'POST', body:JSON.stringify({nama, pesan})})
    console.log('Kritik/Saran:', {nama, pesan});
  });

  // initial
  updateCartCount();
});

function renderCart(){
  const cart = loadCart();
  const items = Object.values(cart);
  const wrap = document.getElementById('cartItems');
  wrap.innerHTML = '';
  let total = 0;
  if(items.length === 0){
    wrap.innerHTML = '<p>Keranjang kosong.</p>';
  }else{
    items.forEach(it => {
      total += it.price * it.qty;
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = \`
        <div>
          <strong>\${it.name}</strong><br>
          <small>\${fmt(it.price)}</small>
        </div>
        <div class="qty">
          <button aria-label="Kurangi">-</button>
          <span>\${it.qty}</span>
          <button aria-label="Tambah">+</button>
          <button aria-label="Hapus" title="Hapus">🗑️</button>
        </div>
      \`;
      const [btnMinus, , btnPlus, btnDel] = row.querySelectorAll('button');
      btnMinus.onclick = () => changeQty(it.id, -1);
      btnPlus.onclick = () => changeQty(it.id, +1);
      btnDel.onclick = () => removeItem(it.id);
      wrap.appendChild(row);
    });
  }
  document.getElementById('cartTotal').textContent = fmt(total);
}

function changeQty(id, d){
  const cart = loadCart();
  if(!cart[id]) return;
  cart[id].qty += d;
  if(cart[id].qty <= 0){ delete cart[id]; }
  saveCart(cart);
  updateCartCount();
  renderCart();
}

function removeItem(id){
  const cart = loadCart();
  delete cart[id];
  saveCart(cart);
  updateCartCount();
  renderCart();
}

function updateCartCount(){
  const cart = loadCart();
  const totalQty = Object.values(cart).reduce((s,it)=> s+it.qty, 0);
  document.getElementById('cartCount').textContent = totalQty;
}

function handleCheckout(){
  const cart = loadCart();
  const items = Object.values(cart);
  if(items.length === 0){
    alert('Keranjang kosong!');
    return;
  }
  const ringkasan = items.map(it => \`\${it.name} x\${it.qty}\`).join(', ');
  alert('Checkout berhasil!\n' + ringkasan);
  // Clear cart after checkout (demo)
  localStorage.removeItem(STORAGE_CART);
  updateCartCount();
  const modal = document.getElementById('cartModal');
  if(modal.open) modal.close();
  renderCart();
}

// ---- Testimonials ----
async function renderTestimoni(){
  const list = loadTesti();
  const container = document.getElementById('testimoniList');
  if(list.length === 0){
    // preload 3 dummy
    const seed = [
      {nama:'Sinta', rating:'⭐⭐⭐⭐⭐', pesan:'Spa-nya nyaman banget, wangi calming!'},
      {nama:'Rani', rating:'⭐⭐⭐⭐', pesan:'Produk aromanya enak dan tahan lama.'},
      {nama:'Dewi', rating:'⭐⭐⭐⭐⭐', pesan:'Pelayanan ramah, pasti balik lagi.'},
    ];
    saveTesti(seed);
    container.innerHTML = '';
    seed.forEach(addTestiCard);
  } else {
    container.innerHTML = '';
    list.forEach(addTestiCard);
  }
}

function addTestiCard(t){
  const el = document.createElement('div');
  el.className = 'card testi-item';
  el.innerHTML = \`
    <div>\${t.rating}</div>
    <p>"\${t.pesan}"</p>
    <small>- \${t.nama}</small>
  \`;
  document.getElementById('testimoniList').appendChild(el);
}
