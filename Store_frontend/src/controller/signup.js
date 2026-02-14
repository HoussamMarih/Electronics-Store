const user = JSON.parse(sessionStorage.getItem("currentUser"));
if (user) {
    window.location.href = "../view/index.html";
}

const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const signupBtn = document.getElementById("signupBtn");
const message = document.getElementById("message");

signupBtn.addEventListener("click", handleSignup);

async function handleSignup(event) {
    event.preventDefault();

    let fullName = fullNameInput.value;
    let email = emailInput.value;
    let password = passwordInput.value;
    let confirmPassword = confirmPasswordInput.value;

    if (fullName === "" || email === "" || password === "") {
        message.textContent = "All fields are required";
        message.style.color = "red";
        return;
    }

    if (password !== confirmPassword) {
        message.textContent = "Passwords do not match";
        message.style.color = "red";
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/auth/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ fullName, email, password })
        });
        const data = await response.json();
        if (data.success) {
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