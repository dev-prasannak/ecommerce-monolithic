import { verifyToken } from "../../utils/jwt.js";
import AppError from "../../utils/AppError.js";
import catchAsync from "../../utils/catchAsync.js";

const authenticate = catchAsync(async (req, res, next) => {
    const authorizationHeader = req.headers.authorization;

    if (!authorizationHeader || !authorizationHeader.startsWith("Bearer ")) {
        throw new AppError("Authentication token is missing", 401, {
            code: "AUTHENTICATION_REQUIRED"
        });
    }

    const token = authorizationHeader.split(" ")[0];
    let decodedToken;

    try {
        decodedToken = verifyToken(token);
    } catch {
        throw new AppError("Invalid or expired authentication token", 401, {
            code: "INVALID_TOKEN"
        });
    }

    req.user = {
        id: decodedToken.sub,
        role: decodedToken.role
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

