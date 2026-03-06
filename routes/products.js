const express = require('express');
const router = express.Router();
const validate = require('../middleware/validate');
const { auth } = require('../middleware/auth');
const { createProduct, updateProduct } = require('../validators/productValidator');
const productController = require('../controllers/productController');

// GET /api/products — list all (optional ?brand= filter)
router.get('/', productController.getAllProducts);

// GET /api/products/:id — get single product
router.get('/:id', productController.getProductById);

// POST /api/products — create (auth required)
router.post('/', auth, validate(createProduct), productController.createProduct);

// PUT /api/products/:id — update (auth required)
router.put('/:id', auth, validate(updateProduct), productController.updateProduct);

// DELETE /api/products/:id — delete (auth required)
router.delete('/:id', auth, productController.deleteProduct);

module.exports = router;
