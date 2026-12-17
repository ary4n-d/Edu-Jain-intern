
import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import mongoose from "mongoose";

export async function createStudent(data) {
    try {
        const student = await User.create({
            fullName: data.fullName,
            email: data.email,
            mobile: data.mobile,
            passwordHash: data.password
        });

        return {
            id: student._id,
            fullName: student.fullName,
            email: student.email,
            mobile: student.mobile,
            role: student.role,
            status: student.status,
            createdAt: student.createdAt,
        };
    } catch (error) {
        if (error.code === 11000) {
            throw new AppError(
                "A user with this email address already exists",
                409
            );
        }

        throw error;
    }
}


function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getStudentOrThrow(student) {
  if (!student) {
    throw new AppError("Student not found", 404);
  }

  return student;
}

export async function getStudents({
  page,
  limit,
  search,
  status,
}) {
  const filter = {
    role: "student",
  };

  if (status) {
    filter.status = status;
  }

  if (search) {
    const safeSearch = escapeRegex(search);

    filter.$or = [
      { fullName: { $regex: safeSearch, $options: "i" } },
      { email: { $regex: safeSearch, $options: "i" } },
      { mobile: { $regex: safeSearch, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [students, totalStudents] = await Promise.all([
    User.find(filter)
      .select("fullName email mobile role status createdAt updatedAt")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  return {
    students,
    pagination: {
      currentPage: page,
      limit,
      totalStudents,
      totalPages: Math.ceil(totalStudents / limit),
      hasNextPage: page * limit < totalStudents,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getStudentById(studentId) {
  const student = await User.findOne({
    _id: studentId,
    role: "student",
  }).select("fullName email mobile role status createdAt updatedAt");

  return getStudentOrThrow(student);
}

export async function updateStudent(studentId, data) {
  try {
    const student = await User.findOneAndUpdate(
      {
        _id: studentId,
        role: "student",
      },
      {
        $set: data,
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("fullName email mobile role status createdAt updatedAt");

    return getStudentOrThrow(student);
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError(
        "A user with this email address already exists",
        409
      );
    }

    throw error;
  }
}

export async function updateStudentStatus(studentId, status) {
  const student = await User.findOne({
    _id: studentId,
    role: "student",
  }).select("+tokenVersion");

  getStudentOrThrow(student);

  if (student.status !== status) {
    student.status = status;

    // Invalidate all previously issued JWTs whenever
    // the student's account status changes.
    student.tokenVersion = (student.tokenVersion ?? 0) + 1;

    await student.save();
  }

  return {
    id: student._id,
    fullName: student.fullName,
    email: student.email,
    status: student.status,
    updatedAt: student.updatedAt,
  };
}

export async function resetStudentPassword(studentId, newPassword) {
  const student = await User.findOne({
    _id: studentId,
    role: "student",
  }).select("+passwordHash +tokenVersion");

  getStudentOrThrow(student);

  student.passwordHash = newPassword;

  // Invalidate all existing access tokens.
  student.tokenVersion = (student.tokenVersion ?? 0) + 1;

  // The User model's pre-save hook hashes the password.
  await student.save();

  return true;
}

