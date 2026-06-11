/**
 * General-purpose utility helpers for AutoMart.
 */

// Format price with locale
export const formatCurrency = (value, currency = "INR") => {
    try {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency,
            maximumFractionDigits: 0,
        }).format(value);
    } catch {
        return `${currency} ${Number(value).toLocaleString()}`;
    }
};

// Format number (e.g., mileage)
export const formatNumber = (value) =>
    new Intl.NumberFormat("en-IN").format(value);

// Truncate text
export const truncate = (str, maxLen = 120) =>
    str && str.length > maxLen ? str.slice(0, maxLen) + "…" : str;

// Relative time (e.g., "2 days ago")
export const timeAgo = (date) => {
    const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
    const intervals = [
        { label: "year", secs: 31536000 },
        { label: "month", secs: 2592000 },
        { label: "week", secs: 604800 },
        { label: "day", secs: 86400 },
        { label: "hour", secs: 3600 },
        { label: "minute", secs: 60 },
    ];
    for (const { label, secs } of intervals) {
        const count = Math.floor(seconds / secs);
        if (count >= 1) return `${count} ${label}${count > 1 ? "s" : ""} ago`;
    }
    return "just now";
};

// Get primary image URL from car object
export const getPrimaryImage = (car) => {
    if (!car?.images?.length) return null;
    const primary = car.images.find((img) => img.isPrimary);
    return primary?.url ?? car.images[0]?.url ?? null;
};

// Build query string from object (skip empty values)
export const buildQueryString = (params) => {
    const filtered = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== "" && v !== null && v !== undefined)
    );
    return new URLSearchParams(filtered).toString();
};

// Capitalise first letter
export const capitalise = (str) =>
    str ? str.charAt(0).toUpperCase() + str.slice(1) : "";
