document.addEventListener("DOMContentLoaded", () => {
    if (!isLoggedIn()) {
        window.location.href = "login.html";
        return;
    }
    loadDashboardStats();
    loadOrders();
});

async function loadDashboardStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/stats`, {
            headers: getHeaders()
        });

        if (response.status === 401 || response.status === 403) {
            return;
        }

        const data = await response.json();
        const totalProducts = document.getElementById("totalProducts");
        const totalOrders = document.getElementById("totalOrders");
        const totalRevenue = document.getElementById("totalRevenue");

        if (totalProducts) totalProducts.textContent = Number(data.totalProducts || 0);
        if (totalOrders) totalOrders.textContent = Number(data.totalOrders || 0);
        if (totalRevenue) totalRevenue.textContent = `₹${Number(data.revenue || 0).toLocaleString()}`;
    } catch (error) {
        console.error(error);
    }
}

async function loadOrders() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/orders`, {
            headers: getHeaders()
        });

        if (response.status === 401 || response.status === 403) {
            return;
        }

        const data = await response.json();
        const ordersTable = document.getElementById("ordersTable");
        if (!ordersTable) return;

        ordersTable.innerHTML = "";
        (data.orders || []).forEach((order) => {
            ordersTable.innerHTML += `
                <tr>
                    <td>${escapeHtml(order._id)}</td>
                    <td>${escapeHtml(order.user?.name || "N/A")}</td>
                    <td>₹${Number(order.totalAmount || 0).toLocaleString()}</td>
                    <td>${escapeHtml(order.orderStatus)}</td>
                </tr>
            `;
        });
    } catch (error) {
        console.error(error);
    }
}
