const user = JSON.parse(sessionStorage.getItem("currentUser"));
const navLinks = document.getElementById("navLinks");

if (user) {
    navLinks.innerHTML = `
        <a href="index.html" class="nav-link">Home</a>
        <a href="shop.html" class="nav-link">Shop</a>
        <a href="cart.html" class="nav-link">Cart</a>
        <a href="profile.html" class="nav-link active">Profile</a>
        ${user.role === 'admin' ? '<a href="admin.html" class="nav-link">Admin</a>' : ''}
        <a href="#" id="logoutBtn" class="nav-link" style="color: #ef4444;">Logout</a>
    `;

    document.getElementById("logoutBtn").addEventListener("click", handleLogout);

} else {
    window.location.href = "../view/login.html";
}


const fullNameInput = document.getElementById("editName");
const emailInput = document.getElementById("editEmail");
const avatar = document.querySelector(".profile-avatar");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const logoutBtnSide = document.getElementById("logoutBtnSide");


logoutBtnSide?.addEventListener("click", handleLogout);
document.getElementById("logoutBtnFooter")?.addEventListener("click", handleLogout);

const accountTab = document.getElementById("accountTab");
const ordersTab = document.getElementById("ordersTab");
const securityTab = document.getElementById("securityTab");
const accountSection = document.getElementById("accountSection");
const ordersSection = document.getElementById("ordersSection");
const securitySection = document.getElementById("securitySection");
const ordersList = document.getElementById("ordersList");


const editBtn = document.getElementById("editBtn");
const cancelBtn = document.getElementById("cancelBtn");
const saveActions = document.getElementById("saveActions");
const profileForm = document.getElementById("profileForm");

accountTab?.addEventListener("click", (e) => {
    e.preventDefault();
    showSection('account');
});

ordersTab?.addEventListener("click", (e) => {
    e.preventDefault();
    showSection('orders');
    loadOrders();
});

securityTab?.addEventListener("click", (e) => {
    e.preventDefault();
    showSection('security');
});

function showSection(section) {
    accountSection.style.display = section === 'account' ? 'block' : 'none';
    ordersSection.style.display = section === 'orders' ? 'block' : 'none';
    securitySection.style.display = section === 'security' ? 'block' : 'none';

    accountTab.style.fontWeight = section === 'account' ? '700' : '400';
    ordersTab.style.fontWeight = section === 'orders' ? '700' : '400';
    securityTab.style.fontWeight = section === 'security' ? '700' : '400';
}


editBtn?.addEventListener("click", () => {
    toggleEditMode(true);
});

cancelBtn?.addEventListener("click", () => {
    toggleEditMode(false);
    loadData();
});

function toggleEditMode(isEditing) {
    fullNameInput.disabled = !isEditing;
    emailInput.disabled = !isEditing;
    editBtn.style.display = isEditing ? 'none' : 'block';
    saveActions.style.display = isEditing ? 'flex' : 'none';
}

profileForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = {
        fullName: fullNameInput.value,
        email: emailInput.value
    };

    try {
        const response = await fetch(`http://localhost:3000/users/update/${user.id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        const result = await response.json();

        if (result.success) {
            const updatedUser = { ...user, ...result.user };
            sessionStorage.setItem("currentUser", JSON.stringify(updatedUser));
            alert("Profile updated successfully!");
            toggleEditMode(false);
            location.reload();
        } else {
            alert(result.message);
        }
    } catch (e) {
        console.error("Update failed:", e);
    }
});


const passwordForm = document.getElementById("passwordForm");
passwordForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const currentPassword = document.getElementById("currentPassword").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (newPassword !== confirmPassword) {
        alert("New passwords do not match!");
        return;
    }

    try {
        const response = await fetch(`http://localhost:3000/users/change-password/${user.id}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ currentPassword, newPassword })
        });
        const result = await response.json();

        if (result.success) {
            alert("Password changed successfully!");
            passwordForm.reset();
        } else {
            alert(result.message);
        }
    } catch (e) {
        console.error("Password change failed:", e);
    }
});


function loadData() {
    if (!user) return;

    profileEmail.textContent = user.email;

    fullNameInput.value = user.fullName;
    emailInput.value = user.email;

    const initials = user.fullName ? user.fullName.split(" ").map(name => name[0]).join("").toUpperCase() : "U";
    avatar.textContent = initials.substring(0, 2);
}

function handleLogout() {
    sessionStorage.removeItem("currentUser");
    window.location.href = "../view/index.html";
}

function handleSave() {
    alert("Save functionality coming soon.");
}

async function loadOrders() {
    try {
        const response = await fetch(`http://localhost:3000/orders/user/${user.id}`);
        const data = await response.json();

        if (data.success) {
            renderOrders(data.orders);
        } else {
            ordersList.innerHTML = '<p style="color: var(--text-secondary);">Failed to load orders.</p>';
        }
    } catch (e) {
        console.error("Failed to load orders:", e);
        ordersList.innerHTML = '<p style="color: var(--text-secondary);">Error loading orders.</p>';
    }
}

function renderOrders(orders) {
    if (orders.length === 0) {
        ordersList.innerHTML = '<p style="color: var(--text-secondary);">You have no orders yet.</p>';
        return;
    }

    ordersList.innerHTML = orders.map(order => `
        <div class="order-card" style="border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.5rem; margin-bottom: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; border-bottom: 1px solid var(--border-color); padding-bottom: 0.5rem;">
                <div>
                    <span style="font-weight: 700;">Order #${order.id}</span>
                    <span style="color: var(--text-light); font-size: 0.9rem; margin-left: 1rem;">${new Date(order.createdAt).toLocaleDateString()}</span>
                </div>
                <span class="status-badge" style="background: #e0e7ff; color: #4338ca; padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.8rem; font-weight: 600;">${order.status}</span>
            </div>
            <div class="order-items">
                ${order.items.map(item => `
                    <div style="display: flex; justify-content: space-between; font-size: 0.9rem; margin-bottom: 0.25rem;">
                        <span>${item.product.title} (x${item.quantity})</span>
                        <span>${(parseFloat(item.price) * item.quantity).toFixed(2)} DH</span>
                    </div>
                `).join('')}
            </div>
            <div style="margin-top: 1rem; text-align: right; font-weight: 700; color: var(--primary-color);">
                Total: ${parseFloat(order.total).toFixed(2)} DH
            </div>
        </div>
    `).join('');
}

loadData();

