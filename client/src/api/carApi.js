import api from "./axiosInstance";

// ── GET /api/cars ─────────────────────────────────────────────
export const getCars = (params = {}) => api.get("/cars", { params }).then((r) => r.data);

// ── GET /api/cars/:id ─────────────────────────────────────────
export const getCarById = (id) => api.get(`/cars/${id}`).then((r) => r.data);

// ── POST /api/cars ────────────────────────────────────────────
export const createCar = (data) => api.post("/cars", data).then((r) => r.data);

// ── PUT /api/cars/:id ─────────────────────────────────────────
export const updateCar = (id, data) => api.put(`/cars/${id}`, data).then((r) => r.data);

// ── DELETE /api/cars/:id ──────────────────────────────────────
export const deleteCar = (id) => api.delete(`/cars/${id}`).then((r) => r.data);

// ── GET /api/cars/seller/my-listings ─────────────────────────
export const getMyListings = () => api.get("/cars/seller/my-listings").then((r) => r.data);

// ── POST /api/cars/:id/inquiry ────────────────────────────────
export const submitInquiry = (carId, data) =>
    api.post(`/cars/${carId}/inquiry`, data).then((r) => r.data);