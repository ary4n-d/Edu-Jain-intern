
import Lecture from "../models/Lecture.js";
import { AppError } from "../utils/AppError.js";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function getLectureOrThrow(lecture) {
  if (!lecture) {
    throw new AppError("Lecture not found", 404);
  }

  return lecture;
}

export async function createLecture(data, adminId) {
  const lecture = await Lecture.create({
    title: data.title,
    description: data.description,
    videoProvider: "cloudflare-stream",
    videoAssetId: data.videoAssetId,
    durationSeconds: data.durationSeconds,
    status: "processing",
    createdBy: adminId,
  });

  return lecture;
}

export async function getLectures({
  page,
  limit,
  search,
  status,
}) {
  const filter = {};

  if (status) {
    filter.status = status;
  }

  if (search) {
    const safeSearch = escapeRegex(search);

    filter.$or = [
      { title: { $regex: safeSearch, $options: "i" } },
      { description: { $regex: safeSearch, $options: "i" } },
    ];
  }

  const skip = (page - 1) * limit;

  const [lectures, totalLectures] = await Promise.all([
    Lecture.find(filter)
      .populate("createdBy", "fullName email")
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Lecture.countDocuments(filter),
  ]);

  return {
    lectures,
    pagination: {
      currentPage: page,
      limit,
      totalLectures,
      totalPages: Math.ceil(totalLectures / limit),
      hasNextPage: page * limit < totalLectures,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getLectureById(lectureId) {
  const lecture = await Lecture.findById(lectureId)
    .populate("createdBy", "fullName email");

  return getLectureOrThrow(lecture);
}

export async function updateLecture(lectureId, data) {
  const lecture = await Lecture.findByIdAndUpdate(
    lectureId,
    { $set: data },
    {
      new: true,
      runValidators: true,
    }
  ).populate("createdBy", "fullName email");

  return getLectureOrThrow(lecture);
}

export async function updateLectureStatus(lectureId, status) {
  const lecture = await Lecture.findByIdAndUpdate(
    lectureId,
    { $set: { status } },
    {
      new: true,
      runValidators: true,
    }
  ).populate("createdBy", "fullName email");

  return getLectureOrThrow(lecture);
}

// DELETE is implemented as a soft delete.
// This preserves assignments, progress and notes for historical records.
export async function archiveLecture(lectureId) {
  const lecture = await Lecture.findByIdAndUpdate(
    lectureId,
    { $set: { status: "archived" } },
    {
      new: true,
      runValidators: true,
    }
  );

  return getLectureOrThrow(lecture);
}
