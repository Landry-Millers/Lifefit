import mongoose from "mongoose";

const workoutLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User", index: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, default: "General" },
    durationMin: { type: Number, required: true, min: 1 },
    calories: { type: Number, default: 0, min: 0 },
    intensity: { type: String, enum: ["low", "moderate", "high"], default: "moderate" },
    notes: { type: String, default: "" },
    performedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

workoutLogSchema.index({ userId: 1, performedAt: -1 });

export const WorkoutLog =
  mongoose.models.WorkoutLog || mongoose.model("WorkoutLog", workoutLogSchema);
