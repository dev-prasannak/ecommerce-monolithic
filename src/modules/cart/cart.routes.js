import { Router } from "express";

import cartController from "./cart.controller.js";
import validate from "../../middlewares/validate.middleware.js";
import { authenticate } from "../../modules/auth/auth.middleware.js";
import {
    addToCartSchema,
    updateCartItemSchema,
    removeCartItemSchema
} from "./cart.validation.js";

const router = Router();

router.use(authenticate);

router.get("/", cartController.getCart);

router.post("/items", validate(addToCartSchema), cartController.addItem);

router.patch(
    "/items/:productId",
    validate(updateCartItemSchema),
    cartController.updateItem
);

router.delete(
    "/items/:productId",
    validate(removeCartItemSchema),
    cartController.removeItem
);

router.delete("/", cartController.clearCart);

export default router;

