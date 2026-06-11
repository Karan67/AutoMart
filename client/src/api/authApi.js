import api from "./axiosInstance";

// ── POST /api/auth/register ────────────────────────────────────
export const register = (data) => api.post("/auth/register", data).then((r) => r.data);

// ── POST /api/auth/login ───────────────────────────────────────
export const login = (data) => api.post("/auth/login", data).then((r) => r.data);

// ── GET /api/auth/me ───────────────────────────────────────────
export const getMe = () => api.get("/auth/me").then((r) => r.data);

// ── PATCH /api/auth/profile ────────────────────────────────────
export const updateProfile = (data) => api.patch("/auth/profile", data).then((r) => r.data);

// ── POST /api/auth/change-password ────────────────────────────
export const changePassword = (data) =>
    api.post("/auth/change-password", data).then((r) => r.data);
