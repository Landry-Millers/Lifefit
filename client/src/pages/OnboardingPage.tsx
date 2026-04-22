import { Link } from "react-router-dom";
import { Zap } from "lucide-react";
import { useScreen } from "../hooks/useScreen";
import type { OnboardingPayload } from "../types/payloads";

export function OnboardingPage() {
  const { data, error, loading } = useScreen<OnboardingPayload>("onboarding");

  if (loading || !data) {
    return (
      <div className="phone" style={{ display: "grid", placeItems: "center" }}>
        <span style={{ color: "var(--muted)" }}>
          {error ?? "Chargement…"}
        </span>
      </div>
    );
  }

  const [lineA, lineB] =
    data.titleLines.length >= 2
      ? [data.titleLines[0], data.titleLines[1]]
      : [data.titleLines[0] ?? "", ""];

  return (
    <div className="phone" style={{ position: "relative", minHeight: "100%" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.82) 55%, rgba(0,0,0,0.92) 100%), url(${data.backgroundImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100%",
          display: "flex",
          flexDirection: "column",
          padding: "22px 22px 36px",
        }}
      >
        <div className="row-between" style={{ marginTop: 8 }}>
          <span
            className="brand-italic"
            style={{ fontSize: 20, color: data.accent }}
          >
            {data.brand}
          </span>
          <Link
            to="/"
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.16em",
              color: "rgba(255,255,255,0.85)",
            }}
          >
            SKIP
          </Link>
        </div>

        <div style={{ flex: 1 }} />

        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            alignSelf: "flex-start",
            padding: "8px 14px",
            borderRadius: 999,
            border: `1px solid ${data.accent}`,
            color: data.accent,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.14em",
            marginBottom: 22,
            background: "rgba(0,0,0,0.25)",
          }}
        >
          <Zap size={14} />
          {data.badge}
        </div>

        <h1
          style={{
            margin: 0,
            fontSize: 38,
            lineHeight: 1.05,
            fontWeight: 800,
            fontStyle: "italic",
          }}
        >
          <span style={{ color: "#fff" }}>{lineA}</span>
          <br />
          <span style={{ color: data.accent }}>{lineB}</span>
        </h1>
        <p
          style={{
            margin: "18px 0 0",
            fontSize: 15,
            lineHeight: 1.55,
            color: "rgba(255,255,255,0.88)",
            maxWidth: 340,
          }}
        >
          {data.subtitle}
        </p>

        <div
          style={{
            display: "flex",
            gap: 8,
            justifyContent: "center",
            marginTop: 36,
          }}
        >
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              style={{
                width: i === 0 ? 36 : 28,
                height: 4,
                borderRadius: 999,
                background: i === 0 ? "#fff" : "rgba(255,255,255,0.22)",
              }}
            />
          ))}
        </div>

        <Link
          to="/"
          style={{
            marginTop: 28,
            display: "block",
            textAlign: "center",
            padding: "16px 18px",
            borderRadius: 16,
            background: data.accent,
            color: "#0a0a0a",
            fontWeight: 800,
            letterSpacing: "0.08em",
            fontSize: 14,
          }}
        >
          COMMENCER
        </Link>
      </div>
    </div>
  );
}
