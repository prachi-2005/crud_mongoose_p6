/**
 * Custom application error with HTTP status code.
 */
class AppError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;
        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * 404 handler for unmatched routes.
 */
function notFound(req, res, next) {
    const error = new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404);
    next(error);
}

/**
 * Global error handler — catches all errors and returns
 * a consistent JSON response.
 */
function errorHandler(err, req, res, next) {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    // Log server errors to console
    if (statusCode >= 500) {
        console.error(`[ERROR] ${err.stack || err.message}`);
    }

    res.status(statusCode).json({
        success: false,
        message,
        ...(err.errors && { errors: err.errors }),
        ...(process.env.NODE_ENV === 'development' && statusCode >= 500 && { stack: err.stack }),
    });
}

module.exports = { AppError, notFound, errorHandler };
