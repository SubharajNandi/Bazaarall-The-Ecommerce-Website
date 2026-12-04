const productsGrid = document.getElementById("productsGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

let allProducts = [];

async function fetchProducts() {
    try {
        const response = await fetch(`${API_BASE_URL}/products`);
        const data = await response.json();
        allProducts = data.products || [];
        renderProducts(allProducts);
    } catch (error) {
        console.error("Error loading products:", error);
    }
}

function renderProducts(products) {
    if (!productsGrid) return;

    productsGrid.innerHTML = "";

    if (products.length === 0) {
        productsGrid.innerHTML = `<div class="no-products"><h2>No Products Found</h2></div>`;
        return;
    }

    products.forEach((product) => {
        const safeName = escapeHtml(product.name);
        const safeDesc = escapeHtml(product.description);
        const safeImg = escapeHtml(product.image || "../assets/images/products/air-purifier.svg");
        const safeId = escapeHtml(product._id);
        const price = Number(product.price || 0).toLocaleString();

        productsGrid.innerHTML += `
            <div class="product-card">
                <img src="${safeImg}" alt="${safeName}">
                <div class="product-info">
                    <h3>${safeName}</h3>
                    <p>${safeDesc}</p>
                    <p class="price">₹${price}</p>
                    <button onclick="addToCart('${safeId}')">Add To Cart</button>
                </div>
            </div>
        `;
    });
}

async function addToCart(productId) {
    if (!isLoggedIn()) {
        window.location.href = "login.html";
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/cart/add`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({ productId, quantity: 1 })
        });

        if (response.status === 401) {
            logout();
            return;
        }

        const data = await response.json();
        alert(data.message || "Added to cart");
    } catch (error) {
        console.error(error);
    }
}

function filterProducts() {
    let filteredProducts = [...allProducts];
    const searchTerm = searchInput?.value.toLowerCase().trim();
    const category = categoryFilter?.value;

    if (searchTerm) {
        filteredProducts = filteredProducts.filter((product) =>
            product.name.toLowerCase().includes(searchTerm)
        );
    }

    if (category && category !== "all") {
        filteredProducts = filteredProducts.filter(
            (product) => product.category === category
        );
    }

    renderProducts(filteredProducts);
}

if (searchInput) {
    searchInput.addEventListener("input", filterProducts);
}

if (categoryFilter) {
    categoryFilter.addEventListener("change", filterProducts);
}

fetchProducts();
