const user = JSON.parse(sessionStorage.getItem("currentUser"));
const navLinks = document.getElementById("navLinks");
const productsSection = document.querySelector(".product-grid");
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const message = document.getElementById("msg");
const filterBtn = document.getElementById("filterBtn");
const clearBtn = document.getElementById("clearBtn");
const minInput = document.getElementById("min");
const maxInput = document.getElementById("max");
const toastContainer = document.getElementById("toastContainer");


if (user) {
    navLinks.innerHTML = `
        <a href="index.html" class="nav-link">Home</a>
        <a href="shop.html" class="nav-link active">Shop</a>
        <a href="cart.html" class="nav-link">Cart</a>
        <a href="profile.html" class="nav-link">Profile</a>
        ${user.role === 'admin' ? '<a href="admin.html" class="nav-link">Admin</a>' : ''}
        <a href="#" id="logoutBtn" class="nav-link" style="color: #ef4444;">Logout</a>
    `;

    document.getElementById("logoutBtn").addEventListener("click", () => {
        sessionStorage.removeItem("currentUser");
        window.location.href = "../view/index.html";
    });

} else {
    navLinks.innerHTML = `
        <a href="index.html" class="nav-link">Home</a>
        <a href="shop.html" class="nav-link active">Shop</a>
        <a href="login.html" class="btn btn-outline" style="padding: 0.5rem 1rem;">Log In</a>
        <a href="signup.html" class="btn btn-primary" style="padding: 0.5rem 1rem;">Sign Up</a>
    `;
}

function displayProducts(products) {
    productsSection.innerHTML = '';

    products.forEach((product) => {
        const card = document.createElement("div");
        card.classList.add("card", "product-card");
        card.innerHTML = `
            <div class="product-image-container">
                <img src="${product.image}" alt="${product.title}">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.title}</h3>
                <p class="product-price">${product.price} DH</p>
                <button class="btn btn-primary add-to-cart-btn" data-id="${product.id}">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 20a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm7 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm-7-19L3.57 2.36A1 1 0 0 0 2 3.32v.12a.94.94 0 0 0 .1.35l3.86 11.58A3 3 0 0 0 8.82 17h8.84a3 3 0 0 0 2.87-1.92l2.36-6.64A1 1 0 0 0 22 8h-1a1 1 0 0 1-.94.66L17.7 15.28a1 1 0 0 1-.94.64H8.82a1 1 0 0 1-.94-.64L4.72 5H21v-2H5.28L4.64 1.18A1 1 0 0 0 3.7 0H2v2h1.3z"/></svg>
                    Add to Cart
                </button>
            </div>
        `;
        productsSection.appendChild(card);
    });

    const addBtn = document.querySelectorAll(".add-to-cart-btn");

    addBtn.forEach(btn => {
        btn.addEventListener("click", () => {
            const productId = btn.getAttribute("data-id");
            if (!user) {
                window.location.href = "../view/login.html";
                return;
            }
            handleAdd(productId, user.id);
        });
    });
}

async function loadProducts() {
    try {
        const response = await fetch("http://localhost:3000/Products/allProducts");
        const data = await response.json();

        displayProducts(data.products);
    } catch (e) {
        console.error("Failed to load products:", e);
        productsSection.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: red;">Failed to load products. Please try again later.</p>';
    }
}

loadProducts();


async function handleAdd(productId, userId) {
    try {
        const response = await fetch("http://localhost:3000/cart/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ productId, userId }),
        });
        const data = await response.json();
        if (data.success === true) {
            showToast(data.message, 'success');
        }
    } catch (error) {
        console.error("Error adding to cart:", error);
        showToast("Error adding product to cart", 'error');
    }
}

filterBtn.addEventListener("click", handleFilter);
clearBtn.addEventListener("click", clearFilters);
searchBtn.addEventListener("click", handleFilter);

async function handleFilter() {
    const categories = Array.from(document.querySelectorAll(".category-checkbox:checked")).map(cb => cb.value);
    const minPrice = minInput.value;
    const maxPrice = maxInput.value;
    const name = searchInput.value;

    const filters = {};
    if (name) filters.name = name;
    if (categories.length > 0) filters.categories = categories;
    if (minPrice) filters.minPrice = minPrice;
    if (maxPrice) filters.maxPrice = maxPrice;

    try {
        const response = await fetch("http://localhost:3000/products/filter", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(filters)
        });
        const data = await response.json();

        if (data.success === true) {
            if (data.products.length > 0) {
                displayProducts(data.products);
                message.textContent = "";
            } else {
                productsSection.innerHTML = '<p style="grid-column: 1/-1; text-align: center;">No products matching your filters.</p>';
                message.textContent = "";
            }
        }
    } catch (e) {
        console.error("Filter failed:", e);
        message.textContent = "Error applying filters";
        message.style.color = "red";
    }
}

function clearFilters() {
    searchInput.value = "";
    minInput.value = "";
    maxInput.value = "";
    document.querySelectorAll(".category-checkbox").forEach(cb => cb.checked = false);
    message.textContent = "";
    loadProducts();
}

function showToast(msg, type = 'success') {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    let icon = '';
    if (type === 'success') icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>';
    else if (type === 'error') icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>';

    toast.innerHTML = `
        ${icon}
        <span>${msg}</span>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
        toast.classList.add("fade-out");
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}