const ordersContainer = document.getElementById("ordersContainer");

async function loadOrders() {
    if (!isLoggedIn()) {
        if (ordersContainer) {
            ordersContainer.innerHTML = `<div class="no-orders"><h2>Sign in to view your orders</h2><a href="login.html">Sign In</a></div>`;
        }
        return;
    }

    try {
        const res = await fetch(`${API_BASE_URL}/orders`, {
            headers: getHeaders()
        });

        if (res.status === 401) {
            logout();
            return;
        }

        const data = await res.json();
        if (!ordersContainer) return;

        const orders = data.orders || [];
        if (!orders.length) return;

        ordersContainer.innerHTML = "";

        orders.forEach((order) => {
            const safeId = escapeHtml(order._id);
            const safeStatus = escapeHtml(order.orderStatus);
            const total = Number(order.totalAmount || 0).toLocaleString();

            ordersContainer.innerHTML += `
            <div class="order-card">
                <h3>Order #${safeId}</h3>
                <p>Status: ${safeStatus}</p>
                <p>Total: ₹${total}</p>
            </div>
            `;
        });
    } catch (error) {
        console.error(error);
    }
}

loadOrders();
