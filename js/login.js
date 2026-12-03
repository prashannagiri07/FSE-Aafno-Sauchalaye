// =====================================================
//  login.js - only for index.html (login + register)
//  needs data.js to be loaded first
// =====================================================

// if the person is already logged in, skip the login page
if (currentUser != null) {
  goToDashboard();
}

// open the correct page depending on role
function goToDashboard() {
  if (currentUser.role == "admin") {
    window.location.href = "admin.html";
  } else {
    window.location.href = "user.html";
  }
}

// press Enter key to submit the forms
document.getElementById("loginPassword").addEventListener("keydown", function (e) {
  if (e.key == "Enter") {
    login();
  }
});

document.getElementById("regConfirmPassword").addEventListener("keydown", function (e) {
  if (e.key == "Enter") {
    register();
  }
});

// ---------- switching between login and register ----------
function showLoginTab() {
  document.getElementById("loginForm").classList.remove("hidden");
  document.getElementById("registerForm").classList.add("hidden");
  document.getElementById("tabLogin").classList.add("active");
  document.getElementById("tabRegister").classList.remove("active");
  document.getElementById("registerError").textContent = "";
}

function showRegisterTab() {
  document.getElementById("loginForm").classList.add("hidden");
  document.getElementById("registerForm").classList.remove("hidden");
  document.getElementById("tabLogin").classList.remove("active");
  document.getElementById("tabRegister").classList.add("active");
  document.getElementById("loginError").textContent = "";
}

// ---------- show / hide password ----------
function togglePassword(inputId, button) {
  var input = document.getElementById(inputId);

  if (input.type == "password") {
    input.type = "text";
    button.textContent = "Hide";
  } else {
    input.type = "password";
    button.textContent = "Show";
  }
}

// ---------- register ----------
function register() {
  var name = document.getElementById("regName").value.trim();
  var username = document.getElementById("regUsername").value.trim().toLowerCase();
  var password = document.getElementById("regPassword").value;
  var confirmPassword = document.getElementById("regConfirmPassword").value;
  var error = document.getElementById("registerError");

  if (name == "" || username == "" || password == "" || confirmPassword == "") {
    error.textContent = "Please fill all the fields.";
    return;
  }

  if (password.length < 6) {
    error.textContent = "Password must be at least 6 characters.";
    return;
  }

  if (password != confirmPassword) {
    error.textContent = "Passwords do not match.";
    return;
  }

  if (username == ADMIN_USERNAME) {
    error.textContent = "This username is not allowed.";
    return;
  }

  for (var i = 0; i < users.length; i++) {
    if (users[i].username.toLowerCase() == username) {
      error.textContent = "Username already taken.";
      return;
    }
  }

  users.push({ name: name, username: username, password: password, favs: [] });
  saveData();

  // login automatically
  currentUser = { name: name, username: username, role: "user" };
  localStorage.setItem("currentUser", JSON.stringify(currentUser));
  goToDashboard();
}

// ---------- login ----------
function login() {
  var username = document.getElementById("loginUsername").value.trim().toLowerCase();
  var password = document.getElementById("loginPassword").value;
  var error = document.getElementById("loginError");

  // check admin first (username is not case sensitive, password is)
  if (username == ADMIN_USERNAME && password == ADMIN_PASSWORD) {
    currentUser = { name: "Admin", username: "admin", role: "admin" };
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    goToDashboard();
    return;
  }

  // check normal users
  for (var i = 0; i < users.length; i++) {
    if (users[i].username.toLowerCase() == username && users[i].password == password) {
      currentUser = { name: users[i].name, username: users[i].username, role: "user" };
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      goToDashboard();
      return;
    }
  }

  error.textContent = "Wrong username or password.";
}
