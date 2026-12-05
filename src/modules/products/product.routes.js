import express from "express";

import productController from "./product.controller.js";

import validate from "../../middlewares/validate.middleware.js";

import {
    createProductSchema,
    updateProductSchema,
    productIdSchema
} from "./product.validation.js";

const router = express.Router();

// Create product
router.post(
    "/",
    validate(createProductSchema),
    productController.createProduct
);

// Get all products
router.get("/", productController.getAllProducts);

// Get product by ID
router.get("/:id", validate(productIdSchema), productController.getProductById);

// Update product
router.patch(
    "/:id",
    validate(productIdSchema),
    validate(updateProductSchema),
    productController.updateProduct
);

// Delete product
router.delete(
    "/:id",
    validate(productIdSchema),
    productController.deleteProduct
);

export default router;

