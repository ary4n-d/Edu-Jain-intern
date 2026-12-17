
import {
  assignLectureToStudents,
  getAssignmentsForLecture,
  getAssignmentsForStudent,
  listAssignments,
  changeAssignmentStatus,
} from "../services/assignment.service.js";

import {
  assignLectureSchema,
  assignmentIdSchema,
  assignmentStatusSchema,
  listAssignmentsQuerySchema,
} from "../validators/assignment.validator.js";

import { listStudentsQuerySchema } from "../validators/student.validator.js";
import { lectureIdSchema } from "../validators/lecture.validator.js";

import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function validateId(id, schema, message) {
  const validation = schema.safeParse(id);

  if (!validation.success) {
    throw new AppError(message, 400);
  }
}

export const assignLectureController = asyncHandler(
  async (req, res) => {
    validateId(
      req.params.lectureId,
      lectureIdSchema,
      "Invalid lecture ID"
    );

    const validation = assignLectureSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0].message,
        400
      );
    }

    const result = await assignLectureToStudents(
      req.params.lectureId,
      validation.data.studentIds,
      req.user.id
    );

    return res.status(200).json({
      success: true,
      message: "Lecture assignments processed successfully",
      data: result,
    });
  }
);

export const getLectureAssignmentsController = asyncHandler(
  async (req, res) => {
    validateId(
      req.params.lectureId,
      lectureIdSchema,
      "Invalid lecture ID"
    );

    const validation = listAssignmentsQuerySchema
      .pick({
        page: true,
        limit: true,
        status: true,
      })
      .safeParse(req.query);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0].message,
        400
      );
    }

    const result = await getAssignmentsForLecture(
      req.params.lectureId,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Lecture assignments fetched successfully",
      data: result,
    });
  }
);

export const getStudentAssignmentsController = asyncHandler(
  async (req, res) => {
    validateId(
      req.params.studentId,
      listAssignmentsQuerySchema.shape.studentId,
      "Invalid student ID"
    );

    const validation = listAssignmentsQuerySchema
      .pick({
        page: true,
        limit: true,
        status: true,
      })
      .safeParse(req.query);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0].message,
        400
      );
    }

    const result = await getAssignmentsForStudent(
      req.params.studentId,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Student assignments fetched successfully",
      data: result,
    });
  }
);

export const listAssignmentsController = asyncHandler(
  async (req, res) => {
    const validation = listAssignmentsQuerySchema.safeParse(
      req.query
    );

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0].message,
        400
      );
    }

    const result = await listAssignments(validation.data);

    return res.status(200).json({
      success: true,
      message: "Assignments fetched successfully",
      data: result,
    });
  }
);

export const changeAssignmentStatusController = asyncHandler(
  async (req, res) => {
    validateId(
      req.params.assignmentId,
      assignmentIdSchema,
      "Invalid assignment ID"
    );

    const validation = assignmentStatusSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0].message,
        400
      );
    }

    const assignment = await changeAssignmentStatus(
      req.params.assignmentId,
      validation.data.status
    );

    return res.status(200).json({
      success: true,
      message: "Assignment status updated successfully",
      data: { assignment },
    });
  }
);
