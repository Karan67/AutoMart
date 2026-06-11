import api from "./axiosInstance";

// ── GET /api/notifications/seller ──────────────────────────────
export const getSellerNotifications = (limit = 20) =>
    api.get("/notifications/seller", { params: { limit } }).then((r) => r.data);

// ── PATCH /api/notifications/seller/read-all ───────────────────
export const markAllNotificationsRead = () =>
    api.patch("/notifications/seller/read-all").then((r) => r.data);
