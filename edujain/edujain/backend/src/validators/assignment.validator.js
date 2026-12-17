
import { z } from "zod";

const objectIdSchema = z.string().regex(
  /^[0-9a-fA-F]{24}$/,
  "Invalid ID"
);

export const assignLectureSchema = z.object({
  studentIds: z
    .array(objectIdSchema)
    .min(1, "Select at least one student")
    .max(100, "You can assign a lecture to at most 100 students at once")
    .refine(
      (ids) => new Set(ids.map((id) => id.toLowerCase())).size === ids.length,
      "Duplicate student IDs are not allowed"
    ),
});

export const assignmentIdSchema = objectIdSchema;

export const assignmentStatusSchema = z.object({
  status: z.enum(["active", "revoked"]),
});

export const listAssignmentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  status: z.enum(["active", "revoked"]).optional(),
  studentId: objectIdSchema.optional(),
  lectureId: objectIdSchema.optional(),
});
