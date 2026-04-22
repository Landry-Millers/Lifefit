import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";

type Mode = "login" | "register";

export function AuthPage() {
  const { user, login, register } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return <Navigate to="/" replace />;
  }

  const isRegister = mode === "register";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (isRegister) {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="phone">
      <div className="screen-scroll" style={{ paddingTop: 40 }}>
        <p className="brand-italic" style={{ color: "var(--accent)", fontSize: 30, margin: "0 0 8px" }}>
          FITLIFE
        </p>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 900 }}>
          {isRegister ? "Créer un compte" : "Connexion"}
        </h1>
        <p style={{ color: "var(--muted)", marginTop: 10 }}>
          {isRegister ? "Démarre ton parcours fitness." : "Connecte-toi pour voir tes données."}
        </p>

        <div style={{ display: "flex", gap: 10, margin: "24px 0 16px" }}>
          <button
            type="button"
            onClick={() => setMode("login")}
            style={tabStyle(mode === "login")}
          >
            Connexion
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            style={tabStyle(mode === "register")}
          >
            Inscription
          </button>
        </div>

        <form className="card" style={{ padding: 16 }} onSubmit={onSubmit}>
          {isRegister && (
            <Input label="Nom" value={name} onChange={setName} autoComplete="name" />
          )}
          <Input
            label="Email"
            value={email}
            onChange={setEmail}
            type="email"
            autoComplete="email"
          />
          <Input
            label="Mot de passe"
            value={password}
            onChange={setPassword}
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
          />
          {error ? <p style={{ color: "#f87171", margin: "0 0 10px" }}>{error}</p> : null}
          <button
            disabled={loading}
            type="submit"
            style={{
              width: "100%",
              border: "none",
              borderRadius: 14,
              padding: "13px 16px",
              background: "var(--accent)",
              color: "#0a0a0a",
              fontWeight: 900,
              letterSpacing: "0.08em",
              cursor: "pointer",
              opacity: loading ? 0.75 : 1,
            }}
          >
            {loading ? "..." : isRegister ? "CRÉER LE COMPTE" : "SE CONNECTER"}
          </button>
        </form>
      </div>
    </div>
  );
}

function tabStyle(active: boolean): React.CSSProperties {
  return {
    flex: 1,
    border: "none",
    borderRadius: 999,
    padding: "11px 14px",
    fontWeight: 800,
    letterSpacing: "0.07em",
    color: active ? "#0a0a0a" : "#fff",
    background: active ? "var(--accent)" : "rgba(255,255,255,0.07)",
    cursor: "pointer",
  };
}

function Input(props: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
}) {
  return (
    <label style={{ display: "block", marginBottom: 12 }}>
      <span className="uppercase-tracked" style={{ fontSize: 10 }}>
        {props.label}
      </span>
      <input
        type={props.type ?? "text"}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        autoComplete={props.autoComplete}
        required
        style={{
          width: "100%",
          marginTop: 6,
          borderRadius: 12,
          border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(255,255,255,0.04)",
          color: "#fff",
          padding: "12px 12px",
          outline: "none",
        }}
      />
    </label>
  );
}
