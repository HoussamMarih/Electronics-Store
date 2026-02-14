const user = JSON.parse(sessionStorage.getItem("currentUser"));
if (!user) {
    window.location.href = "../view/login.html";
}

const itemsContainer = document.getElementById("cartItems");
const totalElement = document.getElementById("total");
const toastContainer = document.getElementById("toastContainer");
const navLinks = document.getElementById("navLinks");

if (user) {
    navLinks.innerHTML = `
        <a href="index.html" class="nav-link">Home</a>
        <a href="shop.html" class="nav-link">Shop</a>
        <a href="cart.html" class="nav-link active">Cart</a>
        <a href="profile.html" class="nav-link">Profile</a>
        ${user.role === 'admin' ? '<a href="admin.html" class="nav-link">Admin</a>' : ''}
        <a href="#" id="logoutBtn" class="nav-link" style="color: #ef4444;">Logout</a>
    `;

    document.getElementById("logoutBtn").addEventListener("click", () => {
        sessionStorage.removeItem("currentUser");
        window.location.href = "../view/index.html";
    });
}

function displayCart(items) {
    let total = 0;
    itemsContainer.innerHTML = "";

    items.forEach((item) => {
        const card = document.createElement("div");
        card.className = "cart-item";
        card.dataset.id = item.id;

        const itemTotal = parseFloat(item.product.price) * item.quantity;
        total += itemTotal;

        card.innerHTML = `
            <img src="${item.product.image}" alt="${item.product.title}" class="cart-item-img">
            <div class="cart-item-details">
                <span class="cart-item-title">${item.product.title}</span>
                <span class="cart-item-price">${item.product.price} DH</span>
                <div class="qty-control" style="margin-top: 0.5rem; display: flex; align-items: center; gap: 0.5rem;">
                    <button class="btn btn-icon decreaseBtn" style="width: 32px; height: 32px; padding: 0; border: 1px solid var(--border-color); background: white;">−</button>
                    <span class="qty" style="font-weight: 600; min-width: 1.5rem; text-align: center;">${item.quantity}</span>
                    <button class="btn btn-icon increaseBtn" style="width: 32px; height: 32px; padding: 0; border: 1px solid var(--border-color); background: white;">+</button>
                </div>
            </div>
            <div class="cart-item-actions" style="text-align: right;">
                <div style="font-weight: 700; font-size: 1.1rem; margin-bottom: 0.5rem;">${itemTotal.toFixed(2)} DH</div>
                <button class="btn btn-icon remove-btn" style="color: #ef4444; padding: 0.5rem;">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                </button>
            </div>
        `;

        itemsContainer.appendChild(card);


        const decreaseBtn = card.querySelector(".decreaseBtn");
        if (item.quantity === 1) {
            decreaseBtn.disabled = true;
            decreaseBtn.style.opacity = "0.5";
        }

        card.querySelector(".increaseBtn").addEventListener("click", () => {
            updateQuantity(item.id, user.id, "increase");
        });

        decreaseBtn.addEventListener("click", () => {
            updateQuantity(item.id, user.id, "decrease");
        });

        card.querySelector(".remove-btn").addEventListener("click", () => {
            removeItem(item.id, user.id);
        });
    });

    if (totalElement) {
        totalElement.textContent = `${total.toFixed(2)} DH`;
    }
}

async function loadItems() {
    try {
        const response = await fetch("http://localhost:3000/cart/items", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userId: user.id })
        });

        const data = await response.json();

        if (data.cart.items) {
            displayCart(data.cart.items);
        } else {
            itemsContainer.textContent = "Your Cart is empty!"
        }
    } catch (e) {
        console.error("Failed to load items:", e);
    }
}

loadItems();

async function updateQuantity(itemId, userId, type) {
    try {
        const response = await fetch("http://localhost:3000/cart/update", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ itemId, userId, type })
        });
        const data = await response.json();
        if (data.success) {
            loadItems();
        }
    } catch (e) {
        console.error(e);
        showToast("Error removing item from cart", 'error');
    }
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

document.getElementById("checkoutBtn").addEventListener("click", () => {
    window.location.href = "../view/checkout.html";
});

async function removeItem(itemId, userId) {
    try {
        const response = await fetch("http://localhost:3000/cart/remove", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ itemId, userId })
        });
        const data = await response.json();
        if (data.success) {
            loadItems();
            showToast(data.message, 'success');
        }
    } catch (e) {
        console.error(e);
    }

}