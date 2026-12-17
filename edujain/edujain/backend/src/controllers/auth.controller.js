import {
  loginUser,
  changeUserPassword,
} from "../services/auth.service.js";

import {
  loginSchema,
  changePasswordSchema,
} from "../validators/auth.validator.js";

import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const login = asyncHandler(async (req, res) => {
  const validation = loginSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(
      validation.error.issues[0].message,
      400
    );
  }

  const { email, password } = validation.data;

  const result = await loginUser(email, password);

  return res.status(200).json({
    success: true,
    message: "Login successful",
    data: {
      accessToken: result.accessToken,
      tokenType: "Bearer",
      expiresIn: "3d",
      user: result.user,
    },
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "User details fetched successfully",
    data: {
      user: req.user,
    },
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const validation = changePasswordSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(
      validation.error.issues[0].message,
      400
    );
  }

  const {
    currentPassword,
    newPassword,
  } = validation.data;

  await changeUserPassword(
    req.user.id,
    currentPassword,
    newPassword
  );

  return res.status(200).json({
    success: true,
    message: "Password changed successfully. Please log in again.",
  });
});