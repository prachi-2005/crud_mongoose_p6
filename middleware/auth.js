const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'glowup-beauty-secret-key-2024';

/**
 * JWT Authentication middleware.
 * Extracts token from "Authorization: Bearer <token>" header,
 * verifies it, and attaches decoded payload to req.user.
 */
function auth(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({
            success: false,
            message: 'Access denied. No token provided.',
        });
    }

    const token = header.split(' ')[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded; // { id, email, iat, exp }
        next();
    } catch (err) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token.',
        });
    }
}

module.exports = { auth, JWT_SECRET };
