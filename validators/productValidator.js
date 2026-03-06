const Joi = require('joi');

const createProduct = Joi.object({
    name: Joi.string().trim().min(2).max(100).required()
        .messages({ 'any.required': 'Product name is required' }),
    price: Joi.number().positive().required()
        .messages({ 'any.required': 'Price is required', 'number.positive': 'Price must be greater than 0' }),
    brand: Joi.string().trim().lowercase().required()
        .messages({ 'any.required': 'Brand is required' }),
    category: Joi.string().trim().lowercase().required()
        .messages({ 'any.required': 'Category is required' }),
});

const updateProduct = Joi.object({
    name: Joi.string().trim().min(2).max(100),
    price: Joi.number().positive(),
    brand: Joi.string().trim().lowercase(),
    category: Joi.string().trim().lowercase(),
}).min(1).messages({ 'object.min': 'At least one field must be provided for update' });

module.exports = { createProduct, updateProduct };
