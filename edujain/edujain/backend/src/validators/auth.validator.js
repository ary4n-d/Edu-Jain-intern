import { z } from "zod";

const passwordSchema = z
  .string()
  .min(12, "Password must contain at least 12 characters")
  .refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    "Password cannot exceed 72 bytes"
  );

export const loginSchema = z.object({
  email: z
    .string()
    .email("Enter a valid email address")
    .trim()
    .toLowerCase(),

  password: z
    .string()
    .min(1, "Password is required")
    .refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Invalid password length"
    ),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),

    newPassword: passwordSchema,

    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine(
    (data) => data.newPassword === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  )
  .refine(
    (data) => data.currentPassword !== data.newPassword,
    {
      message: "New password must differ from current password",
      path: ["newPassword"],
    }
  );