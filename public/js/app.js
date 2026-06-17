// ============================================
// Thiranex E-Commerce Application
// ============================================

// API Configuration
const API_BASE = '/api';
let currentUser = null;
let cart = [];

// ============================================
// Utility Functions
// ============================================

function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  });
}

function formatPrice(price) {
  return `$${parseFloat(price).toFixed(2)}`;
}

// ============================================
// API Helper
// ============================================

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

// ============================================
// Page Navigation
// ============================================

function showPage(page) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const pageEl = document.getElementById(`page-${page}`);
  if (pageEl) pageEl.classList.add('active');

  // Close mobile menu
  document.getElementById('navLinks').classList.remove('show');

  // Load page-specific data
  switch (page) {
    case 'home': loadFeaturedProducts(); break;
    case 'products': loadAllProducts(); break;
    case 'cart': renderCart(); break;
    case 'orders': loadMyOrders(); break;
    case 'admin': loadAdminPanel(); break;
  }
}

function toggleMobileMenu() {
  document.getElementById('navLinks').classList.toggle('show');
}

// ============================================
// Authentication
// ============================================

async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const errorEl = document.getElementById('registerError');

  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password })
    });
    localStorage.setItem('token', data.token);
    currentUser = data;
    updateNav();
    showToast('Registration successful!', 'success');
    showPage('home');
  } catch (err) {
    errorEl.textContent = err.message;
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const errorEl = document.getElementById('loginError');

  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    localStorage.setItem('token', data.token);
    currentUser = data;
    updateNav();
    showToast('Login successful!', 'success');
    showPage('home');
  } catch (err) {
    errorEl.textContent = err.message;
  }
}

function handleLogout() {
  localStorage.removeItem('token');
  currentUser = null;
  cart = [];
  saveCart();
  updateNav();
  showToast('Logged out successfully', 'info');
  showPage('home');
}

async function checkAuth() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const user = await apiRequest('/auth/profile');
    currentUser = user;
    updateNav();
    return user;
  } catch {
    localStorage.removeItem('token');
    return null;
  }
}

function updateNav() {
  const login = document.getElementById('navLogin');
  const register = document.getElementById('navRegister');
  const logout = document.getElementById('navLogout');
  const orders = document.getElementById('navOrders');
  const admin = document.getElementById('navAdmin');

  if (currentUser) {
    login.style.display = 'none';
    register.style.display = 'none';
    logout.style.display = 'list-item';
    orders.style.display = 'list-item';
    logout.innerHTML = `<a href="#" onclick="handleLogout()" class="btn-logout">Logout (${currentUser.name})</a>`;
    admin.style.display = currentUser.role === 'admin' ? 'list-item' : 'none';
  } else {
    login.style.display = 'list-item';
    register.style.display = 'list-item';
    logout.style.display = 'none';
    orders.style.display = 'none';
    admin.style.display = 'none';
  }
  updateCartCount();
}

// ============================================
// Cart
// ============================================

function getCart() {
  try {
    return JSON.parse(localStorage.getItem('thiranex_cart')) || [];
  } catch {
    return [];
  }
}

function saveCart() {
  localStorage.setItem('thiranex_cart', JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById('cartCount').textContent = count;
}

function addToCart(productId, name, price, image) {
  const existing = cart.find(item => item.productId === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ productId, name, price, image, quantity: 1 });
  }
  saveCart();
  showToast(`${name} added to cart!`, 'success');
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.productId !== productId);
  saveCart();
  renderCart();
}

function updateCartQuantity(productId, delta) {
  const item = cart.find(i => i.productId === productId);
  if (item) {
    item.quantity = Math.max(1, item.quantity + delta);
    saveCart();
    renderCart();
  }
}

function renderCart() {
  cart = getCart();
  const emptyCart = document.getElementById('emptyCart');
  const cartItems = document.getElementById('cartItems');

  if (cart.length === 0) {
    emptyCart.style.display = 'block';
    cartItems.style.display = 'none';
    return;
  }

  emptyCart.style.display = 'none';
  cartItems.style.display = 'block';

  const list = document.getElementById('cartList');
  let subtotal = 0;

  list.innerHTML = cart.map(item => {
    const total = item.price * item.quantity;
    subtotal += total;
    return `
      <div class="cart-item">
        <div class="cart-item-image">${item.image ? `<img src="${item.image}" style="width:100%;height:100%;object-fit:cover">` : '&#128230;'}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${item.name}</div>
          <div class="cart-item-price">${formatPrice(item.price)}</div>
        </div>
        <div class="cart-item-quantity">
          <button class="quantity-btn" onclick="updateCartQuantity('${item.productId}', -1)">-</button>
          <span class="quantity-value">${item.quantity}</span>
          <button class="quantity-btn" onclick="updateCartQuantity('${item.productId}', 1)">+</button>
        </div>
        <div class="cart-item-total">${formatPrice(total)}</div>
        <button class="remove-btn" onclick="removeFromCart('${item.productId}')">&times;</button>
      </div>
    `;
  }).join('');

  const shipping = subtotal >= 50 ? 0 : 9.99;
  document.getElementById('cartSubtotal').textContent = formatPrice(subtotal);
  document.getElementById('cartShipping').textContent = shipping === 0 ? 'Free' : formatPrice(shipping);
  document.getElementById('cartTotal').textContent = formatPrice(subtotal + shipping);
}

function proceedToCheckout() {
  if (!currentUser) {
    showToast('Please login to checkout', 'error');
    showPage('login');
    return;
  }
  cart = getCart();
  if (cart.length === 0) {
    showToast('Your cart is empty', 'error');
    return;
  }

  const itemsDiv = document.getElementById('checkoutItems');
  let total = 0;
  itemsDiv.innerHTML = cart.map(item => {
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    return `<div class="order-item"><span>${item.name} x${item.quantity}</span><span>${formatPrice(itemTotal)}</span></div>`;
  }).join('');

  document.getElementById('checkoutTotal').textContent = formatPrice(total);
  showPage('checkout');
}

async function placeOrder() {
  const address = document.getElementById('shipAddress').value;
  const city = document.getElementById('shipCity').value;
  const state = document.getElementById('shipState').value;
  const zip = document.getElementById('shipZip').value;
  const country = document.getElementById('shipCountry').value;

  if (!address || !city || !state || !zip || !country) {
    showToast('Please fill all shipping fields', 'error');
    return;
  }

  cart = getCart();
  const items = cart.map(item => ({
    product: item.productId,
    quantity: item.quantity
  }));

  try {
    await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({
        items,
        shippingAddress: { address, city, state, zipCode: zip, country }
      })
    });

    cart = [];
    saveCart();
    showToast('Order placed successfully!', 'success');
    showPage('orders');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ============================================
// Products
// ============================================

function createProductCard(product) {
  const inStock = product.stock > 0;
  return `
    <div class="product-card">
      <div class="product-image">
        ${product.image ? `<img src="${product.image}" class="product-image" style="width:100%;height:200px;object-fit:cover">` : '&#128230;'}
      </div>
      <div class="product-info">
        <div class="product-category">${product.category}</div>
        <div class="product-name">${product.name}</div>
        <div class="product-description">${product.description}</div>
        <div class="product-footer">
          <span class="product-price">${formatPrice(product.price)}</span>
          <span class="product-stock ${inStock ? '' : 'out'}">${inStock ? `In Stock (${product.stock})` : 'Out of Stock'}</span>
        </div>
      </div>
      <div class="product-actions">
        <button class="btn btn-primary btn-block" onclick="addToCart('${product._id}','${product.name.replace(/'/g, "\\'")}',${product.price},'${product.image || ''}')" ${inStock ? '' : 'disabled'}>
          ${inStock ? 'Add to Cart' : 'Unavailable'}
        </button>
      </div>
    </div>
  `;
}

async function loadFeaturedProducts() {
  try {
    const products = await apiRequest('/products');
    const grid = document.getElementById('featuredProducts');
    grid.innerHTML = products.slice(0, 4).map(createProductCard).join('');
  } catch (err) {
    console.error('Failed to load featured products:', err);
  }
}

async function loadAllProducts() {
  try {
    const products = await apiRequest('/products');
    const grid = document.getElementById('productList');
    grid.innerHTML = products.map(createProductCard).join('');

    // Populate categories filter
    const categories = [...new Set(products.map(p => p.category))];
    const select = document.getElementById('categoryFilter');
    select.innerHTML = '<option value="">All Categories</option>' +
      categories.map(c => `<option value="${c}">${c}</option>`).join('');

    window.allProducts = products;
  } catch (err) {
    console.error('Failed to load products:', err);
  }
}

function filterProducts() {
  const search = document.getElementById('searchInput').value.toLowerCase();
  const category = document.getElementById('categoryFilter').value;
  const minPrice = parseFloat(document.getElementById('minPrice').value) || 0;
  const maxPrice = parseFloat(document.getElementById('maxPrice').value) || Infinity;

  const filtered = (window.allProducts || []).filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search);
    const matchCategory = !category || p.category === category;
    const matchPrice = p.price >= minPrice && p.price <= maxPrice;
    return matchSearch && matchCategory && matchPrice;
  });

  const grid = document.getElementById('productList');
  if (filtered.length === 0) {
    grid.innerHTML = '<div class="empty-state"><h3>No products found</h3><p>Try adjusting your filters</p></div>';
  } else {
    grid.innerHTML = filtered.map(createProductCard).join('');
  }
}

// ============================================
// Orders
// ============================================

async function loadMyOrders() {
  if (!currentUser) {
    document.getElementById('ordersList').innerHTML =
      '<div class="empty-state"><h3>Please login to view orders</h3></div>';
    return;
  }

  try {
    const orders = await apiRequest('/orders/myorders');
    const list = document.getElementById('ordersList');

    if (orders.length === 0) {
      list.innerHTML = '<div class="empty-state"><div class="empty-icon">&#128230;</div><h3>No orders yet</h3><p>Start shopping to place your first order</p></div>';
      return;
    }

    list.innerHTML = orders.map(order => `
      <div class="order-card">
        <div class="order-header">
          <div>
            <div class="order-id">Order #${order._id.slice(-8).toUpperCase()}</div>
            <div class="order-date">${formatDate(order.createdAt)}</div>
          </div>
          <span class="order-status status-${order.status}">${order.status}</span>
        </div>
        <div class="order-items">
          ${order.items.map(item => `
            <div class="order-item">
              <span>${item.name} x${item.quantity}</span>
              <span>${formatPrice(item.price * item.quantity)}</span>
            </div>
          `).join('')}
        </div>
        <div class="order-total">Total: ${formatPrice(order.totalAmount)}</div>
        <div style="margin-top:10px;font-size:0.85rem;color:#888;">
          Shipping: ${order.shippingAddress.address}, ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}
        </div>
      </div>
    `).join('');
  } catch (err) {
    document.getElementById('ordersList').innerHTML =
      `<div class="empty-state"><h3>Error loading orders</h3><p>${err.message}</p></div>`;
  }
}

// ============================================
// Admin Panel
// ============================================

function switchAdminTab(tab, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(`admin-${tab}`).classList.add('active');

  if (tab === 'products') loadAdminProducts();
  if (tab === 'orders') loadAdminOrders();
}

function showAddProductForm() {
  document.getElementById('addProductForm').style.display = 'block';
}

function hideAddProductForm() {
  document.getElementById('addProductForm').style.display = 'none';
  ['prodName','prodDesc','prodPrice','prodStock','prodCategory','prodImage']
    .forEach(id => document.getElementById(id).value = '');
}

async function addProduct() {
  const product = {
    name: document.getElementById('prodName').value,
    description: document.getElementById('prodDesc').value,
    price: parseFloat(document.getElementById('prodPrice').value),
    stock: parseInt(document.getElementById('prodStock').value),
    category: document.getElementById('prodCategory').value,
    image: document.getElementById('prodImage').value
  };

  if (!product.name || !product.description || !product.price || !product.stock || !product.category) {
    showToast('Please fill all required fields', 'error');
    return;
  }

  try {
    await apiRequest('/products', {
      method: 'POST',
      body: JSON.stringify(product)
    });
    showToast('Product added successfully!', 'success');
    hideAddProductForm();
    loadAdminProducts();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function deleteProduct(id) {
  if (!confirm('Are you sure you want to delete this product?')) return;
  try {
    await apiRequest(`/products/${id}`, { method: 'DELETE' });
    showToast('Product deleted', 'success');
    loadAdminProducts();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function loadAdminProducts() {
  try {
    const products = await apiRequest('/products');
    const tbody = document.getElementById('productTableBody');
    tbody.innerHTML = products.map(p => `
      <tr>
        <td>${p.name}</td>
        <td>${p.category}</td>
        <td>${formatPrice(p.price)}</td>
        <td>${p.stock}</td>
        <td>
          <button class="btn btn-danger btn-sm" onclick="deleteProduct('${p._id}')">Delete</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    showToast('Failed to load products', 'error');
  }
}

async function updateOrderStatus(orderId, newStatus) {
  try {
    await apiRequest(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status: newStatus })
    });
    showToast('Order status updated', 'success');
    loadAdminOrders();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

async function loadAdminOrders() {
  try {
    const orders = await apiRequest('/orders');
    const tbody = document.getElementById('orderTableBody');
    tbody.innerHTML = orders.map(order => `
      <tr>
        <td>#${order._id.slice(-8).toUpperCase()}</td>
        <td>${order.user ? order.user.name : 'Unknown'}<br><small>${order.user ? order.user.email : ''}</small></td>
        <td>${order.items.map(i => `${i.name} x${i.quantity}`).join(', ')}</td>
        <td>${formatPrice(order.totalAmount)}</td>
        <td>
          <select onchange="updateOrderStatus('${order._id}', this.value)">
            ${['pending','processing','shipped','delivered','cancelled'].map(s =>
              `<option value="${s}" ${order.status === s ? 'selected' : ''}>${s}</option>`
            ).join('')}
          </select>
        </td>
        <td>${formatDate(order.createdAt)}</td>
        <td>
          <button class="btn btn-sm btn-success" onclick="updateOrderStatus('${order._id}', 'shipped')">Ship</button>
          <button class="btn btn-sm btn-warning" onclick="updateOrderStatus('${order._id}', 'delivered')">Deliver</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    showToast('Failed to load orders', 'error');
  }
}

function loadAdminPanel() {
  if (!currentUser || currentUser.role !== 'admin') {
    showPage('home');
    showToast('Admin access required', 'error');
    return;
  }
  loadAdminProducts();
}

// ============================================
// Initialize Application
// ============================================

(async function init() {
  await checkAuth();
  cart = getCart();
  updateNav();
  loadFeaturedProducts();
})();