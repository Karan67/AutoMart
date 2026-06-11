const User = require("../models/User");
const Car = require("../models/Car");
const Inquiry = require("../models/Inquiry");
const { successResponse, errorResponse, paginatedResponse } = require("../utils/responseHelper");

// ── GET /api/admin/users ───────────────────────────────────────
const getAllUsers = async (req, res) => {
    try {
        const { role, search, page = 1, limit = 20 } = req.query;
        const query = {};
        if (role) query.role = role;
        if (search) query.$or = [
            { name: new RegExp(search, "i") },
            { email: new RegExp(search, "i") },
        ];

        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.min(100, Math.max(1, Number(limit)));
        const skip = (pageNum - 1) * limitNum;

        const [users, total] = await Promise.all([
            User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
            User.countDocuments(query),
        ]);

        return paginatedResponse(res, users, { page: pageNum, limit: limitNum, total });
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── PATCH /api/admin/users/:id/toggle-active ──────────────────
const toggleUserActive = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return errorResponse(res, "User not found", 404);
        if (user.role === "admin") return errorResponse(res, "Cannot deactivate admin accounts", 403);

        user.isActive = !user.isActive;
        await user.save({ validateBeforeSave: false });
        return successResponse(res, user.toPublicProfile(), `User ${user.isActive ? "activated" : "deactivated"}`);
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── GET /api/admin/listings ────────────────────────────────────
const getAllListings = async (req, res) => {
    try {
        const { status, page = 1, limit = 20 } = req.query;
        const query = {};
        if (status) query.status = status;

        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.min(100, Number(limit));
        const skip = (pageNum - 1) * limitNum;

        const [cars, total] = await Promise.all([
            Car.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .populate("seller", "name email"),
            Car.countDocuments(query),
        ]);

        return paginatedResponse(res, cars, { page: pageNum, limit: limitNum, total });
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── PATCH /api/admin/listings/:id/approve ─────────────────────
const approveListing = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return errorResponse(res, "Listing not found", 404);

        car.status = "approved";
        car.approvedBy = req.user._id;
        car.approvedAt = new Date();
        car.adminNotes = req.body.notes || "";
        await car.save();

        return successResponse(res, car, "Listing approved");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── PATCH /api/admin/listings/:id/reject ──────────────────────
const rejectListing = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return errorResponse(res, "Listing not found", 404);

        car.status = "rejected";
        car.adminNotes = req.body.reason || "Rejected by admin";
        await car.save();

        return successResponse(res, car, "Listing rejected");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── GET /api/admin/analytics ───────────────────────────────────
const getAnalytics = async (req, res) => {
    try {
        const [
            totalUsers,
            totalCars,
            pendingCars,
            approvedCars,
            totalInquiries,
            recentUsers,
        ] = await Promise.all([
            User.countDocuments(),
            Car.countDocuments(),
            Car.countDocuments({ status: "pending" }),
            Car.countDocuments({ status: "approved" }),
            Inquiry.countDocuments(),
            User.find().sort({ createdAt: -1 }).limit(5).select("name email role createdAt"),
        ]);

        return successResponse(res, {
            users: { total: totalUsers, recent: recentUsers },
            listings: { total: totalCars, pending: pendingCars, approved: approvedCars },
            inquiries: { total: totalInquiries },
        });
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── GET /api/admin/health ──────────────────────────────────────
const getSystemHealth = async (req, res) => {
    return successResponse(res, {
        status: "ok",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        memory: process.memoryUsage(),
    });
};

module.exports = {
    getAllUsers,
    toggleUserActive,
    getAllListings,
    approveListing,
    rejectListing,
    getAnalytics,
    getSystemHealth,
};
