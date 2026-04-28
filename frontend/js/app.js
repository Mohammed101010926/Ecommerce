// ===== MAIN APP =====
let allProducts = [];
let activeCategory = '';

async function loadProducts(params = {}) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    grid.innerHTML = '<div class="loading">Loading products...</div>';

    try {
        allProducts = await API.getProducts(params);
        renderProducts(allProducts);
    } catch (err) {
        grid.innerHTML = `
            <div class="empty-state">
                <div style="font-size:48px;margin-bottom:16px">⚠️</div>
                <p>Could not connect to backend.</p>
                <p style="margin-top:8px;font-size:13px;color:#666">Make sure Spring Boot is running on port 8080.</p>
                <button class="btn-sm" style="margin-top:20px" onclick="loadProducts()">Retry</button>
            </div>`;
    }
}

function renderProducts(products) {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    if (products.length === 0) {
        grid.innerHTML = '<div class="empty-state">No products found.</div>';
        return;
    }

    grid.innerHTML = products.map(p => `
        <div class="product-card" onclick="openProduct('${p.id}')">
            <div class="product-img">
                ${p.imageUrl
                    ? `<img src="${p.imageUrl}" alt="${p.name}" onerror="this.parentElement.innerHTML='<div class=\\'product-img-placeholder\\'>${getCategoryEmoji(p.category)}</div>'">`
                    : `<div class="product-img-placeholder">${getCategoryEmoji(p.category)}</div>`
                }
                ${(p.stock && p.stock < 10 && p.stock > 0) ? '<div class="product-badge">Low Stock</div>' : ''}
                ${(p.rating && p.rating >= 4.5) ? '<div class="product-badge">Top Rated</div>' : ''}
            </div>
            <div class="product-info">
                <div class="product-category">${p.category || 'General'}</div>
                <div class="product-name">${p.name}</div>
                ${p.description ? `<div class="product-desc">${p.description}</div>` : ''}
                ${p.rating ? `
                    <div class="product-rating">
                        <span class="stars">${getStars(p.rating)}</span>
                        <span class="rating-count">(${p.reviewCount || 0})</span>
                    </div>` : ''}
                <div class="product-footer">
                    <div class="product-price">₹${p.price?.toLocaleString('en-IN')}</div>
                    ${p.stock === 0
                        ? '<span class="out-of-stock">Out of Stock</span>'
                        : `<button class="add-to-cart" onclick="event.stopPropagation(); addToCart(${JSON.stringify(p).replace(/"/g, '&quot;')})" title="Add to Cart">+</button>`
                    }
                </div>
            </div>
        </div>
    `).join('');
}

function getStars(rating) {
    const full = Math.floor(rating);
    const half = rating % 1 >= 0.5;
    let stars = '★'.repeat(full);
    if (half) stars += '☆';
    return stars;
}

function openProduct(id) {
    // Could open a detail modal - for now add to cart via button
}

function filterByCategory(category) {
    activeCategory = category;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    event.target.classList.add('active');

    if (category) {
        loadProducts({ category });
    } else {
        loadProducts();
    }
}

function filterByPrice() {
    const min = document.getElementById('minPrice')?.value;
    const max = document.getElementById('maxPrice')?.value;
    const params = {};
    if (min) params.minPrice = min;
    if (max) params.maxPrice = max;
    if (activeCategory) params.category = activeCategory;
    loadProducts(params);
}

function searchProducts() {
    const search = document.getElementById('searchInput')?.value.trim();
    if (search) {
        loadProducts({ search });
    } else {
        loadProducts();
    }
}

function scrollToProducts() {
    document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' });
}

// Search on Enter key
document.getElementById('searchInput')?.addEventListener('keydown', e => {
    if (e.key === 'Enter') searchProducts();
});

// Init load
loadProducts();