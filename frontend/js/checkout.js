const checkoutForm = document.getElementById("checkoutForm");

if (checkoutForm) {
    checkoutForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        if (!isLoggedIn()) {
            window.location.href = "login.html";
            return;
        }

        const shippingAddress = document.getElementById("shippingAddress").value.trim();

        const res = await fetch(`${API_BASE_URL}/orders`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({ shippingAddress })
        });

        const data = await res.json();

        if (res.ok && data.success) {
            alert("Order Placed Successfully");
            window.location.href = "orders.html";
        } else {
            alert(data.message || "Unable to place order");
        }
    });
}
