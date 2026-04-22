import mongoose from "mongoose";

const mealLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, ref: "User", index: true },
    name: { type: String, required: true, trim: true },
    mealType: { type: String, required: true, enum: ["breakfast", "lunch", "dinner", "snack"] },
    ingredients: { type: String, default: "" },
    calories: { type: Number, required: true, min: 0 },
    proteinG: { type: Number, default: 0, min: 0 },
    carbsG: { type: Number, default: 0, min: 0 },
    fatsG: { type: Number, default: 0, min: 0 },
    imageUrl: { type: String, default: "" },
    eatenAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

mealLogSchema.index({ userId: 1, eatenAt: -1 });

export const MealLog = mongoose.models.MealLog || mongoose.model("MealLog", mealLogSchema);
