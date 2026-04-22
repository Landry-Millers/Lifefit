import mongoose from "mongoose";

const bodyMetricSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User", index: true },
    weightKg: { type: Number, required: true, min: 1 },
    bodyFatPct: { type: Number, default: 0, min: 0 },
    muscleKg: { type: Number, default: 0, min: 0 },
    measuredAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

bodyMetricSchema.index({ userId: 1, measuredAt: -1 });

export const BodyMetric = mongoose.models.BodyMetric || mongoose.model("BodyMetric", bodyMetricSchema);
