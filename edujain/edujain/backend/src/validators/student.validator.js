
import { z } from "zod";

const passwordSchema = z
  .string()
  .min(12, "Password must contain at least 12 characters")
  .refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    "Password must not exceed 72 bytes"
  );

export const createStudentSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must contain at least 2 characters")
    .max(100, "Full name cannot exceed 100 characters"),

  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .transform((email) => email.toLowerCase()),

  mobile: z
    .string()
    .trim()
    .min(7, "Enter a valid mobile number")
    .max(15, "Mobile number cannot exceed 15 characters"),

  password: passwordSchema,
});

// Keep your existing createStudentSchema above this code.

export const listStudentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export const studentIdSchema = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  "Invalid student ID"
);

export const updateStudentSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must contain at least 2 characters")
      .max(100, "Full name cannot exceed 100 characters")
      .optional(),

    email: z
      .string()
      .trim()
      .email("Enter a valid email address")
      .transform((email) => email.toLowerCase())
      .optional(),

    mobile: z
      .string()
      .trim()
      .min(7, "Enter a valid mobile number")
      .max(15, "Mobile number cannot exceed 15 characters")
      .optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Provide at least one field to update"
  );

export const updateStudentStatusSchema = z.object({
  status: z.enum(["active", "inactive"]),
});

export const resetStudentPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(12, "Password must contain at least 12 characters")
      .refine(
        (password) => Buffer.byteLength(password, "utf8") <= 72,
        "Password must not exceed 72 bytes"
      ),

    confirmPassword: z.string().min(1, "Confirm the new password"),
  })
  .refine(
    (data) => data.newPassword === data.confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );
