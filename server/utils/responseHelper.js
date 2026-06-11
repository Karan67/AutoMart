/**
 * Standard JSON response helpers — keeps all controller responses consistent.
 */

// 200/201 success
const successResponse = (res, data = null, message = "Success", statusCode = 200) => {
    return res.status(statusCode).json({
        success: true,
        message,
        data,
    });
};

// Error response
const errorResponse = (res, message = "An error occurred", statusCode = 500, errors = null) => {
    return res.status(statusCode).json({
        success: false,
        message,
        ...(errors && { errors }),
    });
};

// Paginated list response
const paginatedResponse = (res, data, { page, limit, total }) => {
    return res.status(200).json({
        success: true,
        data,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
            hasNextPage: page * limit < total,
            hasPrevPage: page > 1,
        },
    });
};

module.exports = { successResponse, errorResponse, paginatedResponse };
