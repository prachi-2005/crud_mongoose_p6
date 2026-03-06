const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// Import route handlers
const productRoutes = require('./routes/products');
const userRoutes = require('./routes/users');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');

const app = express();

// ─── Global Middleware ───────────────────────────────────────
app.use(cors());                           // Enable CORS for all origins
app.use(morgan('dev'));                     // HTTP request logger
app.use(express.json());                   // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded bodies

// ─── API Routes ──────────────────────────────────────────────
app.get('/api', (req, res) => {
    res.json({
        success: true,
        message: 'GlowUp Beauty API ✨',
        version: '1.0.0',
        endpoints: {
            products: '/api/products',
            users: '/api/users',
            cart: '/api/cart',
            orders: '/api/orders',
        },
    });
});

app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

// ─── Error Handling ──────────────────────────────────────────
app.use(notFound);      // 404 for unmatched routes
app.use(errorHandler);  // Global error handler

// ─── Connect to MongoDB & Start Server ───────────────────────
const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    const server = app.listen(PORT, () => {
        console.log(`\n✨ GlowUp Beauty API running on http://localhost:${PORT}/api\n`);
    });

    // Export for testing
    module.exports = { app, server };
});
