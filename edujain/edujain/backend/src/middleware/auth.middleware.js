import jwt from "jsonwebtoken";

import User from "../models/User.js";
import Session from "../models/Session.js";

import { AppError } from "../utils/AppError.js";
import { AUTH_COOKIE_NAME } from "../config/auth.config.js";

import {
    verifyAccessToken,
    hashToken,
} from "../utils/token.utils.js";

export async function authMiddleware(req, res, next) {
    try {
        const token = req.cookies?.[AUTH_COOKIE_NAME];

        if (!token) {
            throw new AppError("Authentication required", 401);
        }

        // Verify JWT
        const decoded = verifyAccessToken(token);

        // Verify MongoDB session
        const session = await Session.findOne({
            _id: decoded.sid,
            userId: decoded.sub,
            tokenHash: hashToken(token),
            revokedAt: null,
            expiresAt: { $gt: new Date() },
        });

        if (!session) {
            throw new AppError("Session expired or revoked. Please log in again.", 401);
        }

        // Retrieve current user details and role
        const user = await User.findById(decoded.sub);

        if (!user || user.status !== "active") {
            throw new AppError("User account is inactive or unavailable", 401);
        }

        // Attach authenticated identity to request
        req.user = {
            id: user._id.toString(),
            fullName: user.fullName,
            email: user.email,
            role: user.role,
        };

        next();
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            return next(
                new AppError("Authentication token expired", 401)
            );
        }

        if (error instanceof jwt.JsonWebTokenError) {
            return next(
                new AppError("Invalid authentication token", 401)
            );
        }

        next(error);
    }
}