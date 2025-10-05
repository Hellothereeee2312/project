// --- Product Data ---
const products = [
  { id: 1, name: 'Classic Backpack', price: 799, category: 'Bags', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', discount: 10 },
  { id: 2, name: 'Notebook Set', price: 199, category: 'Stationery', image: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80' },
  { id: 3, name: 'Wireless Earphones', price: 1299, category: 'Tech', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', discount: 15 },
  { id: 4, name: 'Desk Lamp', price: 499, category: 'Study', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80' },
  { id: 5, name: 'Laptop Sleeve', price: 349, category: 'Tech', image: 'https://images.unsplash.com/photo-1547082299-de196ea013d6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80' },
  { id: 6, name: 'Pen Set', price: 149, category: 'Stationery', image: 'https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', discount: 5 },
  { id: 7, name: 'Water Bottle', price: 299, category: 'Study', image: 'https://images.unsplash.com/photo-1523362628745-0c100150b504?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80' },
  { id: 8, name: 'Calculator', price: 599, category: 'Study', image: 'https://images.unsplash.com/photo-1587145820266-a5951ee6f620?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80', discount: 10 }
];

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let users = JSON.parse(localStorage.getItem('users')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;
let wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

// Elements
const productContainer = document.getElementById('productContainer');
const searchBar = document.getElementById('searchBar');
const categoryFilter = document.getElementById('categoryFilter');
const sortFilter = document.getElementById('sortFilter');
const cartCount = document.getElementById('cart-count');
const cartItems = document.getElementById('cartItems');
const cartTotal = document.getElementById('cartTotal');
const orderSummary = document.getElementById('orderSummary');
const checkoutTotal = document.getElementById('checkoutTotal');
const userMenu = document.getElementById('user-menu');
const userAvatarSmall = document.getElementById('user-avatar-small');
const userName = document.getElementById('user-name');
const paymentMethod = document.getElementById('paymentMethod');
const cardDetails = document.getElementById('cardDetails');
const toastLive = document.getElementById('liveToast');
const toastMessage = document.getElementById('toastMessage');

// Initialize
document.addEventListener('DOMContentLoaded', function() {
  displayProducts();
  updateCart();
  checkUserStatus();
  
  // Event listeners
  searchBar.addEventListener('input', handleSearch);
  categoryFilter.addEventListener('change', handleFilter);
  sortFilter.addEventListener('change', handleSort);
  document.getElementById('shopNow').addEventListener('click', () => {
    document.getElementById('shop').scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('loadMore').addEventListener('click', loadMoreProducts);
  paymentMethod.addEventListener('change', toggleCardDetails);
  document.getElementById('confirmOrder').addEventListener('click', confirmOrder);
  
  // Login/Register forms
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('registerForm').addEventListener('submit', handleRegister);
  
  // Theme toggle
  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);
});

// Display Products
function displayProducts(filterText = '', category = 'all', sortBy = 'default') {
  productContainer.innerHTML = '';
  let filtered = products.filter(p =>
    p.name.toLowerCase().includes(filterText.toLowerCase()) &&
    (category === 'all' || p.category === category)
  );
  
  // Sort products
  if (sortBy === 'price-low') {
    filtered.sort((a, b) => (a.price - (a.discount || 0)/100*a.price) - (b.price - (b.discount || 0)/100*b.price));
  } else if (sortBy === 'price-high') {
    filtered.sort((a, b) => (b.price - (b.discount || 0)/100*b.price) - (a.price - (a.discount || 0)/100*a.price));
  } else if (sortBy === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }
  
  filtered.forEach(p => {
    const discountedPrice = p.discount ? p.price * (1 - p.discount/100) : p.price;
    const card = document.createElement('div');
    card.className = 'col-md-3';
    card.innerHTML = `
      <div class="card h-100">
        ${p.discount ? `<div class="discount-badge">${p.discount}% OFF</div>` : ''}
        <button class="wishlist-btn ${wishlist.includes(p.id) ? 'active' : ''}" onclick="toggleWishlist(${p.id})">
          <i class="fas fa-heart"></i>
        </button>
        <img src="${p.image}" class="card-img-top" alt="${p.name}">
        <div class="card-body">
          <span class="badge-category">${p.category}</span>
          <h5 class="card-title">${p.name}</h5>
          <div class="d-flex align-items-center mb-2">
            ${p.discount ? `
              <span class="price-original me-2">₱${p.price}</span>
              <span class="price-discount">₱${Math.round(discountedPrice)}</span>
            ` : `<span>₱${p.price}</span>`}
          </div>
          <button class="btn btn-primary w-100" onclick="addToCart(${p.id})">
            <i class="fas fa-cart-plus me-2"></i>Add to Cart
          </button>
        </div>
      </div>`;
    productContainer.appendChild(card);
  });
}

// Search, Filter, Sort handlers
function handleSearch(e) {
  displayProducts(e.target.value, categoryFilter.value, sortFilter.value);
}

function handleFilter(e) {
  displayProducts(searchBar.value, e.target.value, sortFilter.value);
}

function handleSort(e) {
  displayProducts(searchBar.value, categoryFilter.value, e.target.value);
}

function loadMoreProducts() {
  // In a real app, this would fetch more products from an API
  showToast('More products loaded!', 'success');
}

// Cart Functions
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCart();
  showToast(`${product.name} added to cart!`, 'success');
}

function updateCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
  cartCount.textContent = cart.reduce((acc, item) => acc + item.qty, 0);
  displayCart();
}

function displayCart() {
  if (!cartItems) return;
  
  if (cart.length === 0) {
    cartItems.innerHTML = `
      <div class="text-center py-5">
        <i class="fas fa-shopping-cart fa-3x text-muted mb-3"></i>
        <h4>Your cart is empty</h4>
        <p>Add some products to get started!</p>
        <button class="btn btn-primary" onclick="document.getElementById('shop').scrollIntoView({ behavior: 'smooth' })">Start Shopping</button>
      </div>`;
    cartTotal.textContent = '0';
    return;
  }
  
  cartItems.innerHTML = cart.map(item => {
    const discountedPrice = item.discount ? item.price * (1 - item.discount/100) : item.price;
    return `
      <div class="cart-item">
        <div class="row align-items-center">
          <div class="col-md-2">
            <img src="${item.image}" class="img-fluid rounded" alt="${item.name}">
          </div>
          <div class="col-md-4">
            <h5>${item.name}</h5>
            <span class="text-muted">${item.category}</span>
          </div>
          <div class="col-md-2">
            <div class="input-group">
              <button class="btn btn-outline-secondary" onclick="changeQty(${item.id}, ${item.qty - 1})">-</button>
              <input type="number" min="1" value="${item.qty}" class="form-control text-center" onchange="changeQty(${item.id}, this.value)">
              <button class="btn btn-outline-secondary" onclick="changeQty(${item.id}, ${item.qty + 1})">+</button>
            </div>
          </div>
          <div class="col-md-2">
            <h5>₱${Math.round(discountedPrice * item.qty)}</h5>
            ${item.discount ? `<small class="text-success">Saved ₱${Math.round((item.price - discountedPrice) * item.qty)}</small>` : ''}
          </div>
          <div class="col-md-2">
            <button class="btn btn-danger" onclick="removeItem(${item.id})">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>`;
  }).join('');
  
  const total = cart.reduce((acc, item) => {
    const discountedPrice = item.discount ? item.price * (1 - item.discount/100) : item.price;
    return acc + discountedPrice * item.qty;
  }, 0);
  
  cartTotal.textContent = Math.round(total);
  checkoutTotal.textContent = Math.round(total);
  
  // Update order summary in checkout
  if (orderSummary) {
    orderSummary.innerHTML = cart.map(item => {
      const discountedPrice = item.discount ? item.price * (1 - item.discount/100) : item.price;
      return `
        <div class="d-flex justify-content-between">
          <span>${item.name} x${item.qty}</span>
          <span>₱${Math.round(discountedPrice * item.qty)}</span>
        </div>`;
    }).join('');
  }
}

function changeQty(id, qty) {
  if (qty < 1) return removeItem(id);
  const item = cart.find(i => i.id === id);
  item.qty = parseInt(qty);
  updateCart();
}

function removeItem(id) {
  cart = cart.filter(i => i.id !== id);
  updateCart();
  showToast('Item removed from cart', 'info');
}

// Wishlist Functions
function toggleWishlist(id) {
  if (wishlist.includes(id)) {
    wishlist = wishlist.filter(item => item !== id);
    showToast('Removed from wishlist', 'info');
  } else {
    wishlist.push(id);
    showToast('Added to wishlist', 'success');
  }
  localStorage.setItem('wishlist', JSON.stringify(wishlist));
  displayProducts(searchBar.value, categoryFilter.value, sortFilter.value);
}

// User Authentication
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    showToast('Invalid login credentials', 'error');
    return;
  }
  
  currentUser = user;
  localStorage.setItem('currentUser', JSON.stringify(user));
  checkUserStatus();
  showToast(`Welcome back, ${user.name.split(' ')[0]}!`, 'success');
  bootstrap.Modal.getInstance(document.getElementById('loginModal')).hide();
}

function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const confirmPassword = document.getElementById('regConfirmPassword').value;
  
  if (password !== confirmPassword) {
    showToast('Passwords do not match', 'error');
    return;
  }
  
  if (users.find(u => u.email === email)) {
    showToast('Email already registered', 'error');
    return;
  }
  
  const newUser = { 
    name, 
    email, 
    password,
    studentId: document.getElementById('regStudentId').value,
    joined: new Date().toISOString()
  };
  
  users.push(newUser);
  localStorage.setItem('users', JSON.stringify(users));
  showToast('Registration successful! You can now log in.', 'success');
  
  // Switch to login tab
  document.getElementById('pills-login-tab').click();
}

function checkUserStatus() {
  if (currentUser) {
    userMenu.style.display = 'flex';
    userAvatarSmall.textContent = currentUser.name.charAt(0).toUpperCase();
    userName.textContent = currentUser.name.split(' ')[0];
    
    // Update login button
    const loginBtn = document.querySelector('[data-bs-target="#loginModal"]');
    loginBtn.innerHTML = '<i class="fas fa-user"></i> ' + currentUser.name.split(' ')[0];
    loginBtn.setAttribute('data-bs-toggle', 'dropdown');
    
    // Create dropdown menu
    const dropdown = document.createElement('div');
    dropdown.className = 'dropdown-menu';
    dropdown.innerHTML = `
      <a class="dropdown-item" href="#">Profile</a>
      <a class="dropdown-item" href="#">Order History</a>
      <div class="dropdown-divider"></div>
      <a class="dropdown-item" href="#" onclick="logout()">Logout</a>
    `;
    
    loginBtn.parentNode.appendChild(dropdown);
  }
}

function logout() {
  currentUser = null;
  localStorage.removeItem('currentUser');
  location.reload();
}

// Checkout Functions
function toggleCardDetails() {
  if (paymentMethod.value === 'Card') {
    cardDetails.classList.remove('d-none');
  } else {
    cardDetails.classList.add('d-none');
  }
}

function confirmOrder() {
  if (!currentUser) {
    showToast('Please log in to complete your order', 'error');
    bootstrap.Modal.getInstance(document.getElementById('checkoutModal')).hide();
    setTimeout(() => {
      bootstrap.Modal.getOrCreateInstance(document.getElementById('loginModal')).show();
    }, 500);
    return;
  }
  
  if (cart.length === 0) {
    showToast('Your cart is empty', 'error');
    return;
  }
  
  // In a real app, you would process the payment here
  showToast('Order confirmed! Thank you for your purchase.', 'success');
  cart = [];
  updateCart();
  bootstrap.Modal.getInstance(document.getElementById('checkoutModal')).hide();
}

// Theme Toggle
function toggleTheme() {
  document.body.classList.toggle('dark-mode');
  const themeToggle = document.getElementById('theme-toggle');
  if (document.body.classList.contains('dark-mode')) {
    themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
  } else {
    themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
  }
}

// Toast Notification
function showToast(message, type = 'info') {
  const toast = new bootstrap.Toast(toastLive);
  toastMessage.textContent = message;
  
  // Set background color based on type
  if (type === 'success') {
    toastLive.classList.remove('bg-primary', 'bg-danger');
    toastLive.classList.add('bg-success');
  } else if (type === 'error') {
    toastLive.classList.remove('bg-primary', 'bg-success');
    toastLive.classList.add('bg-danger');
  } else {
    toastLive.classList.remove('bg-success', 'bg-danger');
    toastLive.classList.add('bg-primary');
  }
  
  toast.show();
}