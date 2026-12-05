import { z } from "zod";

const registerUserSchema = z.object({
    body: z
        .object({
            name: z
                .string()
                .trim()
                .min(2, "Name must contain at least 2 characters")
                .max(50, "Name cannot exceed 50 characters"),

            email: z
                .string()
                .trim()
                .toLowerCase()
                .email("Please provide a valid email address"),

            password: z
                .string()
                .min(8, "Password must contain at least 8 characters")
                .max(72, "Password cannot exceed 72 characters")
                .regex(
                    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                    "Password must contain at least one uppercase letter, one lowercase letter, and one number"
                ),

            role: z.enum(["customer", "admin"]).default("customer").optional()
        })
        .strict()
});

const loginUserSchema = z.object({
    body: z
        .object({
            email: z
                .string()
                .trim()
                .toLowerCase()
                .email("Please provide a valid email address"),

            password: z.string().min(1, "Password is required")
        })
        .strict()
});

export { registerUserSchema, loginUserSchema };

