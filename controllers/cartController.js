const Cart = require('../models/cart');
const Product = require('../models/product');
const { AppError } = require('../middleware/errorHandler');

// Helper: compute cart total
function withTotal(cart) {
    const total = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
    return { ...cart.toObject(), total };
}

// GET /api/cart
exports.getCart = async (req, res, next) => {
    try {
        let cart = await Cart.findOne({ userId: req.user.id });
        if (!cart) {
            cart = await Cart.create({ userId: req.user.id, items: [] });
        }
        res.json({ success: true, data: withTotal(cart) });
    } catch (err) {
        next(err);
    }
};

// POST /api/cart
exports.addItem = async (req, res, next) => {
    try {
        const product = await Product.findById(req.body.productId);
        if (!product) {
            return next(new AppError('Product not found', 404));
        }

        let cart = await Cart.findOne({ userId: req.user.id });
        if (!cart) {
            cart = await Cart.create({ userId: req.user.id, items: [] });
        }

        const existing = cart.items.find(
            (i) => i.productId.toString() === product._id.toString()
        );

        if (existing) {
            existing.quantity += req.body.quantity;
        } else {
            cart.items.push({
                productId: product._id,
                name: product.name,
                price: product.price,
                quantity: req.body.quantity,
            });
        }

        await cart.save();
        res.status(201).json({ success: true, data: withTotal(cart) });
    } catch (err) {
        next(err);
    }
};

// PUT /api/cart/:productId
exports.updateItem = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ userId: req.user.id });
        if (!cart) {
            return next(new AppError('Item not found in cart', 404));
        }

        const item = cart.items.find(
            (i) => i.productId.toString() === req.params.productId
        );
        if (!item) {
            return next(new AppError('Item not found in cart', 404));
        }

        if (req.body.quantity <= 0) {
            cart.items = cart.items.filter(
                (i) => i.productId.toString() !== req.params.productId
            );
        } else {
            item.quantity = req.body.quantity;
        }

        await cart.save();
        res.json({ success: true, data: withTotal(cart) });
    } catch (err) {
        next(err);
    }
};

// DELETE /api/cart/:productId
exports.removeItem = async (req, res, next) => {
    try {
        const cart = await Cart.findOne({ userId: req.user.id });
        if (!cart) {
            return next(new AppError('Item not found in cart', 404));
        }

        const index = cart.items.findIndex(
            (i) => i.productId.toString() === req.params.productId
        );
        if (index === -1) {
            return next(new AppError('Item not found in cart', 404));
        }

        cart.items.splice(index, 1);
        await cart.save();
        res.json({ success: true, data: withTotal(cart) });
    } catch (err) {
        next(err);
    }
};

// DELETE /api/cart
exports.clearCart = async (req, res, next) => {
    try {
        let cart = await Cart.findOne({ userId: req.user.id });
        if (!cart) {
            cart = await Cart.create({ userId: req.user.id, items: [] });
        }
        cart.items = [];
        await cart.save();
        res.json({ success: true, data: { ...cart.toObject(), total: 0 } });
    } catch (err) {
        next(err);
    }
};
