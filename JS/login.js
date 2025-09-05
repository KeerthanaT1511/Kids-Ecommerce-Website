document.addEventListener("DOMContentLoaded", function () {
  const user = JSON.parse(localStorage.getItem("loggedInUser"));
  const userInfo = document.getElementById("user-info");

  if (user && userInfo) {
    userInfo.innerHTML = `
      <span class="nav-link fw-semibold text-success">Welcome, ${user.username}</span>
      <button class="btn btn-outline-secondary btn-sm ms-2" onclick="logout()">Logout</button>
    `;
  }
});

function logout() {
  localStorage.removeItem("loggedInUser");
  window.location.reload();
}