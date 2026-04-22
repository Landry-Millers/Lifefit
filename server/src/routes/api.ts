import { Router, type NextFunction, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { ScreenDocument, type ScreenKey } from "../models/ScreenDocument.js";
import { User } from "../models/User.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../lib/jwt.js";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import { RefreshToken } from "../models/RefreshToken.js";
import { tokenHash } from "../lib/tokenHash.js";
import { UserProfile } from "../models/UserProfile.js";
import { MealLog } from "../models/MealLog.js";
import { WorkoutLog } from "../models/WorkoutLog.js";
import { BodyMetric } from "../models/BodyMetric.js";

const router = Router();

type AsyncRouteHandler<TReq extends Request = Request> = (
  req: TReq,
  res: Response,
  next: NextFunction
) => Promise<void>;

function asyncHandler<TReq extends Request = Request>(handler: AsyncRouteHandler<TReq>) {
  return (req: TReq, res: Response, next: NextFunction) => {
    void handler(req, res, next).catch(next);
  };
}

const isScreenKey = (value: string): value is ScreenKey =>
  value === "home" || value === "nutrition" || value === "workouts" || value === "onboarding";

function assertObjectId(id: string): mongoose.Types.ObjectId {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new Error("Invalid id");
  }
  return new mongoose.Types.ObjectId(id);
}

async function ensureProfile(userId: string) {
  const objectId = assertObjectId(userId);
  let profile = await UserProfile.findOne({ userId: objectId });
  if (!profile) {
    profile = await UserProfile.create({ userId: objectId });
  }
  return profile;
}

async function issueSession(user: { _id: { toString(): string }; name: string; email: string }) {
  const payload = {
    sub: user._id.toString(),
    email: user.email,
    name: user.name,
  };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  await RefreshToken.create({
    userId: user._id,
    tokenHash: tokenHash(refreshToken),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });
  return {
    accessToken,
    refreshToken,
    user: { id: user._id.toString(), name: user.name, email: user.email },
  };
}

router.post("/auth/register", asyncHandler(async (req, res) => {
  const name = String(req.body?.name ?? "").trim();
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");

  if (!name || !email || !password) {
    res.status(400).json({ error: "name, email and password are required" });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ error: "password must be at least 6 characters" });
    return;
  }

  const exists = await User.findOne({ email }).lean();
  if (exists) {
    res.status(409).json({ error: "email already used" });
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  await UserProfile.create({ userId: user._id });
  const session = await issueSession(user);
  res.status(201).json(session);
}));

router.post("/auth/login", asyncHandler(async (req, res) => {
  const email = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  if (!email || !password) {
    res.status(400).json({ error: "email and password are required" });
    return;
  }

  const user = await User.findOne({ email });
  if (!user) {
    res.status(401).json({ error: "invalid credentials" });
    return;
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    res.status(401).json({ error: "invalid credentials" });
    return;
  }

  const session = await issueSession(user);
  res.json(session);
}));

router.post("/auth/refresh", asyncHandler(async (req, res) => {
  const refreshToken = String(req.body?.refreshToken ?? "");
  if (!refreshToken) {
    res.status(400).json({ error: "refreshToken is required" });
    return;
  }

  let payload: { sub: string; email: string; name: string };
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    res.status(401).json({ error: "invalid refresh token" });
    return;
  }

  const hashed = tokenHash(refreshToken);
  const existing = await RefreshToken.findOne({ tokenHash: hashed, revokedAt: null });
  if (!existing || existing.expiresAt.getTime() <= Date.now()) {
    res.status(401).json({ error: "refresh token expired" });
    return;
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    res.status(404).json({ error: "user not found" });
    return;
  }

  existing.revokedAt = new Date();
  await existing.save();

  const session = await issueSession(user);
  res.json(session);
}));

router.post("/auth/logout", asyncHandler(async (req, res) => {
  const refreshToken = String(req.body?.refreshToken ?? "");
  if (refreshToken) {
    const hashed = tokenHash(refreshToken);
    await RefreshToken.updateOne({ tokenHash: hashed, revokedAt: null }, { revokedAt: new Date() });
  }
  res.status(204).send();
}));

router.get("/auth/me", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const user = await User.findById(userId);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  const profile = await ensureProfile(user._id.toString());
  res.json({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    profile: {
      age: profile.age,
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      goalWeightKg: profile.goalWeightKg,
      dailyCaloriesGoal: profile.dailyCaloriesGoal,
      proteinGoalG: profile.proteinGoalG,
      carbsGoalG: profile.carbsGoalG,
      fatsGoalG: profile.fatsGoalG,
      waterGoalL: profile.waterGoalL,
      stepsGoal: profile.stepsGoal,
      weeklyWorkoutGoal: profile.weeklyWorkoutGoal,
    },
  });
}));

router.get("/screens/:key", requireAuth, asyncHandler(async (req, res) => {
  const { key } = req.params;
  if (!isScreenKey(key)) {
    res.status(400).json({ error: "Unknown screen key" });
    return;
  }
  const doc = await ScreenDocument.findOne({ key });
  if (!doc) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(doc.payload);
}));

router.get("/profile", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const user = await User.findById(userId);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  const profile = await ensureProfile(userId);
  res.json({
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    profile,
  });
}));

router.put("/profile", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const updates: Record<string, number | undefined> = {
    age: Number(req.body?.age),
    heightCm: Number(req.body?.heightCm),
    weightKg: Number(req.body?.weightKg),
    goalWeightKg: Number(req.body?.goalWeightKg),
    dailyCaloriesGoal: Number(req.body?.dailyCaloriesGoal),
    proteinGoalG: Number(req.body?.proteinGoalG),
    carbsGoalG: Number(req.body?.carbsGoalG),
    fatsGoalG: Number(req.body?.fatsGoalG),
    waterGoalL: Number(req.body?.waterGoalL),
    stepsGoal: Number(req.body?.stepsGoal),
    weeklyWorkoutGoal: Number(req.body?.weeklyWorkoutGoal),
  };

  const profile = await ensureProfile(userId);
  const keys = Object.keys(updates) as Array<keyof typeof updates>;
  for (const key of keys) {
    const value = updates[key];
    if (Number.isFinite(value)) {
      // cast through mongoose dynamic key assignment
      (profile as unknown as Record<string, number>)[key] = Number(value);
    }
  }
  await profile.save();
  res.json(profile);
}));

router.get("/nutrition/summary", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const userObjectId = assertObjectId(userId);
  const profile = await ensureProfile(userId);

  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const meals = await MealLog.find({
    userId: userObjectId,
    eatenAt: { $gte: start, $lt: end },
  })
    .sort({ eatenAt: -1 })
    .lean();

  const totals = meals.reduce(
    (acc, m) => {
      acc.calories += m.calories;
      acc.proteinG += m.proteinG;
      acc.carbsG += m.carbsG;
      acc.fatsG += m.fatsG;
      return acc;
    },
    { calories: 0, proteinG: 0, carbsG: 0, fatsG: 0 }
  );

  res.json({
    goals: {
      calories: profile.dailyCaloriesGoal,
      proteinG: profile.proteinGoalG,
      carbsG: profile.carbsGoalG,
      fatsG: profile.fatsGoalG,
    },
    totals,
    meals,
  });
}));

router.post("/meals", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const name = String(req.body?.name ?? "").trim();
  const mealType = String(req.body?.mealType ?? "snack");
  const calories = Number(req.body?.calories ?? 0);
  if (!name || !Number.isFinite(calories) || calories <= 0) {
    res.status(400).json({ error: "Invalid meal payload" });
    return;
  }

  const meal = await MealLog.create({
    userId: assertObjectId(userId),
    name,
    mealType: ["breakfast", "lunch", "dinner", "snack"].includes(mealType) ? mealType : "snack",
    ingredients: String(req.body?.ingredients ?? ""),
    calories,
    proteinG: Number(req.body?.proteinG ?? 0),
    carbsG: Number(req.body?.carbsG ?? 0),
    fatsG: Number(req.body?.fatsG ?? 0),
    imageUrl: String(req.body?.imageUrl ?? ""),
    eatenAt: req.body?.eatenAt ? new Date(String(req.body.eatenAt)) : new Date(),
  });
  res.status(201).json(meal);
}));

router.delete("/meals/:id", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const mealId = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(mealId)) {
    res.status(400).json({ error: "Invalid meal id" });
    return;
  }
  await MealLog.deleteOne({ _id: mealId, userId: assertObjectId(userId) });
  res.status(204).send();
}));

router.get("/workouts/logs", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const items = await WorkoutLog.find({ userId: assertObjectId(userId) })
    .sort({ performedAt: -1 })
    .limit(50)
    .lean();
  res.json(items);
}));

router.post("/workouts/logs", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const title = String(req.body?.title ?? "").trim();
  const durationMin = Number(req.body?.durationMin ?? 0);
  if (!title || !Number.isFinite(durationMin) || durationMin <= 0) {
    res.status(400).json({ error: "Invalid workout payload" });
    return;
  }
  const log = await WorkoutLog.create({
    userId: assertObjectId(userId),
    title,
    category: String(req.body?.category ?? "General"),
    durationMin,
    calories: Number(req.body?.calories ?? 0),
    intensity: ["low", "moderate", "high"].includes(String(req.body?.intensity ?? ""))
      ? req.body.intensity
      : "moderate",
    notes: String(req.body?.notes ?? ""),
    performedAt: req.body?.performedAt ? new Date(String(req.body.performedAt)) : new Date(),
  });
  res.status(201).json(log);
}));

router.delete("/workouts/logs/:id", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const id = req.params.id;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({ error: "Invalid workout id" });
    return;
  }
  await WorkoutLog.deleteOne({ _id: id, userId: assertObjectId(userId) });
  res.status(204).send();
}));

router.get("/progress/metrics", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const metrics = await BodyMetric.find({ userId: assertObjectId(userId) })
    .sort({ measuredAt: -1 })
    .limit(60)
    .lean();
  res.json(metrics);
}));

router.post("/progress/metrics", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const weightKg = Number(req.body?.weightKg ?? 0);
  if (!Number.isFinite(weightKg) || weightKg <= 0) {
    res.status(400).json({ error: "weightKg is required" });
    return;
  }
  const metric = await BodyMetric.create({
    userId: assertObjectId(userId),
    weightKg,
    bodyFatPct: Number(req.body?.bodyFatPct ?? 0),
    muscleKg: Number(req.body?.muscleKg ?? 0),
    measuredAt: req.body?.measuredAt ? new Date(String(req.body.measuredAt)) : new Date(),
  });
  await UserProfile.updateOne(
    { userId: assertObjectId(userId) },
    { $set: { weightKg: metric.weightKg } },
    { upsert: true }
  );
  res.status(201).json(metric);
}));

router.get("/progress/summary", requireAuth, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const userId = req.auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  const objectId = assertObjectId(userId);
  const profile = await ensureProfile(userId);
  const latestMetrics = await BodyMetric.find({ userId: objectId }).sort({ measuredAt: -1 }).limit(2).lean();

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);

  const [workoutsCount, workoutMinutesAgg] = await Promise.all([
    WorkoutLog.countDocuments({ userId: objectId, performedAt: { $gte: weekStart } }),
    WorkoutLog.aggregate<{ total: number }>([
      { $match: { userId: objectId, performedAt: { $gte: weekStart } } },
      { $group: { _id: null, total: { $sum: "$durationMin" } } },
    ]),
  ]);

  const currentWeight = latestMetrics[0]?.weightKg ?? profile.weightKg;
  const previousWeight = latestMetrics[1]?.weightKg ?? currentWeight;

  res.json({
    currentWeight,
    previousWeight,
    goalWeight: profile.goalWeightKg,
    workoutsThisWeek: workoutsCount,
    workoutGoal: profile.weeklyWorkoutGoal,
    workoutMinutesThisWeek: workoutMinutesAgg[0]?.total ?? 0,
    stepsGoal: profile.stepsGoal,
  });
}));

router.get("/health", (_req, res) => {
  res.json({ ok: true });
});

export default router;
