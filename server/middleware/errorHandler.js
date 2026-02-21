/**
 * Global error handling middleware.
 * Catches all unhandled errors and returns a consistent JSON response.
 */
function errorHandler(err, req, res, _next) {
    console.error(`[ERROR] ${err.message}`);
    if (err.stack) console.error(err.stack);

    const status = err.statusCode || 500;
    res.status(status).json({
        error: true,
        message: process.env.NODE_ENV === 'production'
            ? 'An internal error occurred. Please try again.'
            : err.message,
    });
}

module.exports = errorHandler;
