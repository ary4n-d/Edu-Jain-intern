import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { generateAccessToken } from "../utils/token.utils.js";

export async function loginUser(email, password) {
  const user = await User.findOne({ email }).select(
    "+passwordHash +tokenVersion"
  );

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const passwordMatches = await user.comparePassword(password);

  if (!passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  if (user.status !== "active") {
    throw new AppError("Your account has been deactivated", 403);
  }

  const accessToken = generateAccessToken(
    user._id,
    user.tokenVersion ?? 0
  );

  return {
    accessToken,
    user: {
      id: user._id,
      fullName: user.fullName,
      email: user.email,
      mobile: user.mobile,
      role: user.role,
    },
  };
}

export async function changeUserPassword(
  userId,
  currentPassword,
  newPassword
) {
  const user = await User.findById(userId).select(
    "+passwordHash +tokenVersion"
  );

  if (!user || user.status !== "active") {
    throw new AppError("User account not found or inactive", 404);
  }

  const passwordMatches = await user.comparePassword(currentPassword);

  if (!passwordMatches) {
    throw new AppError("Current password is incorrect", 401);
  }

  user.passwordHash = newPassword;
  user.tokenVersion = (user.tokenVersion ?? 0) + 1;

  await user.save();

  return true;
}