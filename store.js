/* ── PRODUCT DATA ─────────────────────────────────────────
   Edit this array to add/remove your products.
   Fields:
     id       — unique string
     name     — display name
     desc     — short description
     price    — number (USD). 0 = Free
     category — 'template' | 'tool' | 'pack'
     icon     — emoji shown on the card thumbnail
     badge    — optional label ('New', 'Sale', 'Hot', etc.)
     type     — file type label shown as meta info
     size     — file size shown as meta info
     pages    — optional page/slide count
   ──────────────────────────────────────────────────────── */
const PRODUCTS = [
  {
    id: 'ui-kit-pro',
    name: 'UI Kit Pro',
    desc: 'Complete Figma component library. 400+ components, 8 themes, responsive variants for every breakpoint.',
    price: 29,
    category: 'template',
    icon: '🎨',
    badge: 'Hot',
    type: 'FIG',
    size: '48 MB',
    pages: '400+ components',
  },
  {
    id: 'landing-pack',
    name: 'Landing Page Pack',
    desc: '12 fully coded landing page templates. HTML, CSS, JS. Ready to deploy to GitHub Pages in minutes.',
    price: 19,
    category: 'pack',
    icon: '🚀',
    badge: 'New',
    type: 'ZIP',
    size: '34 MB',
    pages: '12 templates',
  },
  {
    id: 'icon-set-3000',
    name: 'Icon Set 3000',
    desc: '3000 SVG icons across 60 categories. Outlined, filled, and duotone variants. MIT licensed.',
    price: 15,
    category: 'pack',
    icon: '⚡',
    badge: null,
    type: 'ZIP',
    size: '22 MB',
    pages: '3000 icons',
  },
  {
    id: 'resume-template',
    name: 'Resume Template',
    desc: 'ATS-friendly Word + PDF resume template. Clean, modern, used by 500+ job seekers.',
    price: 9,
    category: 'template',
    icon: '📄',
    badge: null,
    type: 'ZIP',
    size: '4 MB',
    pages: '3 layouts',
  },
  {
    id: 'seo-checklist',
    name: 'SEO Audit Checklist',
    desc: '120-point SEO checklist in Notion + PDF. Covers technical SEO, on-page, backlinks, and CRO.',
    price: 7,
    category: 'tool',
    icon: '📋',
    badge: null,
    type: 'PDF',
    size: '2 MB',
    pages: '120 points',
  },
  {
    id: 'framer-starter',
    name: 'Framer Starter Kit',
    desc: 'Framer template with animations, CMS, and blog ready out of the box. Clone and ship.',
    price: 0,
    category: 'template',
    icon: '🖼️',
    badge: 'Free',
    type: 'FRAMER',
    size: '—',
    pages: null,
  },
];

/* ── STATE ───────────────────────────────────────────────── */
let cart = [];           // array of product ids
let activeFilter = 'all';

/* ── DOM REFS ────────────────────────────────────────────── */
const productsGrid = document.getElementById('productsGrid');
const cartDrawer   = document.getElementById('cartDrawer');
const cartOverlay  = document.getElementById('cartOverlay');
const cartItemsEl  = document.getElementById('cartItems');
const cartFooter   = document.getElementById('cartFooter');
const cartCountEl  = document.getElementById('cartCount');
const totalPriceEl = document.getElementById('totalPrice');
const modalOverlay = document.getElementById('modalOverlay');
const modalSummary = document.getElementById('modalSummary');
const payAmountEl  = document.getElementById('payAmount');
const checkoutForm = document.getElementById('checkoutForm');
const successOverlay = document.getElementById('successOverlay');

/* ── RENDER PRODUCTS ─────────────────────────────────────── */
function renderProducts() {
  const list = activeFilter === 'all'
    ? PRODUCTS
    : PRODUCTS.filter(p => p.category === activeFilter);

  productsGrid.innerHTML = list.map(p => `
    <div class="product-card" data-id="${p.id}" data-category="${p.category}">
      <div class="product-thumb">
        ${p.icon}
        ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
      </div>
      <div class="product-body">
        <span class="product-category">${p.category}</span>
        <h3 class="product-name">${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
        <div class="product-meta">
          <div class="product-info">
            <span>${p.type}</span>
            <span>${p.size}</span>
            ${p.pages ? `<span>${p.pages}</span>` : ''}
          </div>
          <span class="product-price ${p.price === 0 ? 'free' : ''}">
            ${p.price === 0 ? 'Free' : '$' + p.price}
          </span>
        </div>
      </div>
      <div class="product-footer">
        <button class="btn-add"
          data-id="${p.id}"
          ${cart.includes(p.id) ? 'disabled' : ''}>
          ${cart.includes(p.id) ? 'In cart' : (p.price === 0 ? 'Get free' : 'Add to cart')}
        </button>
        <button class="btn-preview" data-id="${p.id}">Preview</button>
      </div>
    </div>
  `).join('');

  // wire buttons
  productsGrid.querySelectorAll('.btn-add').forEach(btn => {
    btn.addEventListener('click', () => addToCart(btn.dataset.id));
  });
  productsGrid.querySelectorAll('.btn-preview').forEach(btn => {
    btn.addEventListener('click', () => showPreview(btn.dataset.id));
  });
}

/* ── CART LOGIC ──────────────────────────────────────────── */
function addToCart(id) {
  if (cart.includes(id)) return;
  cart.push(id);
  renderProducts();
  renderCart();
  openCart();
  animateCartBtn();
}

function removeFromCart(id) {
  cart = cart.filter(c => c !== id);
  renderProducts();
  renderCart();
}

function getTotal() {
  return cart.reduce((sum, id) => {
    const p = PRODUCTS.find(p => p.id === id);
    return sum + (p ? p.price : 0);
  }, 0);
}

function renderCart() {
  const count = cart.length;

  // count badge
  cartCountEl.textContent = count;
  cartCountEl.classList.toggle('visible', count > 0);

  if (count === 0) {
    cartItemsEl.innerHTML = '<p class="cart-empty">Your cart is empty.</p>';
    cartFooter.style.display = 'none';
    return;
  }

  cartFooter.style.display = 'flex';
  const total = getTotal();
  totalPriceEl.textContent = total === 0 ? 'Free' : `$${total.toFixed(2)}`;

  cartItemsEl.innerHTML = cart.map(id => {
    const p = PRODUCTS.find(p => p.id === id);
    if (!p) return '';
    return `
      <div class="cart-item" data-id="${p.id}">
        <div class="ci-icon">${p.icon}</div>
        <div class="ci-info">
          <div class="ci-name">${p.name}</div>
          <div class="ci-price">${p.price === 0 ? 'Free' : '$' + p.price}</div>
        </div>
        <button class="ci-remove" data-id="${p.id}" aria-label="Remove ${p.name}">✕</button>
      </div>
    `;
  }).join('');

  cartItemsEl.querySelectorAll('.ci-remove').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(btn.dataset.id));
  });
}

function openCart() {
  cartDrawer.classList.add('open');
  cartOverlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  cartDrawer.classList.remove('open');
  cartOverlay.classList.remove('open');
  document.body.style.overflow = '';
}

function animateCartBtn() {
  const btn = document.getElementById('cartBtn');
  btn.style.transform = 'scale(1.2)';
  setTimeout(() => { btn.style.transform = ''; }, 200);
}

/* ── CHECKOUT ────────────────────────────────────────────── */
function openCheckout() {
  const total = getTotal();

  // build summary
  modalSummary.innerHTML = cart.map(id => {
    const p = PRODUCTS.find(p => p.id === id);
    if (!p) return '';
    return `
      <div class="summary-item">
        <span>${p.icon} ${p.name}</span>
        <span class="s-price">${p.price === 0 ? 'Free' : '$' + p.price}</span>
      </div>
    `;
  }).join('') + `
    <div class="summary-item total">
      <span>Total</span>
      <span class="s-price">${total === 0 ? 'Free' : '$' + total.toFixed(2)}</span>
    </div>
  `;

  payAmountEl.textContent = total === 0 ? '— Free' : `$${total.toFixed(2)}`;
  modalOverlay.classList.add('open');
  document.getElementById('checkoutBtn').style.pointerEvents = 'none'; // avoid double
  closeCart();
}

function closeCheckout() {
  modalOverlay.classList.remove('open');
  document.getElementById('checkoutBtn').style.pointerEvents = '';
}

/* ── FORM SUBMIT ─────────────────────────────────────────── */
checkoutForm.addEventListener('submit', e => {
  e.preventDefault();
  const payBtn = document.getElementById('payBtn');
  payBtn.textContent = 'Processing…';
  payBtn.disabled = true;

  // simulate payment delay
  setTimeout(() => {
    closeCheckout();
    successOverlay.style.display = 'flex';
    requestAnimationFrame(() => successOverlay.classList.add('open'));
    cart = [];
    renderCart();
    renderProducts();
    checkoutForm.reset();
    payBtn.textContent = `Pay ${payAmountEl.textContent}`;
    payBtn.disabled = false;
  }, 1800);
});

/* ── PREVIEW ─────────────────────────────────────────────── */
function showPreview(id) {
  const p = PRODUCTS.find(p => p.id === id);
  if (!p) return;
  alert(`Preview for "${p.name}"\n\nType: ${p.type}\nSize: ${p.size}${p.pages ? '\nContains: ' + p.pages : ''}\n\n(Connect to real preview URL in store.js → PRODUCTS array)`);
}

/* ── FILTER TABS ─────────────────────────────────────────── */
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    renderProducts();
  });
});

/* ── EVENT WIRING ────────────────────────────────────────── */
document.getElementById('cartBtn').addEventListener('click', openCart);
document.getElementById('cartClose').addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);

document.getElementById('checkoutBtn').addEventListener('click', openCheckout);
document.getElementById('modalClose').addEventListener('click', closeCheckout);
modalOverlay.addEventListener('click', e => {
  if (e.target === modalOverlay) closeCheckout();
});

document.getElementById('successClose').addEventListener('click', () => {
  successOverlay.classList.remove('open');
  setTimeout(() => { successOverlay.style.display = 'none'; }, 300);
});

// keyboard close
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeCart(); closeCheckout(); }
});

// card number formatter
document.getElementById('card').addEventListener('input', e => {
  e.target.value = e.target.value.replace(/\D/g,'').replace(/(.{4})/g,'$1 ').trim().slice(0,19);
});
// expiry formatter
document.getElementById('expiry').addEventListener('input', e => {
  let v = e.target.value.replace(/\D/g,'');
  if (v.length >= 2) v = v.slice(0,2) + '/' + v.slice(2,4);
  e.target.value = v;
});

/* ── INIT ────────────────────────────────────────────────── */
renderProducts();
renderCart();
