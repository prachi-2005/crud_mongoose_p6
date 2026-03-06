const Joi = require('joi');

const addToCart = Joi.object({
    productId: Joi.string().trim().required()
        .messages({ 'any.required': 'Product ID is required' }),
    quantity: Joi.number().integer().min(1).required()
        .messages({ 'any.required': 'Quantity is required', 'number.min': 'Quantity must be at least 1' }),
});

const updateCartItem = Joi.object({
    quantity: Joi.number().integer().min(0).required()
        .messages({ 'any.required': 'Quantity is required', 'number.min': 'Quantity cannot be negative' }),
});

module.exports = { addToCart, updateCartItem };
