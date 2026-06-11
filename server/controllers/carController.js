const Car = require("../models/Car");
const Inquiry = require("../models/Inquiry");
const Notification = require("../models/Notification");
const { successResponse, errorResponse, paginatedResponse } = require("../utils/responseHelper");

// ── GET /api/cars ─────────────────────────────────────────────
const getCars = async (req, res) => {
    try {
        const {
            search, make, minPrice, maxPrice, minYear, maxYear,
            fuelType, transmission, condition, bodyType, city,
            sortBy = "createdAt", sortOrder = "desc", page = 1, limit = 12,
        } = req.query;

        const query = { status: "approved" };

        if (search) query.$text = { $search: search };
        if (make) query.make = new RegExp(make, "i");
        if (fuelType) query.fuelType = fuelType;
        if (transmission) query.transmission = transmission;
        if (condition) query.condition = condition;
        if (bodyType) query.bodyType = bodyType;
        if (city) query["location.city"] = new RegExp(city, "i");

        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }
        if (minYear || maxYear) {
            query.year = {};
            if (minYear) query.year.$gte = Number(minYear);
            if (maxYear) query.year.$lte = Number(maxYear);
        }

        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.min(50, Math.max(1, Number(limit)));
        const skip = (pageNum - 1) * limitNum;
        const sortObj = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

        const [cars, total] = await Promise.all([
            Car.find(query)
                .sort(sortObj)
                .skip(skip)
                .limit(limitNum)
                .populate("seller", "name phone city businessName")
                .select("-inquiries"),
            Car.countDocuments(query),
        ]);

        return paginatedResponse(res, cars, { page: pageNum, limit: limitNum, total });
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── GET /api/cars/:id ─────────────────────────────────────────
const getCarById = async (req, res) => {
    try {
        const car = await Car.findOne({ _id: req.params.id, status: "approved" })
            .populate("seller", "name phone city businessName createdAt")
            .populate({ path: "inquiries", match: { status: { $ne: "closed" } }, select: "createdAt status" });

        if (!car) return errorResponse(res, "Car not found", 404);

        Car.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }).exec();

        return successResponse(res, car);
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── POST /api/cars ────────────────────────────────────────────
const createCar = async (req, res) => {
    try {
        const car = await Car.create({ ...req.body, seller: req.user._id, status: "pending" });
        return successResponse(res, car, "Listing submitted for approval", 201);
    } catch (err) {
        if (err.name === "ValidationError") {
            const messages = Object.values(err.errors).map((e) => e.message);
            return errorResponse(res, messages.join(". "), 400);
        }
        return errorResponse(res, err.message, 500);
    }
};

// ── PUT /api/cars/:id ─────────────────────────────────────────
const updateCar = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return errorResponse(res, "Car not found", 404);

        if (car.seller.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return errorResponse(res, "Not authorized to edit this listing", 403);
        }

        const sensitiveFields = ["price", "make", "model", "year", "kilometersDriven", "mileage"];
        const hasSensitiveChange = sensitiveFields.some((f) => req.body[f] !== undefined);
        if (hasSensitiveChange && req.user.role !== "admin") {
            req.body.status = "pending";
        }

        const updated = await Car.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
        return successResponse(res, updated, "Listing updated");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── DELETE /api/cars/:id ──────────────────────────────────────
const deleteCar = async (req, res) => {
    try {
        const car = await Car.findById(req.params.id);
        if (!car) return errorResponse(res, "Car not found", 404);

        if (car.seller.toString() !== req.user._id.toString() && req.user.role !== "admin") {
            return errorResponse(res, "Not authorized", 403);
        }

        await car.deleteOne();
        return successResponse(res, null, "Listing deleted");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── GET /api/cars/seller/my-listings ─────────────────────────
const getMyListings = async (req, res) => {
    try {
        const cars = await Car.find({ seller: req.user._id }).sort({ createdAt: -1 }).select("-inquiries");
        return successResponse(res, cars);
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

// ── POST /api/cars/:id/inquiry ────────────────────────────────
const submitInquiry = async (req, res) => {
    try {
        const car = await Car.findOne({ _id: req.params.id, status: "approved" });
        if (!car) return errorResponse(res, "Car not found", 404);

        const { message, guestName, guestEmail, guestPhone } = req.body;

        const inquiry = await Inquiry.create({
            car: car._id,
            seller: car.seller,
            buyer: req.user?._id || null,
            guestName, guestEmail, guestPhone, message,
        });

        await Car.findByIdAndUpdate(car._id, { $push: { inquiries: inquiry._id } });

        const buyerDisplayName =
            req.user?.name || guestName || guestEmail || "A buyer";

        await Notification.create({
            recipient: car.seller,
            type: "inquiry",
            title: "New Inquiry Received",
            message: `${buyerDisplayName} sent an inquiry for ${car.year} ${car.make} ${car.model}.`,
            car: car._id,
            inquiry: inquiry._id,
        });

        return successResponse(res, inquiry, "Inquiry sent to seller", 201);
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

module.exports = { getCars, getCarById, createCar, updateCar, deleteCar, getMyListings, submitInquiry };