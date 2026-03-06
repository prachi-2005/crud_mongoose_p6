const Joi = require('joi');

const registerUser = Joi.object({
    name: Joi.string().trim().min(2).max(50).required()
        .messages({ 'any.required': 'Name is required' }),
    email: Joi.string().trim().email().required()
        .messages({ 'any.required': 'Email is required', 'string.email': 'Please provide a valid email' }),
    password: Joi.string().min(6).max(128).required()
        .messages({ 'any.required': 'Password is required', 'string.min': 'Password must be at least 6 characters' }),
});

const loginUser = Joi.object({
    email: Joi.string().trim().email().required()
        .messages({ 'any.required': 'Email is required' }),
    password: Joi.string().required()
        .messages({ 'any.required': 'Password is required' }),
});

module.exports = { registerUser, loginUser };
