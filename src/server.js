import "./dns-fix.js";
import app from "./app.js";
import connectDB from "./config/database.js";
import { env } from "./config/env.js";
import logger from "./logger/logger.js";

let server;

const startServer = async () => {
    try {
        await connectDB();

        server = app.listen(env.PORT, () => {
            logger.info(`Server running on port ${env.PORT}`);
        });
    } catch (error) {
        logger.fatal({ err: error }, "Application startup failed");

        process.exit(1);
    }
};

const shutdown = (signal) => {
    logger.info(`${signal} received. Shutting down server`);

    if (!server) {
        process.exit(0);
    }

    server.close(async () => {
        const mongoose = await import("mongoose");

        await mongoose.default.disconnect();

        logger.info("Server and database connection closed");

        process.exit(0);
    });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();

