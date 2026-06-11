// server/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/authRoutes");
const carRoutes = require("./routes/carRoutes");
const ollamaRoutes = require("./routes/ollamaRoutes");
const adminRoutes = require("./routes/adminRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const { config } = require("./config/env");

const app = express();
const PORT = config.port;

// ── Security & Middleware ──────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: config.clientUrl, credentials: true }));
app.use(express.json({ limit: "10mb" }));

// Rate limit all API routes
app.use("/api", rateLimit({ windowMs: 15 * 60 * 1000, max: 100, message: "Too many requests" }));

// Stricter limit for AI endpoints (they're expensive)
app.use("/api/ollama/predict-price", rateLimit({ windowMs: 60 * 1000, max: 10 }));

// ── Routes ────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/cars", carRoutes);
app.use("/api/ollama", ollamaRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/notifications", notificationRoutes);

// Health check
app.get("/health", (req, res) => res.json({ status: "ok", uptime: process.uptime(), timestamp: new Date().toISOString() }));

// ── Global Error Handler ───────────────────────────────────────
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: "Internal server error" });
});

// ── Connect DB & Start ────────────────────────────────────────
// ── Connect DB & Start ────────────────────────────────────────
console.log("Connecting to MongoDB Atlas...");
mongoose
    .connect(config.mongoUri, { serverSelectionTimeoutMS: 5000 })
    .then(() => {
        console.log("MongoDB Atlas connected!");
        app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
    })
    .catch(async (err) => {
        console.error(`\n❌ Atlas connection failed: ${err.message}`);
        console.log("⚠️ Starting local in-memory fallback database...\n");
        
        try {
            const { MongoMemoryServer } = require("mongodb-memory-server");
            const mongoServer = await MongoMemoryServer.create();
            const memoryUri = mongoServer.getUri();
            
            await mongoose.connect(memoryUri);
            console.log("✅ Local in-memory MongoDB connected!");
            
            app.listen(PORT, () => {
                console.log(`🚀 Server running on http://localhost:${PORT}`);
                console.log("Note: Data saved to this local database will be lost when the server restarts.\n");
            });
        } catch (memErr) {
            console.error("❌ Fallback also failed:", memErr.message);
            process.exit(1);
        }
    });
