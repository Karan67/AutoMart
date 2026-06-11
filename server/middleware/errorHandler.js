/**
 * Global Express error handler.
 * Must be registered as the LAST middleware (4 args signature).
 */
const errorHandler = (err, req, res, next) => {
    console.error(`[Error] ${req.method} ${req.path} —`, err.message);

    // Mongoose validation error
    if (err.name === "ValidationError") {
        const messages = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({ success: false, message: messages.join(". ") });
    }

    // Mongoose duplicate key (e.g., unique email)
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0] || "field";
        return res.status(409).json({
            success: false,
            message: `${field.charAt(0).toUpperCase() + field.slice(1)} already in use.`,
        });
    }

    // JWT errors
    if (err.name === "JsonWebTokenError") {
        return res.status(401).json({ success: false, message: "Invalid token." });
    }
    if (err.name === "TokenExpiredError") {
        return res.status(401).json({ success: false, message: "Token expired." });
    }

    // Cast error (invalid ObjectId)
    if (err.name === "CastError") {
        return res.status(400).json({ success: false, message: `Invalid ${err.path}: ${err.value}` });
    }

    const statusCode = err.statusCode || err.status || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal server error",
        ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    });
};

module.exports = errorHandler;
