// server/controllers/ollamaController.js
const {
  predictCarPrice,
  checkOllamaHealth,
  generateListingDescription,
} = require("../services/ollamaService");
const { successResponse, errorResponse } = require("../utils/responseHelper");

// ── POST /api/ollama/predict-price ────────────────────────────
const predictPrice = async (req, res) => {
  try {
    const {
      make, model, year, mileage, fuelType,
      transmission, condition, bodyType, color,
      numberOfOwners, engineCC, location, currency,
    } = req.body;

    // Validate required fields
    const required = { make, model, year, mileage, fuelType, transmission, condition };
    const missing = Object.entries(required)
      .filter(([, v]) => !v)
      .map(([k]) => k);

    if (missing.length) {
      return errorResponse(res, `Missing required fields: ${missing.join(", ")}`, 400);
    }

    const prediction = await predictCarPrice({
      make, model, year: Number(year), mileage: Number(mileage),
      fuelType, transmission, condition, bodyType, color,
      numberOfOwners: numberOfOwners ? Number(numberOfOwners) : undefined,
      engineCC: engineCC ? Number(engineCC) : undefined,
      location, currency,
    });

    return successResponse(res, prediction, "Price prediction generated");
  } catch (err) {
    console.error("[OllamaController] predictPrice error:", err.message);

    if (err.code === "ECONNREFUSED") {
      return errorResponse(
        res,
        "Ollama is not running. Please start Ollama with: ollama serve",
        503
      );
    }
    if (err.message.includes("JSON")) {
      return errorResponse(res, "AI returned an unexpected format. Please try again.", 422);
    }
    return errorResponse(res, "Price prediction failed: " + err.message, 500);
  }
};

// ── GET /api/ollama/status ────────────────────────────────────
const getOllamaStatus = async (req, res) => {
  try {
    const health = await checkOllamaHealth();
    const statusCode = health.online ? 200 : 503;
    return res.status(statusCode).json({ success: health.online, data: health });
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

// ── POST /api/ollama/generate-description ─────────────────────
const generateDescription = async (req, res) => {
  try {
    const description = await generateListingDescription(req.body);
    return successResponse(res, { description }, "Description generated");
  } catch (err) {
    return errorResponse(res, "Description generation failed: " + err.message, 500);
  }
};

module.exports = { predictPrice, getOllamaStatus, generateDescription };
