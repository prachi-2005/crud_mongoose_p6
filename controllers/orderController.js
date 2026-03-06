const Order = require('../models/order');
const Cart = require('../models/cart');
const { AppError } = require('../middleware/errorHandler');

// POST /api/orders
exports.createOrder = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ userId: req.user.id });

        if (!cart || !cart.items || cart.items.length === 0) {
            return next(new AppError('Cart is empty. Add items before placing an order.', 400));
        }

        const total = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

        const order = await Order.create({
            userId: req.user.id,
            items: cart.items,
            shippingAddress: req.body.shippingAddress,
            total,
        });

        // Clear the cart after order is placed
        cart.items = [];
        await cart.save();

        res.status(201).json({ success: true, data: order });
    } catch (err) {
        next(err);
    }
};

// GET /api/orders
exports.getOrders = async (req, res, next) => {
    try {
        const orders = await Order.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.json({ success: true, count: orders.length, data: orders });
    } catch (err) {
        next(err);
    }
};

// GET /api/orders/:id
exports.getOrderById = async (req, res, next) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return next(new AppError('Order not found', 404));
        }

        // Ensure user can only see their own orders
        if (order.userId.toString() !== req.user.id) {
            return next(new AppError('Access denied', 403));
        }

        res.json({ success: true, data: order });
    } catch (err) {
        next(err);
    }
};
