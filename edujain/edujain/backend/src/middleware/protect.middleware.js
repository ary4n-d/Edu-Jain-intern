import { AppError } from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/token.utils.js";
import User from "../models/User.js";

export async function protectMiddleware(req, res, next) {
  try {
    // Extract Authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new AppError(
        "Access denied. Authentication token required.",
        401
      );
    }

    // Extract token
    const token = authHeader.split(" ")[1];

    if (!token) {
      throw new AppError("Invalid authorization header", 401);
    }

    // Verify JWT
    const decoded = verifyAccessToken(token);

    // Find user and retrieve tokenVersion
    const user = await User.findById(decoded.sub).select("+tokenVersion");

    if (!user || user.status !== "active") {
      throw new AppError("User account is inactive or unavailable", 401);
    }

    // Verify token version
    if ((user.tokenVersion ?? 0) !== decoded.tokenVersion) {
      throw new AppError(
        "Your session is no longer valid. Please log in again.",
        401
      );
    }

    // Attach authenticated user to request
    req.user = {
      id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
    };

    next();

  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return next(
        new AppError("Authentication token expired. Please log in again.", 401)
      );
    }

    if (error.name === "JsonWebTokenError" ||
        error.name === "NotBeforeError") {
      return next(new AppError("Invalid authentication token", 401));
    }

    next(error);
  }
}