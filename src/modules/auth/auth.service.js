import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";

import userRepository from "./user.repository.js";
import AppError from "../../utils/AppError.js";
import { signToken } from "../../utils/jwt.js";
import { env } from "../../config/env.js";
import logger from "../../logger/logger.js";

class AuthService {
    async registerUser(userData) {
        const existingUser = await userRepository.findByEmail(userData.email);

        if (existingUser) {
            throw new AppError("Email is already registered", 409, {
                code: "EMAIL_ALREADY_EXISTS"
            });
        }

        const hashedPassword = await bcrypt.hash(
            userData.password,
            env.BCRYPT_SALT_ROUNDS
        );

        const user = await userRepository.createUser({
            name: userData.name,
            email: userData.email,
            password: hashedPassword,
            role: "customer"
        });

        logger.info({ userId: user._id }, "User registered successfully");

        return {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            createdAt: user.createdAt
        };
    }

    async loginUser(loginData) {
        const user = await userRepository.findByEmail(loginData.email, {
            includePassword: true
        });

        if (!user || !user.isActive) {
            throw new AppError("Invalid email or password", 401, {
                code: "INVALID_CREDENTIALS"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            loginData.password,
            user.password
        );

        if (!isPasswordValid) {
            throw new AppError("Invalid email or password", 401, {
                code: "INVALID_CREDENTIALS"
            });
        }

        const token = signToken({
            sub: user._id.toString(),
            role: user.role,
            jti: randomUUID()
        });

        logger.info({ userId: user._id }, "User logged in successfully");

        return {
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            token
        };
    }

    async getCurrentUser(userId) {
        const user = await userRepository.findById(userId);
        if (!user || !user.isActive) {
            throw new AppError("User not found", 404, {
                code: "USER_NOT_FOUND"
            });
        }
        return {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            isActive: user.isActive,
            createdAt: user.createdAt
        };
    }
}

export default new AuthService();

