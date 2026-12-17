
import mongoose from "mongoose";

import LectureAssignment from "../models/LectureAssignment.js";
import Lecture from "../models/Lecture.js";
import User from "../models/User.js";

import { AppError } from "../utils/AppError.js";

function getAssignmentOrThrow(assignment) {
  if (!assignment) {
    throw new AppError("Assignment not found", 404);
  }

  return assignment;
}

export async function assignLectureToStudents(
  lectureId,
  studentIds,
  adminId
) {
  // A lecture must exist and be ready before it can be assigned.
  const lecture = await Lecture.findOne({
    _id: lectureId,
    status: "ready",
  });

  if (!lecture) {
    throw new AppError(
      "Lecture not found or not ready for assignment",
      404
    );
  }

  // Every selected student must exist and be active.
  const students = await User.find({
    _id: { $in: studentIds },
    role: "student",
    status: "active",
  }).select("_id");

  if (students.length !== studentIds.length) {
    throw new AppError(
      "One or more students do not exist or are inactive",
      400
    );
  }

  const existingAssignments = await LectureAssignment.find({
    lectureId,
    studentId: { $in: studentIds },
  }).select("studentId status");

  const existingByStudent = new Map(
    existingAssignments.map((assignment) => [
      assignment.studentId.toString(),
      assignment,
    ])
  );

  const now = new Date();

  const operations = studentIds.map((studentId) => {
    const existing = existingByStudent.get(studentId);

    if (existing?.status === "active") {
      // Leave an already-active assignment unchanged.
      return null;
    }

    if (existing) {
      // Reactivate a previously revoked assignment.
      return {
        updateOne: {
          filter: {
            _id: existing._id,
            status: "revoked",
          },
          update: {
            $set: {
              status: "active",
              assignedBy: adminId,
              assignedAt: now,
            },
          },
        },
      };
    }

    // Create a new assignment.
    return {
      insertOne: {
        document: {
          studentId,
          lectureId,
          assignedBy: adminId,
          assignedAt: now,
          status: "active",
        },
      },
    };
  }).filter(Boolean);

  if (operations.length > 0) {
    try {
      await LectureAssignment.bulkWrite(operations, {
        ordered: true,
      });
    } catch (error) {
      if (error.code === 11000) {
        throw new AppError(
          "An assignment was created concurrently. Refresh and retry.",
          409
        );
      }

      throw error;
    }
  }

  const assignments = await LectureAssignment.find({
    lectureId,
    studentId: { $in: studentIds },
  })
    .populate("studentId", "fullName email mobile status")
    .populate("assignedBy", "fullName email");

  return {
    assignments,
    requestedCount: studentIds.length,
    newlyAssignedOrReactivated: operations.length,
    alreadyAssigned: studentIds.length - operations.length,
  };
}

export async function getAssignmentsForLecture(
  lectureId,
  { page, limit, status }
) {
  const lectureExists = await Lecture.exists({
    _id: lectureId,
  });

  if (!lectureExists) {
    throw new AppError("Lecture not found", 404);
  }

  const filter = { lectureId };

  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;

  const [assignments, totalAssignments] = await Promise.all([
    LectureAssignment.find(filter)
      .populate("studentId", "fullName email mobile status")
      .populate("assignedBy", "fullName email")
      .sort({ assignedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    LectureAssignment.countDocuments(filter),
  ]);

  return {
    assignments,
    pagination: {
      currentPage: page,
      limit,
      totalAssignments,
      totalPages: Math.ceil(totalAssignments / limit),
      hasNextPage: page * limit < totalAssignments,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getAssignmentsForStudent(
  studentId,
  { page, limit, status }
) {
  const studentExists = await User.exists({
    _id: studentId,
    role: "student",
  });

  if (!studentExists) {
    throw new AppError("Student not found", 404);
  }

  const filter = { studentId };

  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;

  const [assignments, totalAssignments] = await Promise.all([
    LectureAssignment.find(filter)
      .populate("lectureId")
      .populate("assignedBy", "fullName email")
      .sort({ assignedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    LectureAssignment.countDocuments(filter),
  ]);

  return {
    assignments,
    pagination: {
      currentPage: page,
      limit,
      totalAssignments,
      totalPages: Math.ceil(totalAssignments / limit),
      hasNextPage: page * limit < totalAssignments,
      hasPreviousPage: page > 1,
    },
  };
}

export async function listAssignments({
  page,
  limit,
  status,
  studentId,
  lectureId,
}) {
  const filter = {};

  if (status) filter.status = status;
  if (studentId) filter.studentId = studentId;
  if (lectureId) filter.lectureId = lectureId;

  const skip = (page - 1) * limit;

  const [assignments, totalAssignments] = await Promise.all([
    LectureAssignment.find(filter)
      .populate("studentId", "fullName email mobile status")
      .populate("lectureId", "title description durationSeconds status")
      .populate("assignedBy", "fullName email")
      .sort({ assignedAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    LectureAssignment.countDocuments(filter),
  ]);

  return {
    assignments,
    pagination: {
      currentPage: page,
      limit,
      totalAssignments,
      totalPages: Math.ceil(totalAssignments / limit),
      hasNextPage: page * limit < totalAssignments,
      hasPreviousPage: page > 1,
    },
  };
}

export async function changeAssignmentStatus(
  assignmentId,
  status
) {
  const assignment = await LectureAssignment.findById(assignmentId);

  getAssignmentOrThrow(assignment);

  if (status === "active") {
    const [student, lecture] = await Promise.all([
      User.findOne({
        _id: assignment.studentId,
        role: "student",
        status: "active",
      }).select("_id"),

      Lecture.findOne({
        _id: assignment.lectureId,
        status: "ready",
      }).select("_id"),
    ]);

    if (!student) {
      throw new AppError(
        "Cannot activate assignment: student is inactive or unavailable",
        400
      );
    }

    if (!lecture) {
      throw new AppError(
        "Cannot activate assignment: lecture is not ready",
        400
      );
    }
  }

  assignment.status = status;
  await assignment.save();

  return assignment.populate([
    { path: "studentId", select: "fullName email mobile status" },
    { path: "lectureId", select: "title description status durationSeconds" },
    { path: "assignedBy", select: "fullName email" },
  ]);
}
