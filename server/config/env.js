/**
 * Centralised env config with defaults and validation.
 * Import this early in server.js to catch missing vars at startup.
 */

const requiredVars = ["JWT_SECRET", "MONGODB_URI"];

const validateEnv = () => {
    const missing = requiredVars.filter((v) => !process.env[v]);
    if (missing.length) {
        console.error(`❌ Missing required env vars: ${missing.join(", ")}`);
        process.exit(1);
    }
};

const config = {
    port: parseInt(process.env.PORT, 10) || 5000,
    mongoUri: process.env.MONGODB_URI || "mongodb://localhost:27017/automart",
    jwtSecret: process.env.JWT_SECRET || "changeme",
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
    clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
    ollamaUrl: process.env.OLLAMA_URL || "http://localhost:11434",
    ollamaModel: process.env.OLLAMA_MODEL || "llama3.2",
    nodeEnv: process.env.NODE_ENV || "development",
};

module.exports = { config, validateEnv };
