const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            maxlength: 100,
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [8, "Password must be at least 8 characters"],
            select: false, // Never return password in queries
        },
        phone: { type: String, trim: true },
        avatar: { type: String, default: null },
        role: {
            type: String,
            default: "buyer",
            enum: ["buyer", "seller", "admin"],
            index: true,
        },
        isVerified: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },

        // Seller-specific
        businessName: { type: String },
        city: { type: String },

        // Stats
        totalListings: { type: Number, default: 0 },
        totalSold: { type: Number, default: 0 },

        // Auth tokens
        refreshToken: { type: String, select: false },
        passwordResetToken: { type: String, select: false },
        passwordResetExpires: { type: Date, select: false },

        lastLogin: { type: Date },
    },
    { timestamps: true }
);

// ── Hash password before save ──────────────────────────────────
userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// ── Instance method: compare passwords ────────────────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

// ── Instance method: safe public profile ──────────────────────
userSchema.methods.toPublicProfile = function () {
    const obj = this.toObject();
    delete obj.password;
    delete obj.refreshToken;
    delete obj.passwordResetToken;
    return obj;
};

module.exports = mongoose.model("User", userSchema);
