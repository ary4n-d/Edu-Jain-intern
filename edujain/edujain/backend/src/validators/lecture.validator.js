
import { z } from "zod";

export const createLectureSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Lecture title must contain at least 3 characters")
    .max(150, "Lecture title cannot exceed 150 characters"),

  description: z
    .string()
    .trim()
    .max(2000, "Description cannot exceed 2000 characters")
    .optional()
    .default(""),

  videoAssetId: z
    .string()
    .trim()
    .min(1, "Cloudflare Stream asset ID is required")
    .max(200),

  durationSeconds: z
    .number()
    .int()
    .positive("Duration must be greater than zero"),
});

export const lectureIdSchema = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  "Invalid lecture ID"
);

export const listLecturesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  search: z.string().trim().max(150).optional(),

  status: z
    .enum(["processing", "ready", "failed", "archived"])
    .optional(),
});

export const updateLectureSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(3)
      .max(150)
      .optional(),

    description: z
      .string()
      .trim()
      .max(2000)
      .optional(),

    durationSeconds: z
      .number()
      .int()
      .positive()
      .optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    "Provide at least one field to update"
  );

export const updateLectureStatusSchema = z.object({
  status: z.enum(["processing", "ready", "failed", "archived"]),
});
