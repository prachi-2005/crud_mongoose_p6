const jwt = require('jsonwebtoken');
const User = require('../models/user');
const { JWT_SECRET } = require('../middleware/auth');
const { AppError } = require('../middleware/errorHandler');

// POST /api/users/register
exports.register = async (req, res, next) => {
    try {
        const existing = await User.findOne({ email: req.body.email.toLowerCase() });
        if (existing) {
            return next(new AppError('Email already registered', 409));
        }

        const user = await User.create(req.body);

        const token = jwt.sign(
            { id: user._id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Return user without password
        const userObj = user.toObject();
        delete userObj.password;

        res.status(201).json({ success: true, data: { user: userObj, token } });
    } catch (err) {
        next(err);
    }
};

// POST /api/users/login
exports.login = async (req, res, next) => {
    try {
        const user = await User.findOne({ email: req.body.email.toLowerCase() });
        if (!user) {
            return next(new AppError('Invalid email or password', 401));
        }

        const isMatch = await user.comparePassword(req.body.password);
        if (!isMatch) {
            return next(new AppError('Invalid email or password', 401));
        }

        const token = jwt.sign(
            { id: user._id, email: user.email },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Return user without password
        const userObj = user.toObject();
        delete userObj.password;

        res.json({ success: true, data: { user: userObj, token } });
    } catch (err) {
        next(err);
    }
};

// GET /api/users/profile
exports.getProfile = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return next(new AppError('User not found', 404));
        }
        res.json({ success: true, data: user });
    } catch (err) {
        next(err);
    }
};
