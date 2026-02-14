const user = JSON.parse(sessionStorage.getItem("currentUser"));

if (!user || user.role !== 'admin') {
    window.location.href = "index.html";
}

const navLinks = document.getElementById("navLinks");
if (user) {
    navLinks.innerHTML = `
        <a href="index.html" class="nav-link">Home</a>
        <a href="shop.html" class="nav-link">Shop</a>
        <a href="cart.html" class="nav-link">Cart</a>
        <a href="profile.html" class="nav-link">Profile</a>
        <a href="admin.html" class="nav-link active">Admin</a>
        <a href="#" id="logoutBtn" class="nav-link" style="color: #ef4444;">Logout</a>
    `;

    document.getElementById("logoutBtn").addEventListener("click", () => {
        sessionStorage.removeItem("currentUser");
        window.location.href = "index.html";
    });
}

const sections = document.querySelectorAll('.admin-section');
const navItems = document.querySelectorAll('.admin-nav-item');

navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const targetSection = item.getAttribute('data-section');
        showSection(targetSection);
    });
});

function showSection(sectionId) {
    sections.forEach(s => s.style.display = 'none');
    navItems.forEach(n => n.classList.remove('active'));

    document.getElementById(`section-${sectionId}`).style.display = 'block';
    document.querySelector(`[data-section="${sectionId}"]`).classList.add('active');

    if (sectionId === 'overview') loadOverview();
    if (sectionId === 'products') loadProducts();
    if (sectionId === 'orders') loadOrders();
    if (sectionId === 'users') loadUsers();
}

async function loadOverview() {
    try {
        const [prodRes, orderRes, userRes] = await Promise.all([
            fetch('http://localhost:3000/products/allProducts'),
            fetch('http://localhost:3000/orders/all'),
            fetch('http://localhost:3000/users/all')
        ]);

        const prodData = await prodRes.json();
        const orderData = await orderRes.json();
        const userData = await userRes.json();

        document.getElementById('stat-products').textContent = prodData.products.length;
        document.getElementById('stat-orders').textContent = orderData.orders.length;
        document.getElementById('stat-users').textContent = userData.length;
    } catch (e) {
        console.error("Failed to load overview data:", e);
    }
}

let allProducts = [];

async function loadProducts() {
    try {
        const res = await fetch('http://localhost:3000/products/allProducts');
        const data = await res.json();
        allProducts = data.products;
        renderProducts(allProducts);
    } catch (e) {
        console.error("Failed to load products:", e);
    }
}

function renderProducts(products) {
    const body = document.getElementById('productsBody');
    body.innerHTML = products.map(p => `
        <tr>
            <td><img src="${p.image}" style="height: 40px; width: 40px; object-fit: cover; border-radius: 4px;"></td>
            <td>${p.title}</td>
            <td>${p.category}</td>
            <td>${p.price} DH</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="editProduct(${p.id})">Edit</button>
                <button class="btn btn-outline btn-sm" style="color: #ef4444; border-color: #fca5a5;" onclick="deleteProduct(${p.id})">Delete</button>
            </td>
        </tr>
    `).join('');
}

const productModal = document.getElementById('productModal');
const productForm = document.getElementById('productForm');

window.openProductModal = (product = null) => {
    console.log("openProductModal called with:", product);
    if (!productModal || !productForm) {
        console.error("Critical: productModal or productForm is null!", { productModal, productForm });
        alert("System error: UI elements not found.");
        return;
    }
    if (product) {
        document.getElementById('modalTitle').textContent = 'Edit Product';
        document.getElementById('p-id').value = product.id;
        document.getElementById('p-title').value = product.title;
        document.getElementById('p-price').value = product.price;
        document.getElementById('p-category').value = product.category;
        document.getElementById('p-image').value = product.image;
        document.getElementById('p-stock').value = product.stock;
    } else {
        document.getElementById('modalTitle').textContent = 'Add Product';
        productForm.reset();
        document.getElementById('p-id').value = '';
    }
    productModal.style.display = 'flex';
}

window.closeProductModal = () => {
    productModal.style.display = 'none';
}

productForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('p-id').value;
    const data = {
        title: document.getElementById('p-title').value,
        price: parseFloat(document.getElementById('p-price').value),
        category: document.getElementById('p-category').value,
        image: document.getElementById('p-image').value,
        stock: parseInt(document.getElementById('p-stock').value)
    };

    const url = id ? `http://localhost:3000/products/update/${id}` : 'http://localhost:3000/products/create';
    const method = 'POST';

    try {
        const res = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await res.json();
        if (result.success) {
            showToast(id ? 'Product updated!' : 'Product created!');
            closeProductModal();
            loadProducts();
        } else {
            alert(result.message);
        }
    } catch (e) {
        console.error("Operation failed:", e);
    }
});

window.editProduct = (id) => {
    const product = allProducts.find(p => p.id === id);
    if (product) openProductModal(product);
};

window.deleteProduct = async (id) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
        const res = await fetch(`http://localhost:3000/products/delete/${id}`, { method: 'POST' });
        const result = await res.json();
        if (result.success) {
            showToast('Product deleted!');
            loadProducts();
        }
    } catch (e) {
        console.error("Delete failed:", e);
    }
};

let currentOrders = [];
async function loadOrders() {
    try {
        const res = await fetch('http://localhost:3000/orders/all');
        const data = await res.json();
        currentOrders = data.orders;
        renderOrders(currentOrders);
    } catch (e) {
        console.error("Failed to load orders:", e);
    }
}

function renderOrders(orders) {
    const body = document.getElementById('ordersBody');
    body.innerHTML = orders.map(o => `
        <tr>
            <td>#${o.id}</td>
            <td>${o.user.fullName}<br><small style="color: var(--text-secondary);">${o.user.email}</small></td>
            <td>${o.total} DH</td>
            <td>
                <select onchange="updateOrderStatus(${o.id}, this.value)" style="padding: 0.3rem; border-radius: 4px; border: 1px solid var(--border-color);">
                    <option value="PENDING" ${o.status === 'PENDING' ? 'selected' : ''}>PENDING</option>
                    <option value="SHIPPED" ${o.status === 'SHIPPED' ? 'selected' : ''}>SHIPPED</option>
                    <option value="DELIVERED" ${o.status === 'DELIVERED' ? 'selected' : ''}>DELIVERED</option>
                    <option value="CANCELLED" ${o.status === 'CANCELLED' ? 'selected' : ''}>CANCELLED</option>
                </select>
            </td>
            <td>${new Date(o.createdAt).toLocaleDateString()}</td>
            <td><button class="btn btn-outline btn-sm" onclick="viewOrderDetails(${o.id})">Details</button></td>
        </tr>
    `).join('');
}

window.updateOrderStatus = async (id, status) => {
    try {
        const res = await fetch(`http://localhost:3000/orders/status/${id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        const result = await res.json();
        if (result.success) showToast('Status updated!');
    } catch (e) {
        console.error("Status update failed:", e);
    }
};

window.viewOrderDetails = (id) => {
    const order = currentOrders.find(o => o.id === id);
    if (!order) return;

    let itemsStr = order.items.map(item => `- ${item.product.title} (x${item.quantity})`).join('\n');
    alert(`Order Details #${id}\nCustomer: ${order.user.fullName}\nTotal: ${order.total} DH\nStatus: ${order.status}\n\nItems:\n${itemsStr}`);
}

async function loadUsers() {
    try {
        const res = await fetch('http://localhost:3000/users/all');
        const data = await res.json();
        renderUsers(data);
    } catch (e) {
        console.error("Failed to load users:", e);
    }
}

function renderUsers(users) {
    const body = document.getElementById('usersBody');
    body.innerHTML = users.map(u => `
        <tr>
            <td>${u.id}</td>
            <td>${u.fullName}</td>
            <td>${u.email}</td>
            <td><span class="status-badge" style="background: ${u.role === 'admin' ? '#fee2e2; color: #ef4444;' : '#e0e7ff; color: #4338ca;'}">${u.role}</span></td>
            <td>${new Date(u.createdAt).toLocaleDateString()}</td>
        </tr>
    `).join('');
}

window.showToast = (message, type = 'success') => {
    console.log(`Toast: [${type}] ${message}`);
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.getElementById('toastContainer').appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

window.onerror = function (msg, url, lineNo, columnNo, error) {
    const string = msg.toLowerCase();
    const substring = "script error";
    if (string.indexOf(substring) > -1) {
        alert('Script Error: See Browser Console for Detail');
    } else {
        const message = [
            'Message: ' + msg,
            'URL: ' + url,
            'Line: ' + lineNo,
            'Column: ' + columnNo,
            'Error object: ' + JSON.stringify(error)
        ].join('\n');

        alert(message);
    }
    return false;
};

try {
    loadOverview();
    console.log("Admin JS: Initialization complete.");
} catch (e) {
    console.error("Admin JS: Initialization failed:", e);
}

window.adminDebug = {
    productModal,
    productForm,
    allProducts,
    currentOrders
};
