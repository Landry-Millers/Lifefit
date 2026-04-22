import mongoose from "mongoose";

const userProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true, unique: true, ref: "User" },
    age: { type: Number, default: 26 },
    heightCm: { type: Number, default: 178 },
    weightKg: { type: Number, default: 78 },
    goalWeightKg: { type: Number, default: 72 },
    dailyCaloriesGoal: { type: Number, default: 2200 },
    proteinGoalG: { type: Number, default: 160 },
    carbsGoalG: { type: Number, default: 220 },
    fatsGoalG: { type: Number, default: 70 },
    waterGoalL: { type: Number, default: 2.5 },
    stepsGoal: { type: Number, default: 10000 },
    weeklyWorkoutGoal: { type: Number, default: 4 },
  },
  { timestamps: true }
);

export const UserProfile =
  mongoose.models.UserProfile || mongoose.model("UserProfile", userProfileSchema);
