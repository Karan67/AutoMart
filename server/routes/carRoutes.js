const express = require("express");
const router = express.Router();
const {
    getCars,
    getCarById,
    createCar,
    updateCar,
    deleteCar,
    getMyListings,
    submitInquiry,
} = require("../controllers/carController");
const { protect, optionalAuth } = require("../middleware/authMiddleware");
const { sellerOrAdmin } = require("../middleware/roleMiddleware");

// Public
router.get("/", getCars);
router.get("/seller/my-listings", protect, getMyListings); // Must be before /:id
router.get("/:id", getCarById);
router.post("/:id/inquiry", optionalAuth, submitInquiry);

// Seller / Admin
router.post("/", protect, sellerOrAdmin, createCar);
router.put("/:id", protect, sellerOrAdmin, updateCar);
router.delete("/:id", protect, sellerOrAdmin, deleteCar);

module.exports = router;
