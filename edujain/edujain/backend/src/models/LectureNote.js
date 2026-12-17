import mongoose from "mongoose";

const lectureNoteSchema = new mongoose.Schema(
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

    content: {
      type: String,
      default: "",
      maxlength: 50000,
    },
  },
  {
    timestamps: true,
  }
);

// One note per student per lecture
lectureNoteSchema.index(
  { studentId: 1, lectureId: 1 },
  { unique: true }
);

const LectureNote = mongoose.model("LectureNote", lectureNoteSchema);

export default LectureNote;