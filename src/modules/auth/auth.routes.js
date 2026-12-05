import { Router } from "express";

import authController from "./auth.controller.js";
import validate from "../../middlewares/validate.middleware.js";
import { authenticate, authorize } from "../../modules/auth/auth.middleware.js";
import { registerUserSchema, loginUserSchema } from "./auth.validation.js";

const router = Router();

router.post("/register", validate(registerUserSchema), authController.register);

router.post("/login", validate(loginUserSchema), authController.login);

router.get("/me", authenticate, authController.getMe);

router.get("/admin-only", authenticate, authorize("admin"), (req, res) => {
    res.status(200).json({
        success: true,
        message: "Admin access granted",
        data: {
            userId: req.user.id,
            role: req.user.role
        }
    });
});

export default router;

