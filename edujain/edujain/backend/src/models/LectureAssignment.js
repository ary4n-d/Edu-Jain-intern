import mongoose from "mongoose";

const lectureAssignmentSchema = new mongoose.Schema(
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

    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    assignedAt: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["active", "revoked"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate assignment records for the same student and lecture
lectureAssignmentSchema.index(
  { studentId: 1, lectureId: 1 },
  { unique: true }
);

// Optimize student lecture queries
lectureAssignmentSchema.index({ studentId: 1, status: 1 });

const LectureAssignment = mongoose.model(
  "LectureAssignment",
  lectureAssignmentSchema
);

export default LectureAssignment;