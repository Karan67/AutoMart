const express = require("express");
const router = express.Router();
const { predictPrice, getOllamaStatus, generateDescription } = require("../controllers/ollamaController");
const { protect } = require("../middleware/authMiddleware");

// Public — buyers need price checking without login
router.get("/status", getOllamaStatus);
router.post("/predict-price", predictPrice);

// Protected — description generation is for sellers
router.post("/generate-description", protect, generateDescription);

module.exports = router;
