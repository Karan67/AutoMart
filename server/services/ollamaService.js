// server/services/ollamaService.js
/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║          OLLAMA AI INTEGRATION SERVICE                       ║
 * ║  Handles all communication with local Ollama instance        ║
 * ║  Endpoint: http://localhost:11434                            ║
 * ╚══════════════════════════════════════════════════════════════╝
 */

const axios = require("axios");

const { config } = require("../config/env");

const OLLAMA_BASE_URL = config.ollamaUrl;
const OLLAMA_MODEL = config.ollamaModel;
const OLLAMA_TIMEOUT = 60000; // 60s — LLM inference can be slow
const MODEL_CACHE_TTL_MS = 30_000;

let cachedModelNames = null;
let cachedModelNamesFetchedAt = 0;

// ── Axios instance for Ollama ──────────────────────────────────
const ollamaClient = axios.create({
    baseURL: OLLAMA_BASE_URL,
    timeout: OLLAMA_TIMEOUT,
    headers: { "Content-Type": "application/json" },
});

// Resolve a configured model (which might be a prefix like `llama3`)
// to a concrete Ollama model name (like `llama3.2:latest`).
const resolveOllamaModelName = async (requestedModel) => {
    if (!requestedModel) throw new Error("Ollama model is not configured");

    const now = Date.now();
    if (!cachedModelNames || now - cachedModelNamesFetchedAt > MODEL_CACHE_TTL_MS) {
        const response = await ollamaClient.get("/api/tags");
        cachedModelNames = response.data?.models?.map((m) => m.name) || [];
        cachedModelNamesFetchedAt = now;
    }

    // Exact match first.
    if (cachedModelNames.includes(requestedModel)) return requestedModel;

    // Fallback: treat requested model as a prefix.
    const prefixMatch = cachedModelNames.find((m) => m.startsWith(requestedModel));
    if (prefixMatch) return prefixMatch;

    throw new Error(
        `Ollama model '${requestedModel}' not found. Available models: ${cachedModelNames.join(", ")}`
    );
};

// ─────────────────────────────────────────────────────────────
// 1. HEALTH CHECK
//    Returns { online: bool, model: string, version: string }
// ─────────────────────────────────────────────────────────────
const checkOllamaHealth = async () => {
    try {
        const resolvedModel = await resolveOllamaModelName(OLLAMA_MODEL);

        return {
            online: true,
            model: OLLAMA_MODEL,
            resolvedModel,
            availableModels: cachedModelNames || [],
            hasRequiredModel: Boolean(resolvedModel),
            status: resolvedModel ? "ready" : "model_missing",
        };
    } catch (error) {
        return {
            online: false,
            model: OLLAMA_MODEL,
            status: "offline",
            error: error.message,
        };
    }
};

// ─────────────────────────────────────────────────────────────
// 2. RAW GENERATE — internal helper
//    Sends a prompt to Ollama and returns the raw text response.
// ─────────────────────────────────────────────────────────────
const ollamaGenerate = async (prompt, options = {}) => {
    const payload = {
        model: await resolveOllamaModelName(options.model || OLLAMA_MODEL),
        prompt,
        stream: false, // We want the full response at once
        options: {
            temperature: options.temperature ?? 0.3, // Low temp for consistent pricing
            top_p: options.top_p ?? 0.9,
            num_predict: options.num_predict ?? 500,
        },
    };

    const response = await ollamaClient.post("/api/generate", payload);
    return response.data?.response || "";
};

// ─────────────────────────────────────────────────────────────
// 3. PARSE JSON FROM LLM RESPONSE
//    LLMs sometimes wrap JSON in markdown fences — strip them.
// ─────────────────────────────────────────────────────────────
const extractJSON = (rawText) => {
    // Try direct parse first
    try {
        return JSON.parse(rawText.trim());
    } catch { }

    // Strip markdown code fences: ```json ... ```
    const fenceMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenceMatch) {
        try {
            return JSON.parse(fenceMatch[1].trim());
        } catch { }
    }

    // Find the first { ... } block
    const objectMatch = rawText.match(/\{[\s\S]*\}/);
    if (objectMatch) {
        try {
            return JSON.parse(objectMatch[0]);
        } catch { }
    }

    throw new Error("Could not extract valid JSON from Ollama response");
};

// ─────────────────────────────────────────────────────────────
// 4. PRICE PREDICTION  ← PRIMARY FEATURE
//    Accepts car details object, returns { predicted_price, reasoning }
// ─────────────────────────────────────────────────────────────
const predictCarPrice = async (carDetails) => {
    const {
        make,
        model,
        year,
        kilometersDriven,
        mileage,
        fuelType,
        transmission,
        condition,
        bodyType,
        color,
        numberOfOwners,
        engineCC,
        location,
        currency = "INR",
    } = carDetails;

    // Build a structured, information-dense prompt
    const carDetailsStr = [
        `Make: ${make}`,
        `Model: ${model}`,
        `Year: ${year}`,
        `Kilometers driven: ${kilometersDriven?.toLocaleString()} km`,
        `Mileage: ${mileage} km/l`,
        `Fuel Type: ${fuelType}`,
        `Transmission: ${transmission}`,
        `Condition: ${condition}`,
        bodyType ? `Body Type: ${bodyType}` : null,
        color ? `Color: ${color}` : null,
        numberOfOwners ? `Number of Previous Owners: ${numberOfOwners}` : null,
        engineCC ? `Engine Displacement: ${engineCC}cc` : null,
        location ? `Location: ${location}` : null,
    ]
        .filter(Boolean)
        .join("\n");

    const prompt = `Act as an expert car appraiser with deep knowledge of the ${location || "Indian"} second-hand car market.

Given the following car details:
${carDetailsStr}

Predict a realistic second-hand market price in ${currency}. Consider:
- Depreciation based on age and kilometers driven
- Brand reputation and resale value
- Current market demand for this model
- Condition and ownership history
- Regional market factors

Return ONLY a valid JSON object (no markdown, no explanation outside JSON) in this exact format:
{
  "predicted_price": <number without commas or currency symbol>,
  "price_range": {
    "min": <conservative estimate as number>,
    "max": <optimistic estimate as number>
  },
  "confidence": "<Low|Medium|High>",
  "reasoning": "<2-3 sentences explaining key factors>",
  "depreciation_note": "<brief note on depreciation>",
  "market_tips": ["<tip 1>", "<tip 2>"]
}`;

    const rawResponse = await ollamaGenerate(prompt, {
        temperature: 0.2, // Very low for numeric consistency
        num_predict: 600,
    });

    const parsed = extractJSON(rawResponse);

    // Validate the essential fields
    if (!parsed.predicted_price || typeof parsed.predicted_price !== "number") {
        throw new Error("Ollama returned an invalid price format");
    }

    return {
        predicted_price: Math.round(parsed.predicted_price),
        price_range: {
            min: Math.round(parsed.price_range?.min ?? parsed.predicted_price * 0.9),
            max: Math.round(parsed.price_range?.max ?? parsed.predicted_price * 1.1),
        },
        confidence: parsed.confidence || "Medium",
        reasoning: parsed.reasoning || "Price estimated based on market conditions.",
        depreciation_note: parsed.depreciation_note || "",
        market_tips: Array.isArray(parsed.market_tips) ? parsed.market_tips : [],
        currency,
        model_used: OLLAMA_MODEL,
        generated_at: new Date().toISOString(),
    };
};

// ─────────────────────────────────────────────────────────────
// 5. LISTING DESCRIPTION GENERATOR (bonus utility)
//    Given car specs, generate a compelling ad description.
// ─────────────────────────────────────────────────────────────
const generateListingDescription = async (carDetails) => {
    const { make, model, year, kilometersDriven, mileage, fuelType, transmission, condition, features } = carDetails;

    const featuresStr = Array.isArray(features) && features.length
        ? `\nKey features: ${features.join(", ")}`
        : "";

    const prompt = `Write a compelling 3-4 sentence car listing description for a second-hand car marketplace.
Car: ${year} ${make} ${model}
Kilometers driven: ${kilometersDriven?.toLocaleString()} km | Mileage: ${mileage} km/l | Fuel: ${fuelType} | Transmission: ${transmission} | Condition: ${condition}${featuresStr}

Write in an honest, enthusiastic tone. Highlight the best aspects. Do NOT mention price.
Return ONLY the description text, no JSON, no labels.`;

    const response = await ollamaGenerate(prompt, {
        temperature: 0.7,
        num_predict: 200,
    });

    return response.trim();
};

module.exports = {
    checkOllamaHealth,
    predictCarPrice,
    generateListingDescription,
    ollamaGenerate, // Export for custom use cases
};
