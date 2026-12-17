import mongoose from "mongoose";

const lectureSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    videoProvider: {
      type: String,
      enum: ["cloudflare-stream"],
      default: "cloudflare-stream",
      required: true,
    },

    videoAssetId: {
      type: String,
      required: true,
    },

    durationSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },

    status: {
      type: String,
      enum: ["processing", "ready", "failed", "archived"],
      default: "processing",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

lectureSchema.index({ status: 1, createdAt: -1 });

const Lecture = mongoose.model("Lecture", lectureSchema);

export default Lecture;