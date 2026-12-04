const API_BASE_URL =
    window.location.protocol === "file:"
        ? "http://localhost:5000/api"
        : `${window.location.origin}/api`;

function getToken() {
    return localStorage.getItem("token");
}

function getHeaders() {
    const headers = {
        "Content-Type": "application/json"
    };
    const token = getToken();
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }
    return headers;
}

function isLoggedIn() {
    return !!getToken();
}

function logout() {
    localStorage.removeItem("token");
    window.location.href = "login.html";
}

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
