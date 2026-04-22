export type OnboardingPayload = {
  brand: string;
  badge: string;
  titleLines: string[];
  subtitle: string;
  backgroundImage: string;
  accent: string;
};

export type HomePayload = {
  brand: string;
  avatarUrl: string;
  goalPercent: number;
  stats: { id: string; label: string; value: string; icon: string }[];
  mantra: string;
  featuredWorkout: {
    badge: string;
    title: string;
    durationMin: number;
    calories: number;
    imageUrl: string;
  };
  nutritionPreview: {
    consumed: number;
    goal: number;
    protein: { current: number; goal: number };
    carbs: { current: number; goal: number };
  };
};

export type WorkoutsPayload = {
  brand: string;
  avatarUrl: string;
  headline: string;
  subheadline: string;
  filters: string[];
  activeFilter: string;
  hiitCard: {
    badges: string[];
    title: string;
    illustrationUrl: string;
  };
  coreCard: { title: string; meta: string; imageUrl: string };
  yogaCard: {
    title: string;
    description: string;
    meta: string;
    imageUrl: string;
  };
  customRoutine: { title: string; subtitle: string };
  trending: {
    title: string;
    eyebrow: string;
    items: { title: string; meta: string; imageUrl: string }[];
  };
};

export type NutritionPayload = {
  brand: string;
  avatarUrl: string;
  dailyEnergy: {
    consumed: number;
    goal: number;
    consumedLabel: string;
    leftLabel: string;
  };
  macros: {
    name: string;
    current: number;
    goal: number;
    unit: string;
    tone: "green" | "blue";
  }[];
  mealDiaryTitle: string;
  mealDiaryDate: string;
  meals: {
    id: string;
    name: string;
    ingredients: string;
    calories: number;
    imageUrl: string;
  }[];
  aiInsight: { title: string; html: string };
};

export type UserGoals = {
  age: number;
  heightCm: number;
  weightKg: number;
  goalWeightKg: number;
  dailyCaloriesGoal: number;
  proteinGoalG: number;
  carbsGoalG: number;
  fatsGoalG: number;
  waterGoalL: number;
  stepsGoal: number;
  weeklyWorkoutGoal: number;
};

export type MealLog = {
  _id: string;
  name: string;
  mealType: "breakfast" | "lunch" | "dinner" | "snack";
  ingredients: string;
  calories: number;
  proteinG: number;
  carbsG: number;
  fatsG: number;
  imageUrl: string;
  eatenAt: string;
};

export type WorkoutLog = {
  _id: string;
  title: string;
  category: string;
  durationMin: number;
  calories: number;
  intensity: "low" | "moderate" | "high";
  notes: string;
  performedAt: string;
};

export type BodyMetric = {
  _id: string;
  weightKg: number;
  bodyFatPct: number;
  muscleKg: number;
  measuredAt: string;
};
