import { Timer } from "lucide-react";

type Props = {
  brand: string;
  avatarUrl: string;
  brandTone?: "accent" | "soft";
};

export function AppHeader({ brand, avatarUrl, brandTone = "accent" }: Props) {
  return (
    <header className="row-between" style={{ marginBottom: 18 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <img
          src={avatarUrl}
          alt=""
          width={40}
          height={40}
          style={{
            borderRadius: "50%",
            objectFit: "cover",
            border: "2px solid rgba(34,197,94,0.35)",
          }}
        />
        <span
          className="brand-italic"
          style={{
            fontSize: 18,
            color: brandTone === "soft" ? "var(--accent-soft)" : "var(--accent)",
          }}
        >
          {brand}
        </span>
      </div>
      <button type="button" className="icon-btn" aria-label="Timer">
        <Timer size={20} />
      </button>
    </header>
  );
}
