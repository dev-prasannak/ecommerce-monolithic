import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import pinoHttp from "pino-http";

import { env } from "./config/env.js";
import logger from "./logger/logger.js";

import requestIdMiddleware from "./middlewares/request-id.middleware.js";
import notFoundMiddleware from "./middlewares/notFound.middleware.js";
import errorMiddleware from "./middlewares/error.middleware.js";

import authRoutes from "./modules/auth/auth.routes.js";
import productRoutes from "./modules/products/product.routes.js";
import cartRoutes from "./modules/cart/cart.routes.js";
import orderRoutes from "./modules/orders/order.routes.js";

const app = express();

// Security headers
app.use(helmet());

// CORS configuration
const allowedOrigins = env.CORS_ORIGIN.split(",").map((origin) =>
    origin.trim()
);

app.use(
    cors({
        origin: allowedOrigins,
        credentials: true
    })
);

// Request ID
app.use(requestIdMiddleware);

// HTTP request logging
app.use(
    pinoHttp({
        logger,
        genReqId: (req) => req.id,
        customProps: (req) => ({
            requestId: req.id,
            userId: req.user?.id
        }),
        customSuccessMessage: (req, res) => `${req.method} ${req.url} completed`
    })
);

// Body parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// General API rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false
});

app.use("/api", apiLimiter);

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "E-commerce API is running",
        requestId: req.id
    });
});

// Future routes will be registered here
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

// Unknown routes
app.use(notFoundMiddleware);

// Centralized error handler
app.use(errorMiddleware);

export default app;

