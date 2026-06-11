const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { restrictTo } = require("../middleware/roleMiddleware");
const {
    getSellerNotifications,
    markAllSellerNotificationsRead,
} = require("../controllers/notificationController");

router.get("/seller", protect, restrictTo("seller"), getSellerNotifications);
router.patch("/seller/read-all", protect, restrictTo("seller"), markAllSellerNotificationsRead);

module.exports = router;
