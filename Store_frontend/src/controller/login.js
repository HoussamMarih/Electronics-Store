const user = JSON.parse(sessionStorage.getItem("currentUser"));
if (user) {
    window.location.href = "../view/index.html";
}

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const message = document.getElementById("message");

loginBtn.addEventListener("click", handleLogin);

async function handleLogin(event) {
    event.preventDefault();

    let email = emailInput.value;
    let password = passwordInput.value;
    if (email === "" || password === "") {
        message.textContent = "All fields are required";
        message.style.color = "red";
        return;
    }
    try {
        const response = await fetch('http://localhost:3000/auth/login', {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();

        if (data.success === true) {
            message.textContent = data.message;
            message.style.color = "green";
            sessionStorage.setItem("currentUser", JSON.stringify(data.user));
            setTimeout(() => {
                window.location.href = "../view/shop.html";
            }, 500);
        } else {
            message.textContent = data.message;
            message.style.color = "red";
        }

    } catch (e) {
        console.error(e);
    }
}