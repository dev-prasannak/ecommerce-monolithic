import express from "express";

import productController from "./product.controller.js";

import validate from "../../middlewares/validate.middleware.js";

import { authenticate, authorize } from "../../modules/auth/auth.middleware.js";

import {
    createProductSchema,
    updateProductSchema,
    productIdSchema,
    listProductsSchema
} from "./product.validation.js";

const router = express.Router();

// Create product
router.post(
    "/",
    authenticate,
    authorize("admin"),
    validate(createProductSchema),
    productController.createProduct
);

// Get all products
router.get("/", validate(listProductsSchema), productController.getAllProducts);

// Get product by ID
router.get("/:id", validate(productIdSchema), productController.getProductById);

// Update product
router.patch(
    "/:id",
    authenticate,
    authorize("admin"),
    validate(productIdSchema),
    validate(updateProductSchema),
    productController.updateProduct
);

// Delete product
router.delete(
    "/:id",
    authenticate,
    authorize("admin"),
    validate(productIdSchema),
    productController.deleteProduct
);

export default router;

