import { CSSProperties, FormEvent, useEffect, useMemo, useState } from "react";
import { addProgressMetric, getProgressMetrics, getProgressSummary } from "../api/client";
import { useAuth } from "../auth/AuthProvider";
import type { BodyMetric } from "../types/payloads";

type Summary = {
  currentWeight: number;
  previousWeight: number;
  goalWeight: number;
  workoutsThisWeek: number;
  workoutGoal: number;
  workoutMinutesThisWeek: number;
  stepsGoal: number;
};

export function ProgressPage() {
  const { token } = useAuth();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [metrics, setMetrics] = useState<BodyMetric[]>([]);
  const [weightKg, setWeightKg] = useState("");
  const [bodyFatPct, setBodyFatPct] = useState("");
  const [muscleKg, setMuscleKg] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function refresh() {
    if (!token) return;
    const [nextSummary, nextMetrics] = await Promise.all([
      getProgressSummary(token),
      getProgressMetrics(token),
    ]);
    setSummary(nextSummary);
    setMetrics(nextMetrics);
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const delta = useMemo(() => {
    if (!summary) return 0;
    return Number((summary.currentWeight - summary.previousWeight).toFixed(1));
  }, [summary]);

  return (
    <div className="screen-scroll" style={{ paddingTop: 20 }}>
      <h1 style={{ margin: "0 0 14px", fontSize: 34, fontWeight: 900 }}>Progress</h1>

      {summary ? (
        <div className="card" style={{ padding: 16, marginBottom: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 10 }}>
            <Stat title="Poids actuel" value={`${summary.currentWeight} kg`} />
            <Stat title="Objectif" value={`${summary.goalWeight} kg`} />
            <Stat
              title="Variation"
              value={`${delta > 0 ? "+" : ""}${delta} kg`}
              tone={delta <= 0 ? "good" : "warn"}
            />
            <Stat title="Workout this week" value={`${summary.workoutsThisWeek}/${summary.workoutGoal}`} />
          </div>
          <div style={{ marginTop: 12, color: "var(--muted)", fontSize: 13 }}>
            Minutes d'entraînement cette semaine:{" "}
            <strong style={{ color: "#fff" }}>{summary.workoutMinutesThisWeek} min</strong>
          </div>
        </div>
      ) : null}

      <form
        className="card"
        style={{ padding: 14, marginBottom: 14 }}
        onSubmit={async (e: FormEvent) => {
          e.preventDefault();
          if (!token || !weightKg) return;
          setSaving(true);
          setError(null);
          try {
            await addProgressMetric(token, {
              weightKg: Number(weightKg),
              bodyFatPct: Number(bodyFatPct || 0),
              muscleKg: Number(muscleKg || 0),
            });
            setWeightKg("");
            setBodyFatPct("");
            setMuscleKg("");
            await refresh();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Erreur API");
          } finally {
            setSaving(false);
          }
        }}
      >
        <div className="uppercase-tracked" style={{ marginBottom: 10 }}>
          Ajouter une mesure corporelle
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10 }}>
          <input value={weightKg} onChange={(e) => setWeightKg(e.target.value)} placeholder="Poids kg" type="number" min={1} required style={field} />
          <input value={bodyFatPct} onChange={(e) => setBodyFatPct(e.target.value)} placeholder="Bodyfat %" type="number" min={0} style={field} />
          <input value={muscleKg} onChange={(e) => setMuscleKg(e.target.value)} placeholder="Muscle kg" type="number" min={0} style={field} />
        </div>
        {error ? <p style={{ color: "#f87171", margin: "10px 0 0" }}>{error}</p> : null}
        <button
          type="submit"
          disabled={saving}
          style={{
            marginTop: 12,
            width: "100%",
            border: "none",
            borderRadius: 12,
            padding: "12px",
            background: "var(--accent)",
            color: "#0a0a0a",
            fontWeight: 900,
            letterSpacing: "0.08em",
            cursor: "pointer",
            opacity: saving ? 0.75 : 1,
          }}
        >
          {saving ? "Saving..." : "ADD METRIC"}
        </button>
      </form>

      <div className="card" style={{ padding: 14 }}>
        <div className="uppercase-tracked" style={{ marginBottom: 10 }}>
          Historique
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {metrics.length === 0 ? (
            <span style={{ color: "var(--muted)" }}>Aucune mesure pour le moment.</span>
          ) : (
            metrics.slice(0, 10).map((m) => (
              <div key={m._id} className="row-between" style={{ padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                <span style={{ fontWeight: 700 }}>{new Date(m.measuredAt).toLocaleDateString("fr-FR")}</span>
                <span style={{ color: "var(--accent)", fontWeight: 800 }}>{m.weightKg} kg</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ title, value, tone }: { title: string; value: string; tone?: "good" | "warn" }) {
  return (
    <div style={{ background: "rgba(255,255,255,0.03)", borderRadius: 12, padding: "10px 12px" }}>
      <div className="uppercase-tracked" style={{ fontSize: 10, marginBottom: 4 }}>
        {title}
      </div>
      <div style={{ fontWeight: 800, color: tone === "good" ? "var(--accent)" : tone === "warn" ? "#f59e0b" : "#fff" }}>
        {value}
      </div>
    </div>
  );
}

const field: CSSProperties = {
  width: "100%",
  background: "rgba(255,255,255,0.04)",
  color: "#fff",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 12,
  padding: "10px 12px",
  outline: "none",
};
