const Notification = require("../models/Notification");
const { successResponse, errorResponse } = require("../utils/responseHelper");

// ── GET /api/notifications/seller ──────────────────────────────
const getSellerNotifications = async (req, res) => {
    try {
        const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));

        const notifications = await Notification.find({ recipient: req.user._id })
            .sort({ createdAt: -1 })
            .limit(limit)
            .populate("car", "make model year")
            .populate("inquiry", "message guestName guestEmail createdAt");

        const unreadCount = await Notification.countDocuments({
            recipient: req.user._id,
            isRead: false,
        });

        return successResponse(res, { notifications, unreadCount });
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── PATCH /api/notifications/seller/read-all ───────────────────
const markAllSellerNotificationsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { recipient: req.user._id, isRead: false },
            { $set: { isRead: true, readAt: new Date() } }
        );
        return successResponse(res, null, "All notifications marked as read");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

module.exports = { getSellerNotifications, markAllSellerNotificationsRead };
