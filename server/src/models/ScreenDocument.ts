import mongoose from "mongoose";

export type ScreenKey = "home" | "nutrition" | "workouts" | "onboarding";

const screenDocumentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, index: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const ScreenDocument =
  mongoose.models.ScreenDocument ||
  mongoose.model("ScreenDocument", screenDocumentSchema);
