const express = require('express');
const router = express.Router();
const validate = require('../middleware/validate');
const { auth } = require('../middleware/auth');
const { addToCart, updateCartItem } = require('../validators/cartValidator');
const cartController = require('../controllers/cartController');

// All cart routes require authentication
router.use(auth);

// GET /api/cart — get user's cart
router.get('/', cartController.getCart);

// POST /api/cart — add item to cart
router.post('/', validate(addToCart), cartController.addItem);

// PUT /api/cart/:productId — update item quantity
router.put('/:productId', validate(updateCartItem), cartController.updateItem);

// DELETE /api/cart/:productId — remove item from cart
router.delete('/:productId', cartController.removeItem);

// DELETE /api/cart — clear entire cart
router.delete('/', cartController.clearCart);

module.exports = router;
