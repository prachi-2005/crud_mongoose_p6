const Joi = require('joi');

const createOrder = Joi.object({
    shippingAddress: Joi.object({
        street: Joi.string().trim().required()
            .messages({ 'any.required': 'Street is required' }),
        city: Joi.string().trim().required()
            .messages({ 'any.required': 'City is required' }),
        state: Joi.string().trim().required()
            .messages({ 'any.required': 'State is required' }),
        zip: Joi.string().trim().required()
            .messages({ 'any.required': 'ZIP code is required' }),
    }).required()
        .messages({ 'any.required': 'Shipping address is required' }),
});

module.exports = { createOrder };
