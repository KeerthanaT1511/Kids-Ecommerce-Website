// Register Form Logic
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const error = document.getElementById("registerError");

    let users = JSON.parse(localStorage.getItem("users") || "[]");

    if (users.find(user => user.email === email)) {
      error.textContent = "Email already registered!";
      return;
    }

    if (password !== confirmPassword) {
      error.textContent = "Passwords do not match!";
      return;
    }

    // Save new user
    const newUser = { username, email, password };
    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    // ✅ Optionally log them in immediately after register:
    localStorage.setItem("loggedInUser", JSON.stringify(newUser));

    error.textContent = "";
    alert("Registered successfully!");
    window.location.href = "login.html"; // or "index.html" if auto-login
  });
}


// Login Form Logic
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;
    const error = document.getElementById("loginError");

    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
      // ✅ Save whole object (not just string)
      localStorage.setItem("loggedInUser", JSON.stringify(user));
      error.textContent = "";
      window.location.href = "index.html";
    } else {
      error.textContent = "Invalid username or password";
    }
  });
}


