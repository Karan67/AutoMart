import api from "./axiosInstance";

// ── POST /api/ollama/predict-price ────────────────────────────
export const predictCarPrice = (carDetails) =>
    api.post("/ollama/predict-price", carDetails).then((r) => r.data.data);

// ── GET /api/ollama/status ────────────────────────────────────
export const checkOllamaStatus = () =>
    api.get("/ollama/status").then((r) => r.data.data);

// ── POST /api/ollama/generate-description ─────────────────────
export const generateDescription = (carDetails) =>
    api.post("/ollama/generate-description", carDetails).then((r) => r.data.data);