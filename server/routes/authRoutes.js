const express = require("express");
const router = express.Router();
const {
    register,
    login,
    getMe,
    updateProfile,
    changePassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

// Public
router.post("/register", register);
router.post("/login", login);

// Protected
router.get("/me", protect, getMe);
router.patch("/profile", protect, updateProfile);
router.post("/change-password", protect, changePassword);

module.exports = router;
