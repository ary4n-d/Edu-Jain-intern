import mongoose from "mongoose";

const lectureProgressSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    lectureId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Lecture",
      required: true,
    },

    lastPositionSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },

    watchedSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },

    completionPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },

    completed: {
      type: Boolean,
      default: false,
    },

    lastWatchedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

lectureProgressSchema.index(
  { studentId: 1, lectureId: 1 },
  { unique: true }
);

const LectureProgress = mongoose.model(
  "LectureProgress",
  lectureProgressSchema
);

export default LectureProgress;