const user = JSON.parse(sessionStorage.getItem("currentUser"));
if (!user) {
    window.location.href = "../view/login.html";
}

const navLinks = document.getElementById("navLinks");
const summaryItemsContainer = document.getElementById("summaryItems");
const totalElement = document.getElementById("total");
const subtotalElement = document.getElementById("subtotal");
const placeOrderBtn = document.getElementById("placeOrderBtn");
const checkoutForm = document.getElementById("checkoutForm");
const toastContainer = document.getElementById("toastContainer");


if (user) {
    navLinks.innerHTML = `
        <a href="index.html" class="nav-link">Home</a>
        <a href="shop.html" class="nav-link">Shop</a>
        <a href="cart.html" class="nav-link">Cart</a>
        <a href="profile.html" class="nav-link">Profile</a>
        ${user.role === 'admin' ? '<a href="admin.html" class="nav-link">Admin</a>' : ''}
        <a href="#" id="logoutBtn" class="nav-link" style="color: #ef4444;">Logout</a>
    `;

    document.getElementById("logoutBtn").addEventListener("click", () => {
        sessionStorage.removeItem("currentUser");
        window.location.href = "../view/index.html";
    });

    
}

function displaySummary(items) {
    let subtotal = 0;
    summaryItemsContainer.innerHTML = "";

    items.forEach((item) => {
        const itemTotal = parseFloat(item.product.price) * item.quantity;
        subtotal += itemTotal;

        const summaryItem = document.createElement("div");
        summaryItem.className = "summary-item";
        summaryItem.innerHTML = `
            <span class="summary-item-name">${item.product.title} (x${item.quantity})</span>
            <span class="summary-item-price">${itemTotal.toFixed(2)} DH</span>
        `;
        summaryItemsContainer.appendChild(summaryItem);
    });

    if (subtotalElement) {
        subtotalElement.textContent = `${subtotal.toFixed(2)} DH`;
    }
    if (totalElement) {

        totalElement.textContent = `${subtotal.toFixed(2)} DH`;
    }
}

async function loadCartItems() {
    try {
        const response = await fetch("http://localhost:3000/cart/items", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ userId: user.id })
        });

        const data = await response.json();

        if (data.cart.items && data.cart.items.length > 0) {
            displaySummary(data.cart.items);
        } else {
            summaryItemsContainer.innerHTML = '<p style="color: var(--text-secondary); font-size: 0.9rem;">Your cart is empty.</p>';
            placeOrderBtn.disabled = true;
            placeOrderBtn.style.opacity = "0.5";
            placeOrderBtn.style.cursor = "not-allowed";
        }
    } catch (e) {
        console.error("Failed to load cart items:", e);
    }
}

loadCartItems();

placeOrderBtn.addEventListener("click", async (e) => {
    e.preventDefault();

    if (!checkoutForm.checkValidity()) {
        checkoutForm.reportValidity();
        return;
    }

    const orderData = {
        userId: user.id,
        fullName: document.getElementById("fullName").value,
        email: document.getElementById("email").value,
        phone: document.getElementById("phone").value,
        address: document.getElementById("address").value,
        paymentMethod: document.querySelector('input[name="payment"]:checked').id
    };

    try {
        const response = await fetch("http://localhost:3000/orders/create", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(orderData)
        });

        const data = await response.json();

        if (data.success) {
            showToast("Thank you for your order! Your request is being processed.", 'success');
            setTimeout(() => {
                window.location.href = "profile.html";
            }, 2000);
        } else {
            showToast(data.message || "Failed to place order", 'error');
        }
    } catch (e) {
        console.error("Order failed:", e);
        showToast("An error occurred while placing your order.", 'error');
    }
});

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
