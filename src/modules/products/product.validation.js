import { z } from "zod";

const listProductsSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(50).default(10)
    })
});

const createProductSchema = z.object({
    body: z
        .object({
            name: z
                .string()
                .trim()
                .min(3, "Product name must contain at least 3 characters")
                .max(100, "Product name cannot exceed 100 characters"),

            description: z
                .string()
                .trim()
                .min(10, "Description must contain at least 10 characters")
                .max(1000),

            price: z.number().positive("Price must be greater than zero"),

            category: z.string().trim().min(2, "Category is required").max(50),

            stock: z
                .number()
                .int("Stock must be an integer")
                .min(0, "Stock cannot be negative")
                .default(0),

            isActive: z.boolean().optional()
        })
        .strict()
});

const updateProductSchema = z.object({
    body: z
        .object({
            name: z.string().trim().min(3).max(100).optional(),

            description: z.string().trim().min(10).max(1000).optional(),

            price: z.number().positive().optional(),

            category: z.string().trim().min(2).max(50).optional(),

            stock: z.number().int().min(0).optional(),

            isActive: z.boolean().optional()
        })
        .strict()
        .refine((data) => Object.keys(data).length > 0, {
            message: "At least one field is required"
        })
});

const productIdSchema = z.object({
    params: z.object({
        id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid product ID")
    })
});

export {
    listProductsSchema,
    createProductSchema,
    updateProductSchema,
    productIdSchema
};

