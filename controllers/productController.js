const Product = require('../models/product');
const { AppError } = require('../middleware/errorHandler');

// GET /api/products
exports.getAllProducts = async (req, res, next) => {
    try {
        const filter = {};
        if (req.query.brand) {
            filter.brand = req.query.brand.toLowerCase();
        }
        const products = await Product.find(filter);
        res.json({ success: true, count: products.length, data: products });
    } catch (err) {
        next(err);
    }
};

// GET /api/products/:id
exports.getProductById = async (req, res, next) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return next(new AppError('Product not found', 404));
        }
        res.json({ success: true, data: product });
    } catch (err) {
        next(err);
    }
};

// POST /api/products
exports.createProduct = async (req, res, next) => {
    try {
        const product = await Product.create(req.body);
        res.status(201).json({ success: true, data: product });
    } catch (err) {
        next(err);
    }
};

// PUT /api/products/:id
exports.updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!product) {
            return next(new AppError('Product not found', 404));
        }
        res.json({ success: true, data: product });
    } catch (err) {
        next(err);
    }
};

// DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return next(new AppError('Product not found', 404));
        }
        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (err) {
        next(err);
    }
};
