const { describe, it, before, after } = require('node:test');
const assert = require('node:assert');

const BASE = 'http://localhost:5001/api';
let server;
let token;
let productId;
let orderId;

// ─── Helpers ─────────────────────────────────────────────────
async function api(method, path, body = null, authToken = null) {
    const opts = {
        method,
        headers: { 'Content-Type': 'application/json' },
    };
    if (authToken) opts.headers['Authorization'] = `Bearer ${authToken}`;
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(`${BASE}${path}`, opts);
    const data = await res.json();
    return { status: res.status, ...data };
}

// ─── Setup / Teardown ────────────────────────────────────────
before(async () => {
    process.env.PORT = 5001;
    const mod = require('../server');
    server = mod.server;
    // Wait for server to be ready
    await new Promise(resolve => setTimeout(resolve, 500));
});

after(() => {
    server.close();
});

// ─── Products ────────────────────────────────────────────────
describe('Products API', () => {
    it('GET /products — should return all seeded products', async () => {
        const res = await api('GET', '/products');
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.count, 28);
    });

    it('GET /products?brand=mac — should filter by brand', async () => {
        const res = await api('GET', '/products?brand=mac');
        assert.strictEqual(res.success, true);
        assert.ok(res.data.every(p => p.brand === 'mac'));
    });

    it('GET /products/:id — should return 404 for non-existent', async () => {
        const res = await api('GET', '/products/nonexistent');
        assert.strictEqual(res.success, false);
        assert.strictEqual(res.message, 'Product not found');
    });

    it('POST /products — should fail without auth', async () => {
        const res = await api('POST', '/products', { name: 'Test', price: 100, brand: 'test', category: 'test' });
        assert.strictEqual(res.success, false);
    });

    it('POST /products — should fail validation (missing fields)', async () => {
        // First register to get a token
        const reg = await api('POST', '/users/register', {
            name: 'Test Admin', email: 'admin@test.com', password: 'admin123'
        });
        token = reg.data.token;

        const res = await api('POST', '/products', { name: 'Only Name' }, token);
        assert.strictEqual(res.success, false);
        assert.strictEqual(res.message, 'Validation failed');
    });
});

// ─── Users ───────────────────────────────────────────────────
describe('Users API', () => {
    it('POST /users/register — should create user and return token', async () => {
        const res = await api('POST', '/users/register', {
            name: 'Alice', email: 'alice@example.com', password: 'password123'
        });
        assert.strictEqual(res.success, true);
        assert.ok(res.data.token);
        assert.strictEqual(res.data.user.email, 'alice@example.com');
        token = res.data.token;
    });

    it('POST /users/register — should reject duplicate email', async () => {
        const res = await api('POST', '/users/register', {
            name: 'Alice2', email: 'alice@example.com', password: 'password456'
        });
        assert.strictEqual(res.success, false);
        assert.strictEqual(res.message, 'Email already registered');
    });

    it('POST /users/login — should authenticate', async () => {
        const res = await api('POST', '/users/login', {
            email: 'alice@example.com', password: 'password123'
        });
        assert.strictEqual(res.success, true);
        assert.ok(res.data.token);
        token = res.data.token;
    });

    it('POST /users/login — should reject wrong password', async () => {
        const res = await api('POST', '/users/login', {
            email: 'alice@example.com', password: 'wrong'
        });
        assert.strictEqual(res.success, false);
    });

    it('GET /users/profile — should return profile with valid token', async () => {
        const res = await api('GET', '/users/profile', null, token);
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.data.email, 'alice@example.com');
        assert.strictEqual(res.data.password, undefined); // should not expose password
    });

    it('GET /users/profile — should fail without token', async () => {
        const res = await api('GET', '/users/profile');
        assert.strictEqual(res.success, false);
    });
});

// ─── Cart ────────────────────────────────────────────────────
describe('Cart API', () => {
    it('GET /cart — should start empty', async () => {
        const res = await api('GET', '/cart', null, token);
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.data.items.length, 0);
        assert.strictEqual(res.data.total, 0);
    });

    it('POST /cart — should add item', async () => {
        // Get a real product ID
        const products = await api('GET', '/products');
        productId = products.data[0].id;

        const res = await api('POST', '/cart', { productId, quantity: 2 }, token);
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.data.items.length, 1);
        assert.strictEqual(res.data.items[0].quantity, 2);
    });

    it('POST /cart — should fail with invalid productId', async () => {
        const res = await api('POST', '/cart', { productId: 'fake', quantity: 1 }, token);
        assert.strictEqual(res.success, false);
        assert.strictEqual(res.message, 'Product not found');
    });

    it('PUT /cart/:productId — should update quantity', async () => {
        const res = await api('PUT', `/cart/${productId}`, { quantity: 5 }, token);
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.data.items[0].quantity, 5);
    });

    it('DELETE /cart/:productId — should remove item', async () => {
        const res = await api('DELETE', `/cart/${productId}`, null, token);
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.data.items.length, 0);
    });

    it('DELETE /cart — should clear cart', async () => {
        // Add something back first
        await api('POST', '/cart', { productId, quantity: 3 }, token);
        const res = await api('DELETE', '/cart', null, token);
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.data.items.length, 0);
    });
});

// ─── Orders ──────────────────────────────────────────────────
describe('Orders API', () => {
    it('POST /orders — should fail with empty cart', async () => {
        const res = await api('POST', '/orders', {
            shippingAddress: { street: '123 Main', city: 'Mumbai', state: 'MH', zip: '400001' }
        }, token);
        assert.strictEqual(res.success, false);
        assert.ok(res.message.includes('Cart is empty'));
    });

    it('POST /orders — should place order from cart', async () => {
        // Add items to cart
        await api('POST', '/cart', { productId, quantity: 2 }, token);

        const res = await api('POST', '/orders', {
            shippingAddress: { street: '123 Main St', city: 'Mumbai', state: 'MH', zip: '400001' }
        }, token);
        assert.strictEqual(res.success, true);
        assert.ok(res.data.id);
        assert.strictEqual(res.data.status, 'placed');
        assert.strictEqual(res.data.items.length, 1);
        orderId = res.data.id;
    });

    it('POST /orders — cart should be empty after order', async () => {
        const res = await api('GET', '/cart', null, token);
        assert.strictEqual(res.data.items.length, 0);
    });

    it('POST /orders — should fail validation (missing address)', async () => {
        await api('POST', '/cart', { productId, quantity: 1 }, token);
        const res = await api('POST', '/orders', {}, token);
        assert.strictEqual(res.success, false);
        assert.strictEqual(res.message, 'Validation failed');
    });

    it('GET /orders — should list user orders', async () => {
        const res = await api('GET', '/orders', null, token);
        assert.strictEqual(res.success, true);
        assert.ok(res.data.length >= 1);
    });

    it('GET /orders/:id — should return order details', async () => {
        const res = await api('GET', `/orders/${orderId}`, null, token);
        assert.strictEqual(res.success, true);
        assert.strictEqual(res.data.id, orderId);
    });

    it('GET /orders/:id — should 404 for non-existent order', async () => {
        const res = await api('GET', '/orders/fake-id', null, token);
        assert.strictEqual(res.success, false);
        assert.strictEqual(res.message, 'Order not found');
    });
});

// ─── Error Handling ──────────────────────────────────────────
describe('Error Handling', () => {
    it('should return 404 for unknown route', async () => {
        const res = await api('GET', '/nonexistent');
        assert.strictEqual(res.success, false);
        assert.ok(res.message.includes('Route not found'));
    });
});
