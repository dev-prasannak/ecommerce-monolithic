import { z } from "zod";

import { ORDER_STATUSES } from "./order.model.js";

const objectIdSchema = z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid order ID");

const shippingAddressSchema = z
    .object({
        fullName: z.string().trim().min(2).max(100),
        phone: z.string().trim().min(10).max(15),
        addressLine1: z.string().trim().min(5).max(200),
        addressLine2: z.string().trim().max(200).optional(),
        city: z.string().trim().min(2).max(100),
        state: z.string().trim().min(2).max(100),
        postalCode: z.string().trim().min(4).max(10),
        country: z.string().trim().min(2).max(100)
    })
    .strict();

const createOrderSchema = z.object({
    body: z
        .object({
            shippingAddress: shippingAddressSchema
        })
        .strict()
});

const orderIdParamSchema = z.object({
    params: z.object({
        id: objectIdSchema
    })
});

const listOrdersSchema = z.object({
    query: z.object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(50).default(10)
    })
});

const updateOrderStatusSchema = z.object({
    params: z.object({
        id: objectIdSchema
    }),
    body: z
        .object({
            status: z.enum(ORDER_STATUSES)
        })
        .strict()
});

export {
    createOrderSchema,
    orderIdParamSchema,
    listOrdersSchema,
    updateOrderStatusSchema
};

