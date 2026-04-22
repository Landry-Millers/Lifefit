import { CSSProperties, FormEvent, useEffect, useState } from "react";
import { getProfile, updateProfile } from "../api/client";
import { useAuth } from "../auth/AuthProvider";
import type { UserGoals } from "../types/payloads";

export function ProfilePage() {
  const { user, token, logout } = useAuth();
  const [goals, setGoals] = useState<UserGoals | null>(user?.profile ?? null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function run() {
      if (!token) return;
      const res = await getProfile(token);
      setGoals(res.profile);
    }
    void run();
  }, [token]);

  const numberField = (
    key: keyof UserGoals,
    label: string,
    suffix: string
  ) => (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span className="uppercase-tracked" style={{ fontSize: 10 }}>{label}</span>
      <input
        type="number"
        value={goals?.[key] ?? 0}
        onChange={(e) =>
          setGoals((prev) => (prev ? { ...prev, [key]: Number(e.target.value) } : prev))
        }
        style={field}
      />
      <span style={{ color: "var(--muted)", fontSize: 11 }}>{suffix}</span>
    </label>
  );

  return (
    <div className="screen-scroll" style={{ paddingTop: 24 }}>
      <h1 style={{ margin: "0 0 14px", fontSize: 40, fontWeight: 900 }}>Profile</h1>
      <div className="card" style={{ padding: 16, marginBottom: 12 }}>
        <p style={{ margin: 0, color: "var(--muted)", fontSize: 13, letterSpacing: "0.08em" }}>NOM</p>
        <p style={{ margin: "6px 0 14px", fontSize: 20, fontWeight: 800 }}>{user?.name ?? "-"}</p>

        <p style={{ margin: 0, color: "var(--muted)", fontSize: 13, letterSpacing: "0.08em" }}>EMAIL</p>
        <p style={{ margin: "6px 0 16px", fontSize: 16, fontWeight: 700 }}>{user?.email ?? "-"}</p>
      </div>

      <form
        className="card"
        style={{ padding: 16, marginBottom: 12 }}
        onSubmit={async (e: FormEvent) => {
          e.preventDefault();
          if (!token || !goals) return;
          setSaving(true);
          try {
            const updated = await updateProfile(token, goals);
            setGoals((prev) => ({ ...(prev as UserGoals), ...updated }));
          } finally {
            setSaving(false);
          }
        }}
      >
        <div style={{ fontWeight: 800, marginBottom: 12 }}>Objectifs personnels</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 10 }}>
          {numberField("dailyCaloriesGoal", "Calories", "kcal/day")}
          {numberField("stepsGoal", "Pas", "steps/day")}
          {numberField("proteinGoalG", "Protein", "g/day")}
          {numberField("carbsGoalG", "Carbs", "g/day")}
          {numberField("fatsGoalG", "Fats", "g/day")}
          {numberField("weeklyWorkoutGoal", "Workouts", "sessions/week")}
          {numberField("goalWeightKg", "Goal weight", "kg")}
          {numberField("waterGoalL", "Hydration", "L/day")}
        </div>
        <button
          type="submit"
          style={{
            marginTop: 14,
            border: "none",
            borderRadius: 12,
            padding: "12px 16px",
            background: "var(--accent)",
            color: "#0a0a0a",
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          {saving ? "Sauvegarde..." : "Sauvegarder les objectifs"}
        </button>
      </form>

      <button
        type="button"
        onClick={logout}
        style={{
          border: "none",
          borderRadius: 12,
          padding: "12px 16px",
          background: "#ef4444",
          color: "#fff",
          fontWeight: 800,
          cursor: "pointer",
        }}
      >
        Se déconnecter
      </button>
    </div>
  );
}

const field: CSSProperties = {
  width: "100%",
  borderRadius: 10,
  border: "1px solid rgba(255,255,255,0.1)",
  background: "rgba(255,255,255,0.04)",
  color: "#fff",
  padding: "10px",
  outline: "none",
};
