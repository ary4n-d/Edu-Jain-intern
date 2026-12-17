
import {
  createLecture,
  getLectures,
  getLectureById,
  updateLecture,
  updateLectureStatus,
  archiveLecture,
} from "../services/lecture.service.js";

import {
  createLectureSchema,
  lectureIdSchema,
  listLecturesQuerySchema,
  updateLectureSchema,
  updateLectureStatusSchema,
} from "../validators/lecture.validator.js";

import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function validateLectureId(id) {
  const validation = lectureIdSchema.safeParse(id);

  if (!validation.success) {
    throw new AppError("Invalid lecture ID", 400);
  }
}

export const createLectureController = asyncHandler(
  async (req, res) => {
    const validation = createLectureSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0].message,
        400
      );
    }

    const lecture = await createLecture(
      validation.data,
      req.user.id
    );

    return res.status(201).json({
      success: true,
      message: "Lecture created successfully",
      data: { lecture },
    });
  }
);

export const listLecturesController = asyncHandler(
  async (req, res) => {
    const validation = listLecturesQuerySchema.safeParse(req.query);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0].message,
        400
      );
    }

    const result = await getLectures(validation.data);

    return res.status(200).json({
      success: true,
      message: "Lectures fetched successfully",
      data: result,
    });
  }
);

export const getLectureController = asyncHandler(
  async (req, res) => {
    validateLectureId(req.params.id);

    const lecture = await getLectureById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Lecture details fetched successfully",
      data: { lecture },
    });
  }
);

export const updateLectureController = asyncHandler(
  async (req, res) => {
    validateLectureId(req.params.id);

    const validation = updateLectureSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0].message,
        400
      );
    }

    const lecture = await updateLecture(
      req.params.id,
      validation.data
    );

    return res.status(200).json({
      success: true,
      message: "Lecture updated successfully",
      data: { lecture },
    });
  }
);

export const updateLectureStatusController = asyncHandler(
  async (req, res) => {
    validateLectureId(req.params.id);

    const validation = updateLectureStatusSchema.safeParse(
      req.body
    );

    if (!validation.success) {
      throw new AppError(
        validation.error.issues[0].message,
        400
      );
    }

    const lecture = await updateLectureStatus(
      req.params.id,
      validation.data.status
    );

    return res.status(200).json({
      success: true,
      message: "Lecture status updated successfully",
      data: { lecture },
    });
  }
);

export const deleteLectureController = asyncHandler(
  async (req, res) => {
    validateLectureId(req.params.id);

    const lecture = await archiveLecture(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Lecture archived successfully",
      data: { lecture },
    });
  }
);
