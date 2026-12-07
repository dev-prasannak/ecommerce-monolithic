import { verifyToken } from "../../utils/jwt.js";
import AppError from "../../utils/AppError.js";
import catchAsync from "../../utils/catchAsync.js";
import userRepository from "./user.repository.js";

const authenticate = catchAsync(async (req, res, next) => {
    const authorizationHeader = req.headers.authorization;

    if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
        throw new AppError("Authentication token is missing", 401, {
            code: "AUTHENTICATION_REQUIRED"
        });
    }

    const token = authorizationHeader.split(" ")[1];
    let decodedToken;

    try {
        decodedToken = verifyToken(token);
    } catch {
        throw new AppError("Invalid or expired authentication token", 401, {
            code: "INVALID_TOKEN"
        });
    }

    const user = await userRepository.findById(decodedToken.sub);

    if (!user || !user.isActive) {
        throw new AppError("User not found or inactive", 401, {
            code: "UNAUTHORIZED"
        });
    }

    req.user = {
        id: user._id.toString(),
        role: user.role,
    };

    next();
});

const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            throw new AppError("Authentication required", 401, {
                code: "AUTHENTICATION_REQUIRED"
            });
        }

        if (!allowedRoles.includes(req.user.role)) {
            throw new AppError(
                "You do not have permission to perform this action",
                403,
                { code: "FORBIDDEN" }
            );
        }

        next();
    };
};

export { authenticate, authorize };
