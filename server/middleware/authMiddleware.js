const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { errorResponse } = require("../utils/responseHelper");

/**
 * Protect routes — verifies JWT in Authorization header.
 * Attaches req.user on success.
 */
const protect = async (req, res, next) => {
    try {
        let token;

        if (req.headers.authorization?.startsWith("Bearer ")) {
            token = req.headers.authorization.split(" ")[1];
        }

        if (!token) {
            return errorResponse(res, "Not authenticated. Please log in.", 401);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id).select("-password -refreshToken");
        if (!user) {
            return errorResponse(res, "User no longer exists.", 401);
        }
        if (!user.isActive) {
            return errorResponse(res, "Your account has been deactivated.", 403);
        }

        req.user = user;
        next();
    } catch (err) {
        if (err.name === "JsonWebTokenError") {
            return errorResponse(res, "Invalid token.", 401);
        }
        if (err.name === "TokenExpiredError") {
            return errorResponse(res, "Token expired. Please log in again.", 401);
        }
        return errorResponse(res, "Authentication error.", 500);
    }
};

/**
 * Optional auth — populates req.user if a valid token is present,
 * but does NOT block unauthenticated requests.
 */
const optionalAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;
        if (authHeader?.startsWith("Bearer ")) {
            const token = authHeader.split(" ")[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select("-password");
        }
    } catch {
        // Silently ignore invalid/missing token
    }
    next();
};

module.exports = { protect, optionalAuth };
