import type { BodyMetric, MealLog, UserGoals, WorkoutLog } from "../types/payloads";

const base = import.meta.env.VITE_API_BASE ?? "";

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  token?: string | null;
  body?: unknown;
};

async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (options.token) headers.Authorization = `Bearer ${options.token}`;

  const res = await fetch(`${base}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (!res.ok) {
    const maybeJson = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(maybeJson.error || `API ${res.status}`);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export async function fetchScreen<T>(key: string, token: string): Promise<T> {
  return apiFetch<T>(`/api/screens/${key}`, { token });
}

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  profile?: UserGoals;
};
export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
};

export function registerUser(payload: { name: string; email: string; password: string }) {
  return apiFetch<AuthResponse>("/api/auth/register", { method: "POST", body: payload });
}

export function loginUser(payload: { email: string; password: string }) {
  return apiFetch<AuthResponse>("/api/auth/login", { method: "POST", body: payload });
}

export function getCurrentUser(token: string) {
  return apiFetch<AuthUser>("/api/auth/me", { token });
}

export function refreshSession(refreshToken: string) {
  return apiFetch<AuthResponse>("/api/auth/refresh", {
    method: "POST",
    body: { refreshToken },
  });
}

export function logoutSession(refreshToken: string | null) {
  return apiFetch<unknown>("/api/auth/logout", {
    method: "POST",
    body: { refreshToken },
  });
}

export function getProfile(token: string) {
  return apiFetch<{ id: string; name: string; email: string; profile: UserGoals }>("/api/profile", { token });
}

export function updateProfile(token: string, payload: Partial<UserGoals>) {
  return apiFetch<UserGoals>("/api/profile", { method: "PUT", token, body: payload });
}

export function getNutritionSummary(token: string) {
  return apiFetch<{
    goals: { calories: number; proteinG: number; carbsG: number; fatsG: number };
    totals: { calories: number; proteinG: number; carbsG: number; fatsG: number };
    meals: MealLog[];
  }>("/api/nutrition/summary", { token });
}

export function createMeal(
  token: string,
  payload: {
    name: string;
    mealType: "breakfast" | "lunch" | "dinner" | "snack";
    ingredients: string;
    calories: number;
    proteinG?: number;
    carbsG?: number;
    fatsG?: number;
    imageUrl?: string;
  }
) {
  return apiFetch<MealLog>("/api/meals", { method: "POST", token, body: payload });
}

export function deleteMeal(token: string, id: string) {
  return apiFetch<unknown>(`/api/meals/${id}`, { method: "DELETE", token });
}

export function getWorkoutLogs(token: string) {
  return apiFetch<WorkoutLog[]>("/api/workouts/logs", { token });
}

export function createWorkoutLog(
  token: string,
  payload: {
    title: string;
    durationMin: number;
    calories?: number;
    category?: string;
    intensity?: "low" | "moderate" | "high";
    notes?: string;
  }
) {
  return apiFetch<WorkoutLog>("/api/workouts/logs", { method: "POST", token, body: payload });
}

export function deleteWorkoutLog(token: string, id: string) {
  return apiFetch<unknown>(`/api/workouts/logs/${id}`, { method: "DELETE", token });
}

export function getProgressMetrics(token: string) {
  return apiFetch<BodyMetric[]>("/api/progress/metrics", { token });
}

export function addProgressMetric(
  token: string,
  payload: { weightKg: number; bodyFatPct?: number; muscleKg?: number }
) {
  return apiFetch<BodyMetric>("/api/progress/metrics", { method: "POST", token, body: payload });
}

export function getProgressSummary(token: string) {
  return apiFetch<{
    currentWeight: number;
    previousWeight: number;
    goalWeight: number;
    workoutsThisWeek: number;
    workoutGoal: number;
    workoutMinutesThisWeek: number;
    stepsGoal: number;
  }>("/api/progress/summary", { token });
}
