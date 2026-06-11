/**
 * Seed script — creates an admin user in the database.
 * Run from the server directory:
 *   node scripts/createAdmin.js
 */

require("dotenv").config();
const mongoose = require("mongoose");
const { config } = require("../config/env");
const User = require("../models/User");

const ADMIN = {
    name: "Admin",
    email: "admin@automart.com",
    password: "Admin@1234",   // ← change after first login
    role: "admin",
    isVerified: true,
    isActive: true,
};

async function main() {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(config.mongoUri);
    console.log("Connected.");

    const existing = await User.findOne({ email: ADMIN.email });
    if (existing) {
        console.log(`Admin already exists: ${existing.email} (role: ${existing.role})`);
        process.exit(0);
    }

    const admin = await User.create(ADMIN);
    console.log("Admin created successfully!");
    console.log(`  Email   : ${admin.email}`);
    console.log(`  Password: ${ADMIN.password}`);
    console.log(`  Role    : ${admin.role}`);
    console.log("Login at http://localhost:3000/login");

    await mongoose.disconnect();
    process.exit(0);
}

main().catch((err) => {
    console.error("Error:", err.message);
    process.exit(1);
});
