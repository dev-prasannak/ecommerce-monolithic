import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
    NODE_ENV: z
        .enum(["development", "production", "test"])
        .default("development"),

    PORT: z.coerce.number().int().positive().default(5000),

    MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),

    MONGO_READ_PREFERENCE: z
        .enum([
            "primary",
            "primaryPreferred",
            "secondary",
            "secondaryPreferred",
            "nearest"
        ])
        .default("primary"),

    CORS_ORIGIN: z.string().default("http://localhost:3000"),

    JWT_SECRET: z
        .string()
        .min(32, "JWT_SECRET must contain at least 32 characters"),

    JWT_EXPIRES_IN: z.string().default("1d"),

    BCRYPT_SALT_ROUNDS: z.coerce.number().int().min(10).max(15).default(12)
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
    console.error("Invalid environment variables:");
    console.error(result.error.flatten().fieldErrors);
    process.exit(1);
}

export const env = result.data;

