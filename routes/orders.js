const express = require('express');
const router = express.Router();
const validate = require('../middleware/validate');
const { auth } = require('../middleware/auth');
const { createOrder } = require('../validators/orderValidator');
const orderController = require('../controllers/orderController');

// All order routes require authentication
router.use(auth);

// POST /api/orders — place order from current cart
router.post('/', validate(createOrder), orderController.createOrder);

// GET /api/orders — list all orders for current user
router.get('/', orderController.getOrders);

// GET /api/orders/:id — get single order
router.get('/:id', orderController.getOrderById);

module.exports = router;
