import mongoose from "mongoose";
import { env } from "./env.js";
import logger from "../logger/logger.js";

const connectDB = async () => {
    try {
        await mongoose.connect(env.MONGODB_URI, {});

        logger.info(
            { database: mongoose.connection.name },
            "MongoDB connected successfully"
        );
    } catch (error) {
        logger.fatal({ err: error }, "MongoDB connection failed");
        throw error;
    }
};

export default connectDB;

