import { z } from "zod";

const objectIdSchema = z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID");

const quantitySchema = z
    .number()
    .int("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1")
    .max(100, "Quantity cannot exceed 100");

const addToCartSchema = z.object({
    body: z
        .object({
            productId: objectIdSchema,
            quantity: quantitySchema
        })
        .strict()
});

const updateCartItemSchema = z.object({
    params: z.object({
        productId: objectIdSchema
    }),
    body: z
        .object({
            quantity: quantitySchema
        })
        .strict()
});

const removeCartItemSchema = z.object({
    params: z.object({
        productId: objectIdSchema
    })
});

export { addToCartSchema, updateCartItemSchema, removeCartItemSchema };

