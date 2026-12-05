import pino from "pino";
import { env } from "../config/env.js";

const logger = pino({
    level: env.NODE_ENV === "development" ? "debug" : "info",

    redact: {
        paths: [
            "password",
            "token",
            "accessToken",
            "refreshToken",
            "authorization",
            "req.headers.authorization"
        ],
        censor: "[REDACTED]"
    },

    timestamp: pino.stdTimeFunctions.isoTime
});

export default logger;

