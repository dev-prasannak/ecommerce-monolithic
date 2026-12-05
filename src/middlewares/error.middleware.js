import AppError from "../utils/AppError.js";
import logger from "../logger/logger.js";
import { env } from "../config/env.js";

const errorMiddleware = (err, req, res, next) => {
    let error = err;

    if (err.name === "CastError") {
        error = new AppError("Invalid resource ID", 400, {
            code: "INVALID_RESOURCE_ID"
        });
    }

    if (err.code === 11000) {
        error = new AppError("Resource already exists", 409, {
            code: "DUPLICATE_RESOURCE"
        });
    }

    const statusCode = error.statusCode || 500;
    const isOperational = error.isOperational === true;

    const message =
        statusCode === 500 && !isOperational
            ? "Internal server error"
            : error.message;

    logger.error(
        {
            err,
            requestId: req.id,
            statusCode,
            method: req.method,
            path: req.originalUrl
        },
        "Request failed"
    );

    const response = {
        success: false,
        message
    };

    if (error.code) {
        response.code = error.code;
    }

    if (error.errors) {
        response.errors = error.errors;
    }

    if (env.NODE_ENV !== "production") {
        response.stack = error.stack;
    }

    res.status(statusCode).json(response);
};

export default errorMiddleware;

