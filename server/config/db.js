const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(
            process.env.MONGODB_URI || "mongodb://localhost:27017/automart",
            {
                // Mongoose 6+ defaults are fine; no extra options needed
            }
        );
        console.log(`✅ MongoDB connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`❌ MongoDB connection error: ${error.message}`);
        process.exit(1);
    }
};

// Handle connection events
mongoose.connection.on("disconnected", () => {
    console.warn("⚠️  MongoDB disconnected");
});

mongoose.connection.on("reconnected", () => {
    console.log("✅ MongoDB reconnected");
});

module.exports = connectDB;
