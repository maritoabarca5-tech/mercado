// helpers safely (no error if element absent)
function $(sel){ return document.querySelector(sel); }
function $all(sel){ return Array.from(document.querySelectorAll(sel)); }

// WhatsApp opener (usa wa.me)
function openWhatsApp(number, text = '') {
  if (!number) return;
  const base = 'https://wa.me/';
  const url = base + number.replace(/\D/g,'') + (text ? '?text=' + encodeURIComponent(text) : '');
  window.open(url, '_blank');
}

// Called from index/other buttons
function contactAll(phone){
  openWhatsApp(phone);
}

/* -----------------------------
   Escape HTML safe
   ----------------------------- */
function escapeHtml(str) {
  return String(str).replace(/[&<>"'`=\/]/g, function(s) {
    return {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
      '/': '&#x2F;',
      '`': '&#x60;',
      '=': '&#x3D;'
    }[s];
  });
}

/* ============================
      SISTEMA DE CARRITO
   ============================ */

// localStorage key
const CART_KEY = 'ml_cart_v1';

// Obtener carrito desde localStorage
function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch(e) {
    console.error('Error parse cart', e);
    return [];
  }
}

// Guardar carrito
function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

// Agregar producto (con animación de "pulse" al botón)
function addToCart(product) {
  if(!product || !product.id) return;
  let cart = getCart();

  // buscar si ya existe el producto (mismo id y misma tienda)
  const existing = cart.find(p => p.id === product.id && p.store === product.store);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart(cart);
  updateCartCount();
  renderCartPanel();

  // pequeña animación visual: badge pulse
  const badge = document.getElementById('cartCount') || document.querySelector('.cart-btn #cartCount');
  if(badge){
    badge.classList.add('pulse');
    setTimeout(()=> badge.classList.remove('pulse'), 600);
  }

  // pequeño toast (alerta ligera)
  showToast(`${escapeHtml(product.name)} agregado al carrito`);
}

// Borrar producto
function removeFromCart(id, store) {
  let cart = getCart().filter(p => !(p.id === id && p.store === store));
  saveCart(cart);
  renderCartItems();
  renderCartPanel();
  updateCartCount();
}

// Cambiar cantidad
function changeQty(id, store, delta) {
  let cart = getCart();
  const item = cart.find(p => p.id === id && p.store === store);
  if(!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart(cart);
  renderCartItems();
  renderCartPanel();
  updateCartCount();
}

// Mostrar número del carrito (badge)
function updateCartCount() {
  const count = getCart().reduce((acc, p) => acc + p.qty, 0);
  const badges = document.querySelectorAll('#cartCount, #cartCountHeader2, #cartCountHeader3, #cartCountHeader, #cartCountHeader2, #cartCountHeader3');
  badges.forEach(b => { b.textContent = count; });
  const headerBadge = document.querySelectorAll('.cart-btn #cartCount');
  headerBadge.forEach(b => b.textContent = count);
}

// RENDER para el panel lateral
function renderCartPanel() {
  const panel = document.getElementById('cartPanel');
  const container = document.querySelectorAll('#cartPanel #cartItems, #cartItems');
  const totalEl = document.querySelectorAll('#cartPanel #cartTotal, #cartTotal');

  const cart = getCart();
  const htmlItem = cart.map(item => {
    return `
      <div class="cart-item" data-id="${escapeHtml(item.id)}" data-store="${escapeHtml(item.store)}">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
        <div class="cart-info">
          <h4>${escapeHtml(item.name)}</h4>
          <p>${escapeHtml(item.store)}</p>
          <p>$${Number(item.price).toFixed(2)} x ${item.qty}</p>
          <div style="margin-top:8px;display:flex;gap:6px;">
            <button class="btn btn-ghost" onclick="changeQty('${escapeHtml(item.id)}','${escapeHtml(item.store)}', -1)">-</button>
            <button class="btn btn-ghost" onclick="changeQty('${escapeHtml(item.id)}','${escapeHtml(item.store)}', 1)">+</button>
            <button class="btn btn-ghost" onclick="removeFromCart('${escapeHtml(item.id)}','${escapeHtml(item.store)}')">Eliminar</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  container.forEach(c => { c.innerHTML = htmlItem || '<div class="muted">Tu carrito está vacío</div>'; });

  // total
  const total = cart.reduce((s, it) => s + (Number(it.price) * it.qty), 0);
  totalEl.forEach(el => { el.textContent = "$" + total.toFixed(2); });
}

// RENDER para la página cart.html (mayor detalle)
function renderCartItems() {
  const container = document.querySelectorAll('#cartItems.page, #cartItems:not(.page)');
  if(!container || container.length===0) return renderCartPanel();

  const cart = getCart();
  const html = cart.map(item => {
    return `
      <div class="cart-item" data-id="${escapeHtml(item.id)}" data-store="${escapeHtml(item.store)}">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" />
        <div class="cart-info">
          <h4>${escapeHtml(item.name)}</h4>
          <p>${escapeHtml(item.store)}</p>
          <p>$${Number(item.price).toFixed(2)} x ${item.qty}</p>
          <div style="margin-top:8px;display:flex;gap:6px;">
            <button class="btn btn-ghost" onclick="changeQty('${escapeHtml(item.id)}','${escapeHtml(item.store)}', -1)">-</button>
            <button class="btn btn-ghost" onclick="changeQty('${escapeHtml(item.id)}','${escapeHtml(item.store)}', 1)">+</button>
            <button class="btn btn-ghost" onclick="removeFromCart('${escapeHtml(item.id)}','${escapeHtml(item.store)}')">Eliminar</button>
          </div>
        </div>
      </div>
    `;
  }).join('');

  container.forEach(c => { c.innerHTML = html || '<div class="muted">Tu carrito está vacío</div>'; });

  const totalEl = document.querySelectorAll('#cartTotal');
  const total = cart.reduce((s, it) => s + (Number(it.price) * it.qty), 0);
  totalEl.forEach(el => { el.textContent = "$" + total.toFixed(2); });
}

// Vaciar carrito
function clearCart() {
  localStorage.removeItem(CART_KEY);
  renderCartItems();
  renderCartPanel();
  updateCartCount();
  showToast('Carrito vaciado');
}

/* ============================
   SLIDE PANEL + UI
   ============================ */
function openCartPanel(){
  const panel = document.getElementById('cartPanel');
  if(!panel) return;
  panel.classList.add('visible');
  panel.classList.remove('hidden');
  panel.setAttribute('aria-hidden','false');
  renderCartPanel();
}

function closeCartPanel(){
  const panel = document.getElementById('cartPanel');
  if(!panel) return;
  panel.classList.remove('visible');
  panel.setAttribute('aria-hidden','true');
  setTimeout(()=> {
    if (!panel.classList.contains('visible')) panel.classList.add('hidden');
  }, 350);
}

/* ============================
   LEAVE STORE CHECK
   ============================
   Detecta cuando el usuario hace clic en un enlace que cambia de página/tienda.
   Si el carrito contiene items de la tienda actual, muestra modal con resumen.
*/
function handleNavClicksForStoreProtection(){
  // intercept links with data-store attribute (Ver tienda) or any link that navigates away
  document.addEventListener('click', function(e){
    const a = e.target.closest('a');
    if(!a) return;
    // skip if same page anchor
    const href = a.getAttribute('href');
    if(!href || href.startsWith('#') || href.startsWith('javascript:')) return;

    // current store in localStorage (set by store.html)
    const currentStore = localStorage.getItem('currentStore');
    if(!currentStore) return; // no estamos en tienda o no marcado

    const cart = getCart();
    if(cart.length === 0) return; // vacío, no mostrar

    // check if cart has items from currentStore
    const itemsFromStore = cart.filter(i => i.store === currentStore);
    if(itemsFromStore.length === 0) return; // no hay items de esta tienda

    // If user clicked a link that belongs to same store (e.g., product links) allow immediate navigation.
    // We'll allow navigation only after user confirms or dismisses the modal.
    e.preventDefault();

    // populate modal
    const modal = document.getElementById('leaveStoreModal');
    const nameEl = document.getElementById('leaveStoreName');
    const textEl = document.getElementById('leaveStoreText');

    if(nameEl) nameEl.textContent = currentStore;
    if(textEl) textEl.innerHTML = `Tienes <strong>${itemsFromStore.length}</strong> producto(s) en el carrito de <strong>${escapeHtml(currentStore)}</strong>.`;

    // show modal
    if(modal){
      modal.classList.remove('hidden');
    }

    // hook buttons
    const goCart = document.getElementById('goToCartBtn') || document.getElementById('goToCartBtn2');
    const dismiss = document.getElementById('dismissLeaveModal') || document.getElementById('dismissLeaveModal2');

    if(goCart) {
      goCart.onclick = function(){ window.location.href = 'cart.html'; };
    }
    if(dismiss) {
      dismiss.onclick = function(){
        if(modal) modal.classList.add('hidden');
        // after dismiss, continue with navigation
        window.location.href = href;
      };
    }
  }, true);
}

/* ============================
   TOAST (simple)
   ============================ */
let toastTimeout;
function showToast(msg){
  let el = document.getElementById('ml_toast');
  if(!el){
    el = document.createElement('div');
    el.id = 'ml_toast';
    el.style.position = 'fixed';
    el.style.left = '50%';
    el.style.transform = 'translateX(-50%)';
    el.style.bottom = '24px';
    el.style.padding = '10px 16px';
    el.style.background = 'rgba(0,0,0,0.8)';
    el.style.color = '#fff';
    el.style.borderRadius = '10px';
    el.style.zIndex = 1600;
    el.style.fontSize = '14px';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(()=> { el.style.opacity = '0'; }, 2500);
}

/* ============================
    Evento DOMContentLoaded: Saneado
   ============================ */
document.addEventListener('DOMContentLoaded', function(){
  // render inicial
  renderCartItems();
  renderCartPanel();
  updateCartCount();

  // wire header cart buttons
  const cartBtns = document.querySelectorAll('.cart-btn');
  cartBtns.forEach(b => b.addEventListener('click', openCartPanel));

  // wire close panel buttons
  const closeBtns = document.querySelectorAll('#closeCartPanel, #closeCartPanel2, #closeCartPanel3');
  closeBtns.forEach(b => b.addEventListener('click', closeCartPanel));

  // wire checkout btn placeholders
  const checkoutBtns = document.querySelectorAll('#checkoutBtn, #checkoutBtn2, #checkoutBtn3, #checkoutPageBtn');
  checkoutBtns.forEach(b => b.addEventListener('click', function(){
    showToast('Flujo de pago simulado (demo).');
  }));

  // clear cart page
  const clearBtn = document.getElementById('clearCartBtn');
  if(clearBtn) clearBtn.addEventListener('click', clearCart);

  // modal dismiss
  const leaveModalDismiss = document.getElementById('dismissLeaveModal') || document.getElementById('dismissLeaveModal2');
  if(leaveModalDismiss) leaveModalDismiss.addEventListener('click', function(){
    const modal = document.getElementById('leaveStoreModal');
    if(modal) modal.classList.add('hidden');
  });

  // go to cart from modal
  const goToCartBtn = document.getElementById('goToCartBtn') || document.getElementById('goToCartBtn2');
  if(goToCartBtn) goToCartBtn.addEventListener('click', function(){ window.location.href = 'cart.html'; });

  // wire order modal close on product page
  const closeModal = document.getElementById('closeModal');
  if(closeModal) closeModal.addEventListener('click', function(){ const modal = document.getElementById('orderModal'); if(modal) modal.classList.add('hidden'); });

  // observe nav clicks to warn when leaving store with items
  handleNavClicksForStoreProtection();
});
