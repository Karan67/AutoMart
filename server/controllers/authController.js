const User = require("../models/User");
const jwt = require("jsonwebtoken");
const { successResponse, errorResponse } = require("../utils/responseHelper");

// ── Helper: sign JWT ───────────────────────────────────────────
const signToken = (id) =>
    jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || "7d",
    });

// ── POST /api/auth/register ────────────────────────────────────
const register = async (req, res) => {
    try {
        const { name, email, password, phone, role, businessName, city } = req.body;

        const existing = await User.findOne({ email });
        if (existing) return errorResponse(res, "Email already in use", 409);

        // Only allow buyer/seller on self-registration; admin must be seeded
        const allowedRoles = ["buyer", "seller"];
        const assignedRole = allowedRoles.includes(role) ? role : "buyer";

        const user = await User.create({
            name,
            email,
            password,
            phone,
            role: assignedRole,
            businessName,
            city,
        });

        const token = signToken(user._id);

        return successResponse(
            res,
            { token, user: user.toPublicProfile() },
            "Registration successful",
            201
        );
    } catch (err) {
        if (err.name === "ValidationError") {
            const messages = Object.values(err.errors).map((e) => e.message);
            return errorResponse(res, messages.join(". "), 400);
        }
        return errorResponse(res, err.message, 500);
    }
};

// ── POST /api/auth/login ───────────────────────────────────────
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return errorResponse(res, "Email and password are required", 400);

        const user = await User.findOne({ email }).select("+password");
        if (!user || !(await user.comparePassword(password))) {
            return errorResponse(res, "Invalid email or password", 401);
        }

        if (!user.isActive) {
            return errorResponse(res, "Your account has been deactivated", 403);
        }

        user.lastLogin = new Date();
        await user.save({ validateBeforeSave: false });

        const token = signToken(user._id);

        return successResponse(res, { token, user: user.toPublicProfile() }, "Login successful");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── GET /api/auth/me ───────────────────────────────────────────
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return errorResponse(res, "User not found", 404);
        return successResponse(res, user.toPublicProfile());
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── PATCH /api/auth/profile ────────────────────────────────────
const updateProfile = async (req, res) => {
    try {
        // Don't allow role or password change via this route
        const { name, phone, businessName, city, avatar } = req.body;
        const updated = await User.findByIdAndUpdate(
            req.user._id,
            { name, phone, businessName, city, avatar },
            { new: true, runValidators: true }
        );
        return successResponse(res, updated.toPublicProfile(), "Profile updated");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── POST /api/auth/change-password ────────────────────────────
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword)
            return errorResponse(res, "Both fields are required", 400);

        const user = await User.findById(req.user._id).select("+password");
        if (!(await user.comparePassword(currentPassword)))
            return errorResponse(res, "Current password is incorrect", 401);

        user.password = newPassword;
        await user.save();

        return successResponse(res, null, "Password updated successfully");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

module.exports = { register, login, getMe, updateProfile, changePassword };
