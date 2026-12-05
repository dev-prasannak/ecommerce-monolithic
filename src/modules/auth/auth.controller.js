import authService from "./auth.service.js";
import catchAsync from "../../utils/catchAsync.js";

class AuthController {
    register = catchAsync(async (req, res) => {
        const user = await authService.registerUser(req.validated.body);

        res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user
        });
    });

    login = catchAsync(async (req, res) => {
        const result = await authService.loginUser(req.validated.body);

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });
    });

    getMe = catchAsync(async (req, res) => {
        const user = await authService.getCurrentUser(req.user.id);

        res.status(200).json({
            success: true,
            data: user
        });
    });
}

export default new AuthController();

