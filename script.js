/**
 * NexStore - Dual Interface E-Commerce Logic
 */

// --- State Management ---
const state = {
    currentUser: null, // { role: 'admin' | 'user', username: string }
    products: [],
    cart: [],
    orders: [],
    discountCode: 'SAVE10' // Demo discount code
};

// --- Services ---
const StorageService = {
    save: (key, data) => localStorage.setItem(key, JSON.stringify(data)),
    get: (key) => JSON.parse(localStorage.getItem(key)) || null,
    init: () => {
        if (!StorageService.get('products')) {
            const initialProducts = [
                { id: 1, name: 'Neon Headphones', price: 129.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60', description: 'High-quality sound with neon aesthetics.' },
                { id: 2, name: 'Smart Watch Pro', price: 299.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60', description: 'Track your fitness in style.' },
                { id: 3, name: 'Ergo Chair', price: 450.00, image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=500&auto=format&fit=crop&q=60', description: 'Comfort for long coding sessions.' },
                { id: 4, name: 'Mechanical Keyboard', price: 150.00, image: 'https://images.unsplash.com/photo-1587829741301-dc798b91add1?w=500&auto=format&fit=crop&q=60', description: 'Clicky and responsive.' }
            ];
            StorageService.save('products', initialProducts);
        }
        if (!StorageService.get('orders')) {
            StorageService.save('orders', []);
        }

        state.products = StorageService.get('products');
        state.orders = StorageService.get('orders');
    }
};

// --- DOM Elements ---
const views = {
    auth: document.getElementById('auth-view'),
    admin: document.getElementById('admin-view'),
    user: document.getElementById('user-view'),
    thankYou: document.getElementById('thank-you-view')
};

// --- Auth Logic ---
function login(username, password) {
    if (username === 'admin' && password === 'admin') {
        state.currentUser = { role: 'admin', username: 'admin' };
        switchView('admin');
        renderAdminDashboard();
    } else if (username === 'user' && password === 'user') {
        state.currentUser = { role: 'user', username: 'user' };
        switchView('user');
        renderShop();
    } else {
        alert('Invalid credentials! Try admin/admin or user/user');
    }
}

function logout() {
    state.currentUser = null;
    switchView('auth');
}

function switchView(viewName) {
    Object.values(views).forEach(el => el.classList.add('hidden'));
    views[viewName].classList.remove('hidden');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}


// --- Admin Logic ---
function renderAdminDashboard() {
    // Update stats
    const totalRevenue = state.orders.reduce((sum, order) => sum + order.total, 0);
    document.getElementById('total-revenue').innerText = `$${totalRevenue.toFixed(2)}`;
    document.getElementById('total-orders-count').innerText = state.orders.length;

    renderProductsTable();
    renderOrdersList();
}

function renderProductsTable() {
    const tbody = document.querySelector('#products-table tbody');
    tbody.innerHTML = state.products.map(p => `
        <tr>
            <td><img src="${p.image}" alt="${p.name}"></td>
            <td>${p.name}</td>
            <td>$${p.price.toFixed(2)}</td>
            <td>In Stock</td>
            <td>
                <button class="btn-secondary" onclick="deleteProduct(${p.id})"><i class="fa-solid fa-trash"></i></button>
            </td>
        </tr>
    `).join('');
}

function renderOrdersList() {
    const container = document.getElementById('orders-list');
    if (state.orders.length === 0) {
        container.innerHTML = '<p>No orders yet.</p>';
        return;
    }
    container.innerHTML = state.orders.map(order => `
        <div class="order-card" style="background: var(--bg-card); padding: 1rem; margin-bottom: 1rem; border: 1px solid var(--border); border-radius: 12px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                <h4>Order #${order.id}</h4>
                <span class="status-badge status-${order.status.toLowerCase()}">${order.status}</span>
            </div>
            <p>Customer: ${order.customer.name} (${order.customer.phone})</p>
            <p>Total: $${order.total.toFixed(2)}</p>
            <p>Payment: ${order.paymentMethod}</p>
            
            <div style="margin-top: 10px;">
                <label style="font-size: 0.8rem; color: var(--text-muted);">Update Status:</label>
                <select class="status-select" onchange="updateOrderStatus(${order.id}, this.value)">
                    <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                    <option value="Warehouse" ${order.status === 'Warehouse' ? 'selected' : ''}>In Warehouse</option>
                    <option value="Shipped" ${order.status === 'Shipped' ? 'selected' : ''}>Shipped</option>
                    <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                </select>
            </div>

            ${order.location ? `<button class="btn-primary" style="margin-top: 10px; font-size: 0.8rem;" onclick="viewLocation(${order.location.lat}, ${order.location.lng})"><i class="fa-solid fa-map-location-dot"></i> View Location</button>` : ''}
        </div>
    `).join('');
}

function addProduct(product) {
    state.products.push({ ...product, id: Date.now() });
    StorageService.save('products', state.products);
    renderProductsTable();
    closeModal('product-modal');
}

function deleteProduct(id) {
    if (confirm('Are you sure?')) {
        state.products = state.products.filter(p => p.id !== id);
        StorageService.save('products', state.products);
        renderProductsTable();
    }
}

function updateOrderStatus(orderId, newStatus) {
    const order = state.orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        StorageService.save('orders', state.orders);
        renderOrdersList(); // Re-render to update badge color
    }
}

// --- User Shop Logic ---
function renderShop() {
    const grid = document.getElementById('shop-products');
    grid.innerHTML = state.products.map(p => `
        <div class="product-card">
            <img src="${p.image}" alt="${p.name}" class="product-image">
            <div class="product-info">
                <h3>${p.name}</h3>
                <span class="price">$${p.price.toFixed(2)}</span>
                <button class="btn-primary full-width" onclick="addToCart(${p.id})">Add to Cart</button>
            </div>
        </div>
    `).join('');
    updateCartCount();
}

function addToCart(productId) {
    const product = state.products.find(p => p.id === productId);
    state.cart.push(product);
    updateCartCount();
    // Simple notification
    const btn = event.target;
    const originalText = btn.innerText;
    btn.innerText = 'Added!';
    setTimeout(() => btn.innerText = originalText, 1000);
}

function updateCartCount() {
    document.getElementById('cart-count').innerText = state.cart.length;
}

function renderCart() {
    const container = document.getElementById('cart-items');
    if (state.cart.length === 0) {
        container.innerHTML = '<p>Your cart is empty.</p>';
    } else {
        container.innerHTML = state.cart.map((item, index) => `
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; border-bottom: 1px solid var(--border); padding-bottom: 10px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <img src="${item.image}" style="width: 40px; height: 40px; border-radius: 4px;">
                    <span>${item.name}</span>
                </div>
                <div>
                    <span>$${item.price.toFixed(2)}</span>
                    <button style="background: none; border: none; color: var(--danger); cursor: pointer; margin-left: 10px;" onclick="removeFromCart(${index})"><i class="fa-solid fa-times"></i></button>
                </div>
            </div>
        `).join('');
    }
    updateCartTotals();
}

function removeFromCart(index) {
    state.cart.splice(index, 1);
    renderCart();
    updateCartCount();
}

function updateCartTotals() {
    const subtotal = state.cart.reduce((sum, item) => sum + item.price, 0);
    document.getElementById('cart-subtotal').innerText = `$${subtotal.toFixed(2)}`;
    document.getElementById('cart-total').innerText = `$${subtotal.toFixed(2)}`;
}

function renderUserOrders() {
    const container = document.getElementById('user-orders-list');
    // In a real app, we would filter by user ID. Here we show all for demo or assume single user context.
    // Let's filter by "current session" logic or just show all since it's a demo.
    // For better demo, let's show all orders.
    const myOrders = state.orders.sort((a, b) => b.id - a.id);

    if (myOrders.length === 0) {
        container.innerHTML = '<p>No orders found.</p>';
        return;
    }

    container.innerHTML = myOrders.map(order => `
        <div class="user-order-card">
            <div class="user-order-header">
                <span>#${order.id}</span>
                <span>${new Date(order.date).toLocaleDateString()}</span>
            </div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="status-badge status-${order.status.toLowerCase()}">${order.status}</span>
                <span style="font-weight: bold;">$${order.total.toFixed(2)}</span>
            </div>
            <div style="margin-top: 10px; font-size: 0.9rem; color: var(--text-muted);">
                ${order.items.map(item => `<div>${item.name}</div>`).join('')}
            </div>
        </div>
    `).join('');
}

// --- Checkout & GPS ---
let currentLocation = null;

function getLocation() {
    const status = document.getElementById('location-status');
    if (!navigator.geolocation) {
        status.innerText = "Geolocation is not supported by your browser";
        return;
    }
    status.innerText = "Locating...";
    navigator.geolocation.getCurrentPosition((position) => {
        currentLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
        };
        status.innerText = "Location acquired!";
        status.style.color = "var(--success)";
    }, () => {
        status.innerText = "Unable to retrieve your location";
        status.style.color = "var(--danger)";
    });
}

function placeOrder(e) {
    e.preventDefault();
    const order = {
        id: Date.now(),
        customer: {
            name: document.getElementById('c-name').value,
            phone: document.getElementById('c-phone').value
        },
        items: [...state.cart],
        total: state.cart.reduce((sum, item) => sum + item.price, 0),
        paymentMethod: document.getElementById('c-payment').value,
        location: currentLocation,
        status: 'Pending',
        date: new Date().toISOString()
    };

    state.orders.push(order);
    StorageService.save('orders', state.orders);

    // Reset
    state.cart = [];
    updateCartCount();
    closeModal('checkout-modal');
    closeModal('cart-modal');

    // Switch to Thank You view
    switchView('thankYou');
}

// --- Map Integration ---
let map;
function viewLocation(lat, lng) {
    document.getElementById('map-modal').classList.remove('hidden');

    // Wait for modal to be visible to render map correctly
    setTimeout(() => {
        if (map) {
            map.remove();
        }
        map = L.map('map').setView([lat, lng], 13);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(map);
        L.marker([lat, lng]).addTo(map)
            .bindPopup('Customer Location')
            .openPopup();
    }, 100);
}

// --- Event Listeners ---
document.addEventListener('DOMContentLoaded', () => {
    StorageService.init();

    // Auth
    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        login(document.getElementById('username').value, document.getElementById('password').value);
    });
    document.getElementById('admin-logout').addEventListener('click', logout);
    document.getElementById('user-logout').addEventListener('click', logout);

    // Admin Tabs
    document.querySelectorAll('.nav-links li').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.nav-links li').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            document.querySelectorAll('.admin-page').forEach(p => p.classList.add('hidden'));
            document.getElementById(`${tab.dataset.tab}-page`).classList.remove('hidden');

            // Refresh data if needed
            if (tab.dataset.tab === 'orders') renderOrdersList();
        });
    });

    // Modals
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.target.closest('.modal').classList.add('hidden');
        });
    });

    // Product Modal
    document.getElementById('add-product-btn').addEventListener('click', () => {
        document.getElementById('product-modal').classList.remove('hidden');
    });

    document.getElementById('product-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const newProduct = {
            name: document.getElementById('p-name').value,
            price: parseFloat(document.getElementById('p-price').value),
            image: document.getElementById('p-image').value,
            description: document.getElementById('p-desc').value
        };
        addProduct(newProduct);
    });

    // Cart & Checkout
    // Cart & Checkout
    document.getElementById('cart-btn').addEventListener('click', () => {
        renderCart();
        document.getElementById('cart-modal').classList.remove('hidden');
    });

    document.getElementById('checkout-btn').addEventListener('click', () => {
        document.getElementById('checkout-modal').classList.remove('hidden');
    });

    document.getElementById('share-location-btn').addEventListener('click', getLocation);
    document.getElementById('checkout-form').addEventListener('submit', placeOrder);

    document.getElementById('my-orders-btn').addEventListener('click', () => {
        renderUserOrders();
        document.getElementById('user-orders-modal').classList.remove('hidden');
    });

    // Thank You Page
    document.getElementById('back-to-shop-btn').addEventListener('click', () => {
        switchView('user');
        renderShop();
    });

    // Expose functions to window for onclick events in HTML strings
    window.deleteProduct = deleteProduct;
    window.addToCart = addToCart;
    window.removeFromCart = removeFromCart;
    window.viewLocation = viewLocation;
    window.updateOrderStatus = updateOrderStatus;
});
