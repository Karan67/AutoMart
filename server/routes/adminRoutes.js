const express = require("express");
const router = express.Router();
const {
    getAllUsers,
    toggleUserActive,
    getAllListings,
    approveListing,
    rejectListing,
    getAnalytics,
    getSystemHealth,
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

// All admin routes are protected + admin-only
router.use(protect, adminOnly);

router.get("/users", getAllUsers);
router.patch("/users/:id/toggle-active", toggleUserActive);

router.get("/listings", getAllListings);
router.patch("/listings/:id/approve", approveListing);
router.patch("/listings/:id/reject", rejectListing);

router.get("/analytics", getAnalytics);
router.get("/health", getSystemHealth);

module.exports = router;
