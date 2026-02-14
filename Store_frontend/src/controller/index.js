const user = JSON.parse(sessionStorage.getItem("currentUser"));
const navLinks = document.getElementById("navLinks");

if (user) {
    navLinks.innerHTML = `
        <a href="index.html">Home</a>
        <a href="shop.html">Shop</a>
        <a href="cart.html">Cart</a>
        <a href="profile.html">Profile</a>
        ${user.role === 'admin' ? '<a href="admin.html">Admin</a>' : ''}
        <a href="#" id="logoutBtn">Logout</a>
    `;

    document.getElementById("logoutBtn").addEventListener("click", () => {
        sessionStorage.removeItem("currentUser");
        window.location.href = "../view/login.html";
    });

} else {
    navLinks.innerHTML = `
        <a href="index.html">Home</a>
        <a href="shop.html">Shop</a>
        <a href="login.html">Login</a>
    `;
}

