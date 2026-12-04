const cartContainer = document.getElementById("cartContainer");

async function loadCart() {
    if (!isLoggedIn()) {
        if (cartContainer) {
            cartContainer.innerHTML = `<div class="empty-cart"><h2>Please sign in to view your cart</h2><a href="login.html">Sign In</a></div>`;
        }
        return;
    }

    try {
        const res = await fetch(`${API_BASE_URL}/cart`, {
            headers: getHeaders()
        });

        if (res.status === 401) {
            logout();
            return;
        }

        const cart = await res.json();
        if (!cartContainer) return;

        cartContainer.innerHTML = "";
        const items = (cart.items || []).filter((item) => item.product);

        if (!items.length) {
            cartContainer.innerHTML = `<div class="empty-cart"><h2>Your cart is empty</h2><a href="products.html">Browse Products</a></div>`;
            updateSummary(0);
            return;
        }

        let subtotal = 0;
        items.forEach((item) => {
            const safeName = escapeHtml(item.product.name);
            const safeId = escapeHtml(item.product._id);
            const qty = Number(item.quantity || 1);
            const price = Number(item.product.price || 0);
            subtotal += price * qty;

            cartContainer.innerHTML += `
            <div class="cart-item">
                <div>
                    <h3>${safeName}</h3>
                    <p>Qty: ${qty}</p>
                    <p>₹${price.toLocaleString()}</p>
                </div>
                <button onclick="removeItem('${safeId}')">Remove</button>
            </div>
            `;
        });

        updateSummary(subtotal);
    } catch (error) {
        console.error(error);
    }
}

function updateSummary(subtotal) {
    const subEl = document.getElementById("subtotal");
    const totalEl = document.getElementById("cartTotal");
    if (subEl) subEl.textContent = `₹${subtotal.toLocaleString()}`;
    if (totalEl) {
        const total = subtotal > 0 ? subtotal + 99 + 50 : 0;
        totalEl.textContent = `₹${total.toLocaleString()}`;
    }
}

async function removeItem(id) {
    await fetch(`${API_BASE_URL}/cart/remove/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: getHeaders()
    });
    loadCart();
}

loadCart();
