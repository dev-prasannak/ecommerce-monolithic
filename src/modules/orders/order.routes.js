import { Router } from "express";

import orderController from "./order.controller.js";
import validate from "../../middlewares/validate.middleware.js";
import { authenticate, authorize } from "../../modules/auth/auth.middleware.js";
import {
    createOrderSchema,
    orderIdParamSchema,
    listOrdersSchema,
    updateOrderStatusSchema
} from "./order.validation.js";

const router = Router();

router.use(authenticate);

router.post("/", validate(createOrderSchema), orderController.createOrder);

router.get("/", validate(listOrdersSchema), orderController.getMyOrders);

router.get("/:id", validate(orderIdParamSchema), orderController.getOrderById);

router.patch(
    "/:id/cancel",
    validate(orderIdParamSchema),
    orderController.cancelOrder
);

router.patch(
    "/:id/status",
    authorize("admin"),
    validate(updateOrderStatusSchema),
    orderController.updateOrderStatus
);

export default router;

