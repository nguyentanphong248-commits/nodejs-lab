// =========================
// ĐĂNG KÝ
// =========================
async function register() {
    const username = document.getElementById("registerUser").value;
    const password = document.getElementById("registerPass").value;

    const res = await fetch("/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    alert(data.message);

    if (data.success) {
        window.location.href = "login.html";
    }
}

// =========================
// ĐĂNG NHẬP
// =========================
async function login() {
    const username = document.getElementById("loginUser").value;
    const password = document.getElementById("loginPass").value;

    const res = await fetch("/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    alert(data.message);

    if (data.success) {
        localStorage.setItem("user", username);

        window.location.href = "index.html";
    }
}