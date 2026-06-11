const mongoose = require("mongoose");

const inquirySchema = new mongoose.Schema(
    {
        car: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Car",
            required: true,
            index: true,
        },
        seller: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },

        // Buyer — registered or guest
        buyer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
        guestName: { type: String, trim: true },
        guestEmail: {
            type: String,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, "Invalid email"],
        },
        guestPhone: { type: String, trim: true },

        // Message
        message: {
            type: String,
            required: [true, "Message is required"],
            maxlength: [1000, "Message too long"],
            trim: true,
        },

        // Lifecycle
        status: {
            type: String,
            default: "open",
            enum: ["open", "replied", "closed"],
            index: true,
        },
        sellerReply: { type: String, maxlength: 1000 },
        repliedAt: { type: Date },
    },
    { timestamps: true }
);

// Ensure guest inquiries have at least a name
inquirySchema.pre("validate", function (next) {
    if (!this.buyer && !this.guestName) {
        this.invalidate("guestName", "Guest name is required for non-registered users");
    }
    next();
});

module.exports = mongoose.model("Inquiry", inquirySchema);
