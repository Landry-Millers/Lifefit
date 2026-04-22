import { Flame, Footprints, Droplet, Play, Clock, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { AppHeader } from "../components/AppHeader";
import { CircularGoal } from "../components/CircularGoal";
import { LinearMacroBar } from "../components/LinearMacroBar";
import { useScreen } from "../hooks/useScreen";
import type { HomePayload } from "../types/payloads";

const iconMap = {
  flame: Flame,
  footprints: Footprints,
  droplet: Droplet,
} as const;

export function HomePage() {
  const { data, error, loading } = useScreen<HomePayload>("home");

  if (loading || !data) {
    return (
      <div className="screen-scroll" style={{ paddingTop: 48 }}>
        <p style={{ color: "var(--muted)", textAlign: "center" }}>
          {error ?? "Chargement…"}
        </p>
      </div>
    );
  }

  const np = data.nutritionPreview;
  const proteinPct = (np.protein.current / np.protein.goal) * 100;
  const carbsPct = (np.carbs.current / np.carbs.goal) * 100;

  return (
    <div className="screen-scroll">
      <AppHeader brand={data.brand} avatarUrl={data.avatarUrl} />

      <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
        <CircularGoal percent={data.goalPercent} />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 10,
          marginBottom: 18,
        }}
      >
        {data.stats.map((s) => {
          const Icon = iconMap[s.icon as keyof typeof iconMap] ?? Flame;
          return (
            <div key={s.id} className="card" style={{ padding: "14px 10px" }}>
              <Icon
                size={20}
                color="var(--accent)"
                style={{ marginBottom: 10 }}
              />
              <div style={{ fontSize: 18, fontWeight: 800 }}>{s.value}</div>
              <div
                className="uppercase-tracked"
                style={{ marginTop: 4, fontSize: 10 }}
              >
                {s.label}
              </div>
            </div>
          );
        })}
      </div>

      <div
        className="card"
        style={{
          padding: "20px 18px",
          marginBottom: 20,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <span
          style={{
            position: "absolute",
            top: -6,
            left: 10,
            fontSize: 120,
            fontWeight: 900,
            color: "rgba(255,255,255,0.04)",
            fontFamily: "Georgia, serif",
            lineHeight: 1,
          }}
        >
          “
        </span>
        <p
          style={{
            margin: 0,
            fontSize: 17,
            fontWeight: 700,
            fontStyle: "italic",
            lineHeight: 1.45,
            position: "relative",
          }}
        >
          {data.mantra}
        </p>
        <div
          style={{
            marginTop: 16,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span
            style={{
              width: 36,
              height: 3,
              borderRadius: 999,
              background: "var(--accent)",
            }}
          />
          <span
            style={{
              color: "var(--accent)",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.18em",
            }}
          >
            DAILY MANTRA
          </span>
        </div>
      </div>

      <div className="row-between" style={{ marginBottom: 12 }}>
        <span style={{ fontWeight: 800, letterSpacing: "0.08em" }}>
          TODAY&apos;S PLAN
        </span>
        <span style={{ color: "var(--accent)", fontSize: 13, fontWeight: 700 }}>
          SEE ALL
        </span>
      </div>

      <div
        style={{
          borderRadius: "var(--radius-lg)",
          overflow: "hidden",
          position: "relative",
          minHeight: 220,
          marginBottom: 22,
          background: `linear-gradient(180deg, rgba(0,0,0,0.1), rgba(0,0,0,0.75)), url(${data.featuredWorkout.imageUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div style={{ padding: 16, position: "relative" }}>
          <span
            style={{
              display: "inline-block",
              padding: "6px 10px",
              borderRadius: 999,
              background: "var(--accent)",
              color: "#0a0a0a",
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: "0.12em",
            }}
          >
            {data.featuredWorkout.badge}
          </span>
          <h2
            style={{
              margin: "14px 0 0",
              fontSize: 26,
              fontWeight: 900,
              fontStyle: "italic",
              letterSpacing: "0.04em",
            }}
          >
            {data.featuredWorkout.title}
          </h2>
          <div
            style={{
              display: "flex",
              gap: 16,
              marginTop: 12,
              color: "var(--muted)",
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Clock size={16} /> {data.featuredWorkout.durationMin} Min
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Zap size={16} color="var(--accent)" /> {data.featuredWorkout.calories}{" "}
              Kcal
            </span>
          </div>
        </div>
        <button
          type="button"
          aria-label="Play"
          style={{
            position: "absolute",
            right: 16,
            bottom: 16,
            width: 52,
            height: 52,
            borderRadius: "50%",
            border: "none",
            background: "var(--accent)",
            color: "#0a0a0a",
            display: "grid",
            placeItems: "center",
            boxShadow: "var(--shadow-glow)",
            cursor: "pointer",
          }}
        >
          <Play size={26} fill="currentColor" />
        </button>
      </div>

      <div className="row-between" style={{ marginBottom: 6 }}>
        <span style={{ fontWeight: 800 }}>NUTRITION</span>
        <span style={{ color: "var(--muted)", fontSize: 13, fontWeight: 600 }}>
          {np.consumed.toLocaleString("fr-FR")} / {np.goal.toLocaleString("fr-FR")}{" "}
          kcal
        </span>
      </div>
      <div className="card" style={{ padding: "16px 16px 8px" }}>
        <LinearMacroBar
          label="Protein"
          value={`${np.protein.current}G / ${np.protein.goal}G`}
          percent={proteinPct}
          fill="green"
        />
        <LinearMacroBar
          label="Carbs"
          value={`${np.carbs.current}G / ${np.carbs.goal}G`}
          percent={carbsPct}
          fill="blue"
        />
        <div style={{ height: 8 }} />
      </div>

      <p style={{ textAlign: "center", marginTop: 18, fontSize: 12 }}>
        <Link to="/nutrition" style={{ color: "var(--accent)", fontWeight: 700 }}>
          Voir le journal nutrition
        </Link>
      </p>
    </div>
  );
}
