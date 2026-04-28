// ===== API CONFIGURATION =====
const API_BASE = 'http://localhost:8080/api';

const API = {

    // ===== PRODUCTS =====
    async getProducts(params = {}) {
        const query = new URLSearchParams(params).toString();
        const res = await fetch(`${API_BASE}/products${query ? '?' + query : ''}`);
        if (!res.ok) throw new Error('Failed to fetch products');
        return res.json();
    },

    async getProductById(id) {
        const res = await fetch(`${API_BASE}/products/${id}`);
        if (!res.ok) throw new Error('Product not found');
        return res.json();
    },

    async createProduct(product) {
        const res = await fetch(`${API_BASE}/products`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        if (!res.ok) throw new Error('Failed to create product');
        return res.json();
    },

    async updateProduct(id, product) {
        const res = await fetch(`${API_BASE}/products/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(product)
        });
        if (!res.ok) throw new Error('Failed to update product');
        return res.json();
    },

    async deleteProduct(id) {
        const res = await fetch(`${API_BASE}/products/${id}`, {
            method: 'DELETE'
        });
        if (!res.ok) throw new Error('Failed to delete product');
    },

    // ===== ORDERS =====
    async getOrders(email = null) {
        const query = email ? `?email=${encodeURIComponent(email)}` : '';
        const res = await fetch(`${API_BASE}/orders${query}`);
        if (!res.ok) throw new Error('Failed to fetch orders');
        return res.json();
    },

    async getOrderById(id) {
        const res = await fetch(`${API_BASE}/orders/${id}`);
        if (!res.ok) throw new Error('Order not found');
        return res.json();
    },

    async createOrder(order) {
        const res = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order)
        });
        if (!res.ok) throw new Error('Failed to place order');
        return res.json();
    },

    async updateOrderStatus(id, status) {
        const res = await fetch(`${API_BASE}/orders/${id}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });
        if (!res.ok) throw new Error('Failed to update order status');
        return res.json();
    },

    async deleteOrder(id) {
        const res = await fetch(`${API_BASE}/orders/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete order');
    }
};