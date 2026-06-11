const { errorResponse } = require("../utils/responseHelper");

/**
 * Restrict route access to specific roles.
 * Must be used AFTER the `protect` middleware.
 *
 * Usage: router.get("/admin", protect, restrictTo("admin"), handler)
 */
const restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user?.role)) {
            return errorResponse(
                res,
                `Access denied. Required role: ${roles.join(" or ")}`,
                403
            );
        }
        next();
    };
};

/** Convenience shortcuts */
const adminOnly = restrictTo("admin");
const sellerOrAdmin = restrictTo("seller", "admin");

module.exports = { restrictTo, adminOnly, sellerOrAdmin };
