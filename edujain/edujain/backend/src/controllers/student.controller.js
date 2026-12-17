
import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  updateStudentStatus,
  resetStudentPassword,
} from "../services/student.service.js";

import {
  createStudentSchema,
  listStudentsQuerySchema,
  studentIdSchema,
  updateStudentSchema,
  updateStudentStatusSchema,
  resetStudentPasswordSchema,
} from "../validators/student.validator.js";

import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function validateStudentId(id) {
  const validation = studentIdSchema.safeParse(id);

  if (!validation.success) {
    throw new AppError("Invalid student ID", 400);
  }
}

export const createStudentAccount = asyncHandler(async (req, res) => {
  const validation = createStudentSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(validation.error.issues[0].message, 400);
  }

  const student = await createStudent(validation.data);

  return res.status(201).json({
    success: true,
    message: "Student account created successfully",
    data: { student },
  });
});

export const listStudents = asyncHandler(async (req, res) => {
  const validation = listStudentsQuerySchema.safeParse(req.query);

  if (!validation.success) {
    throw new AppError(validation.error.issues[0].message, 400);
  }

  const result = await getStudents(validation.data);

  return res.status(200).json({
    success: true,
    message: "Students fetched successfully",
    data: result,
  });
});

export const getStudent = asyncHandler(async (req, res) => {
  validateStudentId(req.params.id);

  const student = await getStudentById(req.params.id);

  return res.status(200).json({
    success: true,
    message: "Student details fetched successfully",
    data: { student },
  });
});

export const editStudent = asyncHandler(async (req, res) => {
  validateStudentId(req.params.id);

  const validation = updateStudentSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(validation.error.issues[0].message, 400);
  }

  const student = await updateStudent(
    req.params.id,
    validation.data
  );

  return res.status(200).json({
    success: true,
    message: "Student details updated successfully",
    data: { student },
  });
});

export const changeStudentStatus = asyncHandler(async (req, res) => {
  validateStudentId(req.params.id);

  const validation = updateStudentStatusSchema.safeParse(req.body);

  if (!validation.success) {
    throw new AppError(validation.error.issues[0].message, 400);
  }

  const student = await updateStudentStatus(
    req.params.id,
    validation.data.status
  );

  return res.status(200).json({
    success: true,
    message: "Student status updated successfully",
    data: { student },
  });
});

export const resetStudentPasswordController = asyncHandler(
  async (req, res) => {
    validateStudentId(req.params.id);

    const validation = resetStudentPasswordSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(validation.error.issues[0].message, 400);
    }

    await resetStudentPassword(
      req.params.id,
      validation.data.newPassword
    );

    return res.status(200).json({
      success: true,
      message: "Student password reset successfully. All existing tokens have been invalidated.",
    });
  }
);
