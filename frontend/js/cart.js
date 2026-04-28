// ===== CART MANAGEMENT =====
let cart = JSON.parse(localStorage.getItem('luxe_cart') || '[]');

function saveCart() {
    localStorage.setItem('luxe_cart', JSON.stringify(cart));
    updateCartUI();
}

function addToCart(product) {
    const existing = cart.find(i => i.id === product.id);
    if (existing) {
        existing.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    showToast(`${product.name} added to cart`, 'success');
}

function removeFromCart(productId) {
    cart = cart.filter(i => i.id !== productId);
    saveCart();
}

function updateQuantity(productId, delta) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) removeFromCart(productId);
    else saveCart();
}

function getCartTotal() {
    return cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
}

function getCartCount() {
    return cart.reduce((sum, i) => sum + i.quantity, 0);
}

function clearCart() {
    cart = [];
    saveCart();
}

function updateCartUI() {
    // Update count badge
    const countEl = document.getElementById('cartCount');
    if (countEl) countEl.textContent = getCartCount();

    // Update cart items
    const itemsEl = document.getElementById('cartItems');
    const footerEl = document.getElementById('cartFooter');
    const totalEl = document.getElementById('cartTotal');

    if (!itemsEl) return;

    if (cart.length === 0) {
        itemsEl.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        if (footerEl) footerEl.style.display = 'none';
        return;
    }

    if (footerEl) footerEl.style.display = 'block';
    if (totalEl) totalEl.textContent = '₹' + getCartTotal().toLocaleString('en-IN', { maximumFractionDigits: 2 });

    itemsEl.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-img">
                ${item.imageUrl
                    ? `<img src="${item.imageUrl}" alt="${item.name}">`
                    : getCategoryEmoji(item.category)
                }
            </div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${(item.price * item.quantity).toLocaleString('en-IN')}</div>
            </div>
            <div class="cart-item-qty">
                <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)">−</button>
                <span class="qty-num">${item.quantity}</span>
                <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
            </div>
            <button class="remove-item" onclick="removeFromCart('${item.id}')">✕</button>
        </div>
    `).join('');
}

function toggleCart() {
    const sidebar = document.getElementById('cartSidebar');
    const overlay = document.getElementById('cartOverlay');
    if (!sidebar) return;
    sidebar.classList.toggle('open');
    overlay.classList.toggle('open');
}

function goToCheckout() {
    if (cart.length === 0) { showToast('Cart is empty!', 'error'); return; }
    toggleCart();
    // Build order summary
    const summaryEl = document.getElementById('orderSummary');
    if (summaryEl) {
        summaryEl.innerHTML = `
            ${cart.map(i => `
                <div class="order-summary-item">
                    <span>${i.name} × ${i.quantity}</span>
                    <span>₹${(i.price * i.quantity).toLocaleString('en-IN')}</span>
                </div>
            `).join('')}
            <div class="order-summary-total">
                <span>Total</span>
                <span>₹${getCartTotal().toLocaleString('en-IN')}</span>
            </div>
        `;
    }
    document.getElementById('checkoutOverlay').classList.add('open');
}

function closeCheckout() {
    document.getElementById('checkoutOverlay').classList.remove('open');
}

async function placeOrder() {
    const name = document.getElementById('custName')?.value.trim();
    const email = document.getElementById('custEmail')?.value.trim();
    const phone = document.getElementById('custPhone')?.value.trim();
    const address = document.getElementById('custAddress')?.value.trim();
    const paymentMethod = document.getElementById('paymentMethod')?.value;

    if (!name || !email || !phone || !address) {
        showToast('Please fill all fields!', 'error');
        return;
    }

    const order = {
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        shippingAddress: address,
        paymentMethod,
        items: cart.map(i => ({
            productId: i.id,
            productName: i.name,
            quantity: i.quantity,
            price: i.price
        }))
    };

    try {
        const placed = await API.createOrder(order);
        clearCart();
        closeCheckout();
        showToast(`Order #${placed.id.slice(-6).toUpperCase()} placed successfully! 🎉`, 'success');
    } catch (err) {
        showToast('Failed to place order. Is the backend running?', 'error');
    }
}

function getCategoryEmoji(category) {
    const map = { Electronics: '📱', Fashion: '👗', Home: '🏠', Beauty: '💄', Sports: '⚽', default: '📦' };
    return map[category] || map.default;
}

// ===== TOAST =====
function showToast(message, type = '') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast show ${type}`;
    setTimeout(() => { toast.className = 'toast'; }, 3000);
}

// Init
updateCartUI();