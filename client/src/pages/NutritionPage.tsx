import { CSSProperties, FormEvent, useEffect, useState } from "react";
import { Plus, Search, Trash2, Zap } from "lucide-react";
import { createMeal, deleteMeal, getNutritionSummary } from "../api/client";
import { useAuth } from "../auth/AuthProvider";
import { AppHeader } from "../components/AppHeader";
import { useScreen } from "../hooks/useScreen";
import type { MealLog, NutritionPayload } from "../types/payloads";

export function NutritionPage() {
  const { token } = useAuth();
  const { data, error, loading } = useScreen<NutritionPayload>("nutrition");
  const [meals, setMeals] = useState<MealLog[]>([]);
  const [totals, setTotals] = useState({ calories: 0, proteinG: 0, carbsG: 0, fatsG: 0 });
  const [goals, setGoals] = useState({ calories: 2200, proteinG: 160, carbsG: 220, fatsG: 70 });
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [proteinG, setProteinG] = useState("");
  const [carbsG, setCarbsG] = useState("");
  const [fatsG, setFatsG] = useState("");

  async function refreshSummary() {
    if (!token) return;
    const summary = await getNutritionSummary(token);
    setMeals(summary.meals);
    setTotals(summary.totals);
    setGoals(summary.goals);
  }

  useEffect(() => {
    void refreshSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (loading || !data) {
    return (
      <div className="screen-scroll" style={{ paddingTop: 48 }}>
        <p style={{ color: "var(--muted)", textAlign: "center" }}>
          {error ?? "Chargement…"}
        </p>
      </div>
    );
  }

  const consumedCalories = totals.calories || data.dailyEnergy.consumed;
  const goalCalories = goals.calories || data.dailyEnergy.goal;
  const leftCalories = Math.max(0, goalCalories - consumedCalories);
  const pct = Math.min(100, Math.round((consumedCalories / goalCalories) * 100));

  const toneColor = (tone: string) =>
    tone === "blue" ? "var(--accent-blue)" : "var(--accent)";
  const displayMeals = meals.length
    ? meals.map((meal) => ({
        key: meal._id,
        imageUrl: meal.imageUrl,
        name: meal.name,
        ingredients: meal.ingredients,
        calories: meal.calories,
        deletable: true,
        id: meal._id,
      }))
    : data.meals.map((meal) => ({
        key: meal.id,
        imageUrl: meal.imageUrl,
        name: meal.name,
        ingredients: meal.ingredients,
        calories: meal.calories,
        deletable: false,
        id: meal.id,
      }));

  return (
    <div className="screen-scroll">
      <AppHeader brand={data.brand} avatarUrl={data.avatarUrl} brandTone="soft" />

      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "14px 16px",
          borderRadius: 999,
          background: "rgba(255,255,255,0.06)",
          marginBottom: 18,
        }}
      >
        <Search size={18} color="var(--muted)" />
        <input
          placeholder="Search for food items..."
          style={{
            flex: 1,
            background: "transparent",
            border: "none",
            outline: "none",
            color: "#fff",
            fontSize: 14,
          }}
        />
      </label>

      <div
        className="card"
        style={{
          padding: 18,
          marginBottom: 14,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Zap
          size={140}
          style={{
            position: "absolute",
            right: -20,
            top: 10,
            opacity: 0.06,
            color: "var(--accent)",
          }}
        />
        <div className="uppercase-tracked" style={{ marginBottom: 8 }}>
          Daily energy
        </div>
        <div style={{ fontSize: 26, fontWeight: 800, marginBottom: 14 }}>
          {consumedCalories.toLocaleString("fr-FR")} / {goalCalories.toLocaleString("fr-FR")}{" "}
          <span style={{ fontSize: 16, color: "var(--muted)" }}>kcal</span>
        </div>
        <div
          style={{
            height: 12,
            borderRadius: 999,
            background: "rgba(255,255,255,0.08)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${pct}%`,
              height: "100%",
              borderRadius: 999,
              background: "linear-gradient(90deg, #22c55e, #39ff14)",
              boxShadow: "0 0 16px rgba(57,255,20,0.35)",
            }}
          />
        </div>
        <div className="row-between" style={{ marginTop: 12 }}>
          <span className="uppercase-tracked" style={{ fontSize: 10 }}>
            {data.dailyEnergy.consumedLabel} ({pct}%)
          </span>
          <span className="uppercase-tracked" style={{ fontSize: 10 }}>
            {leftCalories} KCAL LEFT
          </span>
        </div>
      </div>

      <div className="card" style={{ padding: 16, marginBottom: 22 }}>
        {[
          { name: "PROTEIN", current: totals.proteinG, goal: goals.proteinG, unit: "g", tone: "green" },
          { name: "CARBS", current: totals.carbsG, goal: goals.carbsG, unit: "g", tone: "blue" },
          { name: "FATS", current: totals.fatsG, goal: goals.fatsG, unit: "g", tone: "green" },
        ].map((m) => {
          const p = Math.round((m.current / Math.max(1, m.goal)) * 100);
          const col = toneColor(m.tone);
          return (
            <div key={m.name} style={{ marginBottom: 12 }}>
              <div className="row-between" style={{ marginBottom: 6 }}>
                <span className="uppercase-tracked" style={{ fontSize: 10 }}>
                  {m.name}
                </span>
                <span style={{ fontWeight: 800, fontSize: 13, color: col }}>
                  {Math.round(m.current)}
                  {m.unit} / {m.goal}
                  {m.unit}
                </span>
              </div>
              <div
                style={{
                  height: 6,
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.06)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${p}%`,
                    height: "100%",
                    borderRadius: 999,
                    background: col,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div style={{ marginBottom: 10 }}>
        <h2
          style={{
            margin: 0,
            fontSize: 26,
            fontWeight: 900,
            fontStyle: "italic",
            letterSpacing: "0.02em",
          }}
        >
          {data.mealDiaryTitle}
        </h2>
        <div style={{ color: "var(--muted)", marginTop: 4, fontWeight: 600 }}>
          {data.mealDiaryDate}
        </div>
      </div>

      <form
        className="card"
        style={{ padding: 14, marginBottom: 16 }}
        onSubmit={async (e: FormEvent) => {
          e.preventDefault();
          if (!token || !name.trim() || !calories) return;
          setSaving(true);
          try {
            await createMeal(token, {
              name: name.trim(),
              mealType: "snack",
              ingredients: "Custom meal",
              calories: Number(calories),
              proteinG: Number(proteinG || 0),
              carbsG: Number(carbsG || 0),
              fatsG: Number(fatsG || 0),
            });
            setName("");
            setCalories("");
            setProteinG("");
            setCarbsG("");
            setFatsG("");
            await refreshSummary();
          } finally {
            setSaving(false);
          }
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: 10, marginBottom: 10 }}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Meal name"
            required
            style={field}
          />
          <input
            value={calories}
            onChange={(e) => setCalories(e.target.value)}
            placeholder="Kcal"
            type="number"
            min={1}
            required
            style={field}
          />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 12 }}>
          <input value={proteinG} onChange={(e) => setProteinG(e.target.value)} placeholder="P(g)" type="number" style={field} />
          <input value={carbsG} onChange={(e) => setCarbsG(e.target.value)} placeholder="C(g)" type="number" style={field} />
          <input value={fatsG} onChange={(e) => setFatsG(e.target.value)} placeholder="F(g)" type="number" style={field} />
        </div>
        <button
          disabled={saving}
          type="submit"
          style={{
            width: "100%",
            border: "none",
            borderRadius: 16,
            padding: "14px 16px",
            fontWeight: 900,
            letterSpacing: "0.1em",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            cursor: "pointer",
            background: "var(--accent)",
            color: "#0a0a0a",
            boxShadow: "var(--shadow-glow)",
            opacity: saving ? 0.75 : 1,
          }}
        >
          <Plus size={22} strokeWidth={2.6} />
          {saving ? "ADDING..." : "ADD MEAL"}
        </button>
      </form>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {displayMeals.map((meal) => (
          <div
            key={meal.key}
            className="card"
            style={{
              padding: 12,
              display: "grid",
              gridTemplateColumns: "56px 1fr auto auto",
              gap: 12,
              alignItems: "center",
            }}
          >
            <img
              src={meal.imageUrl || data.avatarUrl}
              alt=""
              width={56}
              height={56}
              style={{ borderRadius: "50%", objectFit: "cover" }}
            />
            <div>
              <div style={{ fontWeight: 800 }}>{meal.name}</div>
              <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 4 }}>
                {meal.ingredients}
              </div>
            </div>
            <div
              style={{
                color: "var(--accent)",
                fontWeight: 800,
                fontSize: 13,
                letterSpacing: "0.04em",
              }}
            >
              {meal.calories} KCAL
            </div>
            {meal.deletable ? (
              <button
                onClick={async () => {
                  if (!token) return;
                  await deleteMeal(token, meal.id);
                  await refreshSummary();
                }}
                type="button"
                aria-label="Delete meal"
                style={{
                  border: "none",
                  width: 34,
                  height: 34,
                  borderRadius: 10,
                  display: "grid",
                  placeItems: "center",
                  background: "rgba(239,68,68,0.15)",
                  color: "#f87171",
                  cursor: "pointer",
                }}
              >
                <Trash2 size={16} />
              </button>
            ) : null}
          </div>
        ))}
      </div>

      <div
        className="card ai-insight"
        style={{
          marginTop: 20,
          padding: "16px 16px 16px 18px",
          borderLeft: "4px solid var(--accent)",
          background: "linear-gradient(90deg, rgba(34,197,94,0.12), rgba(26,26,26,1))",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 8,
            fontWeight: 900,
            letterSpacing: "0.14em",
            fontSize: 11,
          }}
        >
          <Zap size={16} color="var(--accent)" />
          {data.aiInsight.title}
        </div>
        <p
          style={{ margin: 0, color: "var(--muted)", lineHeight: 1.55, fontSize: 14 }}
          // Contenu HTML fourni par l'API (seed contrôlé côté serveur)
          dangerouslySetInnerHTML={{ __html: data.aiInsight.html }}
        />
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
