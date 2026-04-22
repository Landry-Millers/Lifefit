import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Zap } from "lucide-react";
import { createWorkoutLog, deleteWorkoutLog, getWorkoutLogs } from "../api/client";
import { useAuth } from "../auth/AuthProvider";
import { AppHeader } from "../components/AppHeader";
import { useScreen } from "../hooks/useScreen";
import type { WorkoutLog, WorkoutsPayload } from "../types/payloads";

function splitHeadline(headline: string) {
  const i = headline.lastIndexOf(" ");
  if (i === -1) return { prefix: headline, accent: "" };
  return { prefix: headline.slice(0, i), accent: headline.slice(i + 1) };
}

export function WorkoutsPage() {
  const { token } = useAuth();
  const { data, error, loading } = useScreen<WorkoutsPayload>("workouts");
  const [active, setActive] = useState<string | null>(null);
  const [logs, setLogs] = useState<WorkoutLog[]>([]);

  async function refreshLogs() {
    if (!token) return;
    const items = await getWorkoutLogs(token);
    setLogs(items);
  }

  useEffect(() => {
    void refreshLogs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const merged = useMemo(() => {
    if (!data) return null;
    return { ...data, activeFilter: active ?? data.activeFilter };
  }, [data, active]);

  if (loading || !merged) {
    return (
      <div className="screen-scroll" style={{ paddingTop: 48 }}>
        <p style={{ color: "var(--muted)", textAlign: "center" }}>
          {error ?? "Chargement…"}
        </p>
      </div>
    );
  }

  const { prefix, accent } = splitHeadline(merged.headline);

  return (
    <div className="screen-scroll">
      <AppHeader brand={merged.brand} avatarUrl={merged.avatarUrl} />

      <h1
        style={{
          margin: "8px 0 10px",
          fontSize: 30,
          fontWeight: 900,
          lineHeight: 1.1,
        }}
      >
        {prefix}{" "}
        <span style={{ color: "var(--accent)" }}>{accent}</span>
      </h1>
      <p style={{ margin: "0 0 18px", color: "var(--muted)", lineHeight: 1.5 }}>
        {merged.subheadline}
      </p>

      <div style={{ display: "flex", gap: 10, marginBottom: 20, flexWrap: "wrap" }}>
        {merged.filters.map((f) => {
          const isOn = merged.activeFilter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setActive(f)}
              style={{
                border: "none",
                cursor: "pointer",
                padding: "10px 14px",
                borderRadius: 999,
                fontWeight: 800,
                fontSize: 11,
                letterSpacing: "0.12em",
                color: isOn ? "#0a0a0a" : "#fff",
                background: isOn ? "var(--accent)" : "rgba(255,255,255,0.06)",
              }}
            >
              {f}
            </button>
          );
        })}
      </div>

      <div
        className="card"
        style={{
          padding: 18,
          marginBottom: 16,
          backgroundImage: `linear-gradient(145deg, rgba(0,0,0,0.55), rgba(0,0,0,0.9)), url(${merged.hiitCard.illustrationUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          {merged.hiitCard.badges.map((b, idx) => (
            <span
              key={b}
              style={{
                padding: "6px 10px",
                borderRadius: 999,
                fontSize: 10,
                fontWeight: 800,
                letterSpacing: "0.1em",
                background: idx === 0 ? "var(--accent)" : "rgba(255,255,255,0.1)",
                color: idx === 0 ? "#0a0a0a" : "#fff",
              }}
            >
              {b}
            </span>
          ))}
        </div>
        <h2 style={{ margin: 0, fontSize: 26, fontWeight: 900 }}>{merged.hiitCard.title}</h2>
        <button
          type="button"
          onClick={async () => {
            if (!token) return;
            await createWorkoutLog(token, {
              title: merged.hiitCard.title,
              category: "HIIT",
              durationMin: 45,
              calories: 650,
              intensity: "high",
              notes: "Session launched from featured card",
            });
            await refreshLogs();
          }}
          style={{
            marginTop: 16,
            width: "100%",
            border: "none",
            borderRadius: 16,
            padding: "14px 16px",
            fontWeight: 800,
            letterSpacing: "0.08em",
            background: "var(--accent)",
            color: "#0a0a0a",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            cursor: "pointer",
            boxShadow: "var(--shadow-glow)",
          }}
        >
          START SESSION
          <ArrowRight size={20} />
        </button>
      </div>

      <div
        className="card"
        style={{
          padding: 0,
          overflow: "hidden",
          marginBottom: 16,
          display: "grid",
          gridTemplateColumns: "1fr 1.1fr",
          minHeight: 140,
        }}
      >
        <div
          style={{
            backgroundImage: `url(${merged.coreCard.imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "grayscale(1) contrast(1.1)",
          }}
        />
        <div style={{ padding: 16, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Zap size={18} color="var(--accent)" />
            <span style={{ fontWeight: 900, letterSpacing: "0.06em" }}>
              {merged.coreCard.title}
            </span>
          </div>
          <span
            style={{
              marginTop: 8,
              color: "var(--muted)",
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.08em",
            }}
          >
            {merged.coreCard.meta}
          </span>
          <button
            type="button"
            style={{
              marginTop: "auto",
              borderRadius: 14,
              border: "none",
              padding: "12px 14px",
              fontWeight: 800,
              letterSpacing: "0.1em",
              background: "rgba(255,255,255,0.08)",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            EXPLORE
          </button>
        </div>
      </div>

      <div
        className="card"
        style={{
          padding: 12,
          display: "grid",
          gridTemplateColumns: "120px 1fr",
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div
          style={{
            borderRadius: 16,
            minHeight: 120,
            backgroundImage: `url(${merged.yogaCard.imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div>
          <div style={{ fontWeight: 900, letterSpacing: "0.06em" }}>
            {merged.yogaCard.title}
          </div>
          <p style={{ color: "var(--muted)", fontSize: 13, lineHeight: 1.45 }}>
            {merged.yogaCard.description}
          </p>
          <div
            style={{
              marginTop: 8,
              color: "var(--accent)",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.06em",
            }}
          >
            {merged.yogaCard.meta}
          </div>
        </div>
      </div>

      <div
        className="card"
        style={{
          padding: 18,
          marginBottom: 20,
          position: "relative",
          overflow: "hidden",
        }}
      >
        <span
          style={{
            position: "absolute",
            right: -10,
            bottom: -20,
            fontSize: 120,
            opacity: 0.06,
            fontWeight: 900,
          }}
        >
          🏋
        </span>
        <div style={{ fontWeight: 900, letterSpacing: "0.08em" }}>
          {merged.customRoutine.title}
        </div>
        <p style={{ color: "var(--muted)", margin: "8px 0 14px" }}>
          {merged.customRoutine.subtitle}
        </p>
        <button
          type="button"
          style={{
            border: "none",
            borderRadius: 999,
            padding: "10px 16px",
            fontWeight: 800,
            fontSize: 11,
            letterSpacing: "0.12em",
            background: "var(--accent)",
            color: "#0a0a0a",
            cursor: "pointer",
          }}
        >
          CREATE NOW
        </button>
      </div>

      <div className="row-between" style={{ marginBottom: 12, alignItems: "flex-end" }}>
        <div>
          <div
            style={{
              color: "var(--accent)",
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.16em",
              marginBottom: 4,
            }}
          >
            {merged.trending.eyebrow}
          </div>
          <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: "0.04em" }}>
            {merged.trending.title}
          </div>
        </div>
        <span style={{ color: "var(--accent)", fontSize: 13, fontWeight: 700 }}>
          SEE ALL
        </span>
      </div>

      <div
        style={{
          display: "flex",
          gap: 12,
          overflowX: "auto",
          paddingBottom: 6,
          marginRight: -18,
          paddingRight: 18,
        }}
      >
        {merged.trending.items.map((it) => (
          <div
            key={it.title}
            style={{
              minWidth: 150,
              borderRadius: 18,
              overflow: "hidden",
              background: "var(--card)",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <div
              style={{
                height: 110,
                backgroundImage: `url(${it.imageUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            />
            <div style={{ padding: "12px 12px 14px" }}>
              <div style={{ fontWeight: 800, fontSize: 14 }}>{it.title}</div>
              <div
                style={{
                  marginTop: 4,
                  color: "var(--muted)",
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                {it.meta}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 18, padding: 14 }}>
        <div className="row-between" style={{ marginBottom: 10 }}>
          <span style={{ fontWeight: 800, letterSpacing: "0.06em" }}>RECENT WORKOUTS</span>
          <span style={{ color: "var(--muted)", fontSize: 12 }}>{logs.length} logs</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {logs.length === 0 ? (
            <span style={{ color: "var(--muted)" }}>Aucune session loggée.</span>
          ) : (
            logs.slice(0, 8).map((log) => (
              <div
                key={log._id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr auto auto",
                  gap: 10,
                  alignItems: "center",
                  padding: "10px 0",
                  borderBottom: "1px solid rgba(255,255,255,0.05)",
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>{log.title}</div>
                  <div style={{ color: "var(--muted)", fontSize: 12 }}>
                    {log.durationMin} min • {log.calories} kcal • {new Date(log.performedAt).toLocaleDateString("fr-FR")}
                  </div>
                </div>
                <span style={{ color: "var(--accent)", fontSize: 11, fontWeight: 700, textTransform: "uppercase" }}>
                  {log.intensity}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    if (!token) return;
                    await deleteWorkoutLog(token, log._id);
                    await refreshLogs();
                  }}
                  style={{
                    border: "none",
                    borderRadius: 8,
                    background: "rgba(239,68,68,0.15)",
                    color: "#f87171",
                    padding: "6px 8px",
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  DEL
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
