const mongoose = require("mongoose");

const carSchema = new mongoose.Schema(
    {
        // ── Core Identity ─────────────────────────────────────────
        make: {
            type: String,
            required: [true, "Car make is required"],
            trim: true,
            maxlength: 50,
        },
        model: {
            type: String,
            required: [true, "Car model is required"],
            trim: true,
            maxlength: 80,
        },
        year: {
            type: Number,
            required: [true, "Year is required"],
            min: [1980, "Year must be 1980 or later"],
            max: [new Date().getFullYear() + 1, "Year cannot be in the future"],
        },
        variant: { type: String, trim: true, maxlength: 100 },

        // ── Pricing ───────────────────────────────────────────────
        price: {
            type: Number,
            required: [true, "Price is required"],
            min: [0, "Price must be a positive number"],
        },
        currency: { type: String, default: "INR", enum: ["INR", "USD", "EUR", "GBP"] },
        priceNegotiable: { type: Boolean, default: false },
        aiSuggestedPrice: { type: Number, default: null }, // from Ollama
        aiPriceReasoning: { type: String, default: null },

        // ── Specifications ────────────────────────────────────────
        kilometersDriven: {
            type: Number,
            required: [true, "Kilometers driven is required"],
            min: [0, "Kilometers driven cannot be negative"],
        },
        mileage: {
            type: Number,
            required: [true, "Mileage is required"],
            min: [1, "Mileage must be at least 1 km/l"],
        },
        fuelType: {
            type: String,
            required: true,
            enum: ["Petrol", "Diesel", "Electric", "Hybrid", "CNG", "LPG"],
        },
        transmission: {
            type: String,
            required: true,
            enum: ["Manual", "Automatic", "CVT", "Semi-Automatic"],
        },
        condition: {
            type: String,
            required: true,
            enum: ["Excellent", "Good", "Fair", "Poor"],
        },
        bodyType: {
            type: String,
            enum: ["Sedan", "SUV", "Hatchback", "Coupe", "Convertible", "Truck", "Van", "Wagon"],
        },
        color: { type: String, trim: true },
        numberOfOwners: { type: Number, default: 1, min: 1, max: 10 },
        engineCC: { type: Number },
        horsepower: { type: Number },
        seatingCapacity: { type: Number, min: 1, max: 12 },

        // ── Media ─────────────────────────────────────────────────
        images: [
            {
                url: { type: String, required: true },
                public_id: { type: String }, // for Cloudinary
                isPrimary: { type: Boolean, default: false },
            },
        ],

        // ── Description & Features ────────────────────────────────
        description: { type: String, maxlength: 2000 },
        features: [{ type: String }], // e.g. ["Sunroof", "Reverse Camera", "ABS"]

        // ── Seller & Location ─────────────────────────────────────
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        location: {
            city: { type: String, required: true, trim: true },
            state: { type: String, trim: true },
            country: { type: String, default: "India" },
        },

        // ── Status & Admin ────────────────────────────────────────
        status: {
            type: String,
            default: "pending",
            enum: ["pending", "approved", "rejected", "sold", "archived"],
            index: true,
        },
        adminNotes: { type: String },
        approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        approvedAt: { type: Date },

        // ── Engagement ────────────────────────────────────────────
        views: { type: Number, default: 0 },
        inquiries: [{ type: mongoose.Schema.Types.ObjectId, ref: "Inquiry" }],
        isFeatured: { type: Boolean, default: false },
    },
    {
        timestamps: true, // createdAt, updatedAt
        toJSON: { virtuals: true },
        toObject: { virtuals: true },
    }
);

// ── Virtual: age of car ────────────────────────────────────────
carSchema.virtual("age").get(function () {
    return new Date().getFullYear() - this.year;
});

// ── Virtual: primary image URL ─────────────────────────────────
carSchema.virtual("primaryImage").get(function () {
    const primary = this.images.find((img) => img.isPrimary);
    return primary ? primary.url : (this.images[0]?.url ?? null);
});

// ── Indexes for search performance ────────────────────────────
carSchema.index({ make: "text", model: "text", description: "text" });
carSchema.index({ price: 1 });
carSchema.index({ year: 1 });
carSchema.index({ fuelType: 1 });
carSchema.index({ status: 1, createdAt: -1 });
carSchema.index({ seller: 1 });

module.exports = mongoose.model("Car", carSchema);